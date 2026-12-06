// Actions for the agent tips board.
//
// The board is populated by `refreshBoard`: it searches the web through
// ctx.tool.web_search across a rotating set of topic queries (deliberately
// wider than X — Reddit, Hacker News, GitHub, dev blogs), drops results
// already on the board (dedupe by exact URL), and turns each new result
// into a card via ctx.inference.complete (Japanese summary, one of the
// five categories, one-line takeaway). It only ever appends; user state
// (status, star) is never touched by a refresh. On Sundays it also writes
// a short weekly trend note from the past week's cards.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, desc, eq, like, ne, or } from "drizzle-orm";
import * as schema from "./schema";

const CATEGORIES = schema.CATEGORIES;
const ITEM_STATUSES = schema.ITEM_STATUSES;

const itemShape = z.object({
  id: z.number(),
  title: z.string(),
  titleJa: z.string().nullable(),
  url: z.string(),
  sourceName: z.string().nullable(),
  faviconUrl: z.string().nullable(),
  summaryJa: z.string(),
  category: z.enum(CATEGORIES),
  takeaway: z.string(),
  sourcePublishedAt: z.string().nullable(),
  status: z.enum(ITEM_STATUSES),
  starred: z.boolean(),
  addedAt: z.string(),
});

type ItemRow = typeof schema.items.$inferSelect;

function toItem(row: ItemRow): z.infer<typeof itemShape> {
  return {
    id: row.id,
    title: row.title,
    titleJa: row.titleJa,
    url: row.url,
    sourceName: row.sourceName,
    faviconUrl: row.faviconUrl,
    summaryJa: row.summaryJa,
    category: row.category,
    takeaway: row.takeaway,
    sourcePublishedAt: row.sourcePublishedAt,
    status: row.status,
    starred: row.starred,
    addedAt: row.addedAt.toISOString(),
  };
}

const okResponse = z.object({ ok: z.literal(true) });

// ---------------------------------------------------------------------------
// Refresh pipeline
// ---------------------------------------------------------------------------

type Category = (typeof CATEGORIES)[number];

// Rotating query sets, one bucket per category plus cross-cutting
// community sources. The bucket index rotates by JST day so consecutive
// days do not repeat the same searches.
const QUERY_BUCKETS: { category: Category; queries: string[] }[] = [
  {
    category: "活用アイディア",
    queries: [
      "AI agent use cases ideas personal automation",
      "AIエージェント 活用事例 アイデア",
      "creative ways people use AI agents daily life",
    ],
  },
  {
    category: "ノウハウ",
    queries: [
      "AGENTS.md best practices how to write prune rules",
      "AI agent prompt optimization techniques instructions file",
      "Claude Code CLAUDE.md tips workflow best practices",
    ],
  },
  {
    category: "モデル比較",
    queries: [
      "AI model comparison coding agents strengths weaknesses",
      "Claude GPT Gemini agent model personality differences",
      "which AI model best for agents comparison analysis",
    ],
  },
  {
    category: "Skills",
    queries: [
      "agent skills SKILL.md github Claude Code Codex",
      "awesome agent skills list new skills published",
      "AIエージェント Skills 公開 おすすめ",
    ],
  },
  {
    category: "Tips",
    queries: [
      "AI agent tips tricks reddit",
      "Claude Code tips hacker news discussion",
      "AIエージェント Tips 小技",
    ],
  },
];

const MAX_NEW_PER_RUN = 8;
const MAX_CANDIDATES = 14;

const cardSchema = z.object({
  relevant: z.boolean(),
  title_ja: z.string().nullable(),
  summary_ja: z.string(),
  category: z.enum(CATEGORIES),
  takeaway: z.string(),
});

const trendSchema = z.object({ note: z.string() });

function jstParts(now: Date): { weekday: string; year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tokyo",
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    weekday: get("weekday"),
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
  };
}

function isoWeekKey(year: number, month: number, day: number): string {
  // ISO-8601 week key (YYYY-Www) for the given JST calendar date.
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayNum = (date.getUTCDay() + 6) % 7; // Mon=0
  date.setUTCDate(date.getUTCDate() - dayNum + 3); // Thursday of this week
  const isoYear = date.getUTCFullYear();
  const firstThursday = new Date(Date.UTC(isoYear, 0, 4));
  const firstDayNum = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNum + 3);
  const week = 1 + Math.round((date.getTime() - firstThursday.getTime()) / (7 * 86400000));
  return `${isoYear}-W${String(week).padStart(2, "0")}`;
}

interface Candidate {
  title: string;
  url: string;
  sourceName: string | null;
  faviconUrl: string | null;
  snippet: string | null;
  publishedAt: string | null;
  hintCategory: Category;
}

async function runRefresh(ctx: Ctx): Promise<{ added: number; trendUpdated: boolean }> {
  const db = ctx.db<typeof schema>();
  const now = new Date();
  const jst = jstParts(now);
  const dayIndex = Math.floor(Date.UTC(jst.year, jst.month - 1, jst.day) / 86400000);

  // Existing URLs are the dedupe ledger.
  const existing = await db.select({ url: schema.items.url }).from(schema.items);
  const seen = new Set(existing.map((r) => r.url));

  // Sunday (JST): synthesize the week's trend note from cards already on
  // the board, once per ISO week. This runs FIRST, before the searches and
  // per-card inference calls below: those can consume most of the action's
  // inference deadline, and a trend call squeezed in at the end starves.
  // The note is computed into locals; the meta row may not exist yet on
  // the very first run, so the fields are written by the upsert at the end.
  let trendUpdated = false;
  let newTrendNote: string | null = null;
  let newTrendWeek: string | null = null;
  const weekKey = isoWeekKey(jst.year, jst.month, jst.day);
  const metaRows = await db.select().from(schema.meta).where(eq(schema.meta.id, 1));
  const metaRow = metaRows[0];
  if (jst.weekday === "Sun" && metaRow?.trendNoteWeek !== weekKey) {
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const recent = await db
      .select()
      .from(schema.items)
      .orderBy(desc(schema.items.addedAt))
      .limit(60);
    const weekItems = recent.filter((r) => r.addedAt >= weekAgo);
    if (weekItems.length >= 3) {
      try {
        const lines = weekItems
          .map((r) => `- [${r.category}] ${r.titleJa ?? r.title}: ${r.summaryJa.slice(0, 220)}`)
          .join("\n");
        const trend = await ctx.inference.complete(
          [
            "以下はこの1週間にAIエージェント活用情報ボードへ集まったカードの一覧です。",
            "この週に見えた流行・傾向を、日本語で3〜5文にまとめてください。個別記事の羅列ではなく、共通するテーマや流れ（例: ルールファイルの棚卸、Skillsの増加、モデルの使い分け等）を読み取ること。一覧にない話題を創作しないこと。",
            "",
            lines,
          ].join("\n"),
          {
            system:
              "あなたはAIエージェント活用情報のキュレーターです。出典に忠実に、観察できた傾向だけを述べます。",
            schema: trendSchema,
          },
        );
        newTrendNote = trend.note;
        newTrendWeek = weekKey;
        trendUpdated = true;
      } catch {
        // Trend note is a bonus; a failure leaves the previous note intact.
      }
    }
  }

  // Gather candidates across all five categories, then interleave them
  // round-robin so one run's additions spread across categories instead of
  // exhausting the cap on the first buckets.
  const perBucket: Candidate[][] = [];
  for (const bucket of QUERY_BUCKETS) {
    const query = bucket.queries[dayIndex % bucket.queries.length] ?? bucket.queries[0];
    if (!query) continue;
    let results: Awaited<ReturnType<typeof ctx.tool.web_search>>["content"]["results"] = [];
    try {
      const res = await ctx.tool.web_search(query);
      results = res.content.results;
    } catch {
      continue; // one failed search must not sink the whole run
    }
    const bucketCandidates: Candidate[] = [];
    for (const r of results) {
      if (bucketCandidates.length >= 3) break;
      if (!r.url || r.is_index_page) continue;
      if (seen.has(r.url)) continue;
      seen.add(r.url);
      bucketCandidates.push({
        title: r.title,
        url: r.url,
        sourceName: r.source,
        faviconUrl: r.favicon_url,
        snippet: r.snippet,
        publishedAt: r.published_at,
        hintCategory: bucket.category,
      });
    }
    perBucket.push(bucketCandidates);
  }
  const candidates: Candidate[] = [];
  for (let round = 0; round < 3; round += 1) {
    for (const bucketCandidates of perBucket) {
      const c = bucketCandidates[round];
      if (c && candidates.length < MAX_CANDIDATES) candidates.push(c);
    }
  }

  // Turn candidates into cards.
  let added = 0;
  for (const c of candidates) {
    if (added >= MAX_NEW_PER_RUN) break;
    let card: z.infer<typeof cardSchema>;
    try {
      card = await ctx.inference.complete(
        [
          "次のWeb記事を、AIエージェント活用情報ボードのカードとして評価・要約してください。",
          "対象読者は Muse をはじめとするAIエージェント（Dots、OpenClaw、Claude Code、Codex、Cursor等）を日常的に使う個人です。",
          "",
          `タイトル: ${c.title}`,
          `出典: ${c.sourceName ?? "不明"}`,
          `抜粋: ${c.snippet ?? "（抜粋なし）"}`,
          "",
          "判定と作成のルール:",
          "- relevant: AIエージェントの活用アイディア、AGENTS.mdやプロンプトのノウハウ、モデル毎の性格・得意不得意、公開Skills、実用Tipsのいずれかに実質的に役立つ内容なら true。広告、釣り記事、無関係な話題、根拠の薄い宣伝だけの記事は false。",
          "- title_ja: タイトルが日本語でない場合のみ、内容を正確に伝える自然な日本語訳を返す。もとのタイトルが日本語なら null。",
          "- summary_ja: 抜粋から読み取れる範囲で2〜3文の日本語要約。抜粋にない数値・固有名詞・主張を創作しないこと。",
          `- category: 「活用アイディア」「ノウハウ」「モデル比較」「Skills」「Tips」のうち最も合うもの。検索の都合で「${c.hintCategory}」寄りの記事だが、内容が違えば内容を優先する。`,
          "- takeaway: 読者が自分のエージェント運用（Muse／コーディングエージェント等）にどう活かせるかを一文で具体的に。",
        ].join("\n"),
        {
          system:
            "あなたはAIエージェント活用情報のキュレーターです。誇張や釣り表現を避け、出典の抜粋に忠実に要約します。",
          schema: cardSchema,
        },
      );
    } catch {
      continue; // skip a candidate whose card generation failed
    }
    if (!card.relevant) continue;
    await db.insert(schema.items).values({
      title: c.title,
      titleJa: card.title_ja,
      url: c.url,
      sourceName: c.sourceName,
      faviconUrl: c.faviconUrl,
      summaryJa: card.summary_ja,
      category: card.category,
      takeaway: card.takeaway,
      sourcePublishedAt: c.publishedAt,
      status: "new",
      starred: false,
      addedAt: now,
    });
    added += 1;
  }

  // Record the refresh instant (and any new trend note) in the single
  // meta row, creating it on the first run.
  if (metaRow) {
    await db
      .update(schema.meta)
      .set({
        lastRefreshedAt: now,
        ...(newTrendNote !== null
          ? { trendNote: newTrendNote, trendNoteWeek: newTrendWeek }
          : {}),
      })
      .where(eq(schema.meta.id, 1));
  } else {
    await db.insert(schema.meta).values({
      id: 1,
      lastRefreshedAt: now,
      trendNote: newTrendNote,
      trendNoteWeek: newTrendWeek,
    });
  }

  ctx.invalidateQueries();
  return { added, trendUpdated };
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export const Actions = {
  listItems: defineAction({
    description:
      "Lists board cards (newest first) with optional category, view, and text filters, plus board meta (last refresh time, weekly trend note, total count).",
    request: z.object({
      category: z.enum(CATEGORIES).optional(),
      view: z
        .enum(["all", "later", "tried", "starred", "archived"])
        .default("all"),
      query: z.string().trim().max(100).optional(),
      limit: z.number().int().positive().max(200).default(100),
    }),
    response: z.object({
      items: z.array(itemShape),
      lastRefreshedAt: z.string().nullable(),
      trendNote: z.string().nullable(),
      totalCount: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const conditions = [];
      if (args.category) conditions.push(eq(schema.items.category, args.category));
      if (args.view === "all") conditions.push(ne(schema.items.status, "archived"));
      if (args.view === "later") conditions.push(eq(schema.items.status, "later"));
      if (args.view === "tried") conditions.push(eq(schema.items.status, "tried"));
      if (args.view === "archived") conditions.push(eq(schema.items.status, "archived"));
      if (args.view === "starred") {
        conditions.push(eq(schema.items.starred, true));
        conditions.push(ne(schema.items.status, "archived"));
      }
      if (args.query) {
        const pat = `%${args.query}%`;
        const textMatch = or(
          like(schema.items.title, pat),
          like(schema.items.titleJa, pat),
          like(schema.items.summaryJa, pat),
          like(schema.items.takeaway, pat),
        );
        if (textMatch) conditions.push(textMatch);
      }
      const where = conditions.length > 0 ? and(...conditions) : undefined;
      const rows = await db
        .select()
        .from(schema.items)
        .where(where)
        .orderBy(desc(schema.items.addedAt), desc(schema.items.id))
        .limit(args.limit);
      const all = await db.select({ id: schema.items.id }).from(schema.items);
      const metaRows = await db.select().from(schema.meta).where(eq(schema.meta.id, 1));
      const metaRow = metaRows[0];
      return {
        items: rows.map(toItem),
        lastRefreshedAt: metaRow?.lastRefreshedAt
          ? metaRow.lastRefreshedAt.toISOString()
          : null,
        trendNote: metaRow?.trendNote ?? null,
        totalCount: all.length,
      };
    },
  }),

  refreshBoard: defineAction({
    description:
      "Searches the web for new AI-agent know-how, dedupes against stored URLs, summarizes new finds in Japanese, and appends them as board cards. On Sundays also updates the weekly trend note.",
    request: z.object({}),
    response: z.object({
      added: z.number(),
      trendUpdated: z.boolean(),
      lastRefreshedAt: z.string(),
    }),
    async handler(ctx) {
      const { added, trendUpdated } = await runRefresh(ctx);
      return {
        added,
        trendUpdated,
        lastRefreshedAt: new Date().toISOString(),
      };
    },
  }),

  setItemStatus: defineAction({
    description: "Sets one card's status (new / later / tried / archived).",
    request: z.object({
      id: z.number().int().positive(),
      status: z.enum(ITEM_STATUSES),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.items)
        .set({ status: args.status })
        .where(eq(schema.items.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  setStarred: defineAction({
    description: "Stars or unstars one card.",
    request: z.object({
      id: z.number().int().positive(),
      starred: z.boolean(),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db
        .update(schema.items)
        .set({ starred: args.starred })
        .where(eq(schema.items.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
