// Actions for ヒカリのお部屋 — a personal home screen with two theme faces
// (Ink Rose / Porcelain) over one shared skeleton.
//
// The page only renders stored data. Scheduled tasks (and Hikari herself)
// write in through updatePanelSummary / setSpeech / updateTokenUsage.
// refreshTokenUsage spawns an agent task that reads `subscription-status
// status` in the agent environment — the Space runtime cannot run that CLI —
// and saves the parsed values back through updateTokenUsage.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const SECTIONS = ["schedule", "projects", "events", "board"] as const;
const DEFAULT_SPEECH = "ごきげんよう、貴方。冬休み、ゆっくりできておりますか？";

const homeResponse = z.object({
  theme: z.enum(["ink", "porcelain"]),
  speech: z.string(),
  portraitInkUrl: z.string().nullable(),
  portraitPorcelainUrl: z.string().nullable(),
  panels: z.array(
    z.object({
      section: z.enum(SECTIONS),
      body: z.string(),
      updatedAt: z.string().nullable(),
    }),
  ),
  tokens: z
    .object({
      weeklyPercent: z.number(),
      resetLabel: z.string(),
      resetAt: z.string().nullable(),
      extraPercent: z.number(),
      extraRemainingLabel: z.string(),
      updatedAt: z.string(),
    })
    .nullable(),
});

async function ensureState(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.homeState).where(eq(schema.homeState.id, 1));
  if (rows[0]) return rows[0];
  const [inserted] = await db
    .insert(schema.homeState)
    .values({ id: 1, theme: "ink", speech: DEFAULT_SPEECH })
    .returning();
  if (!inserted) throw new Error("home_state insert returned no rows");
  return inserted;
}

export const Actions = {
  getHome: defineAction({
    description:
      "Returns everything the home screen renders: theme, speech line, portrait URLs, panel summaries, and stored token usage.",
    request: z.object({}),
    response: homeResponse,
    async handler(ctx): Promise<z.infer<typeof homeResponse>> {
      const db = ctx.db<typeof schema>();
      const state = await ensureState(ctx);
      const panelRows = await db.select().from(schema.panels);
      const tokenRows = await db.select().from(schema.tokenUsage).where(eq(schema.tokenUsage.id, 1));
      const tokens = tokenRows[0];
      const portraitUrl = async (key: string | null) =>
        key ? await ctx.blobs.getUrl(key).catch(() => null) : null;
      return {
        theme: state.theme,
        speech: state.speech,
        portraitInkUrl: await portraitUrl(state.portraitInkKey),
        portraitPorcelainUrl: await portraitUrl(state.portraitPorcelainKey),
        panels: SECTIONS.map((section) => {
          const row = panelRows.find((p) => p.section === section);
          return {
            section,
            body: row?.body ?? "",
            updatedAt: row ? row.updatedAt.toISOString() : null,
          };
        }),
        tokens: tokens
          ? {
              weeklyPercent: tokens.weeklyPercent,
              resetLabel: tokens.resetLabel,
              resetAt: tokens.resetAt,
              extraPercent: tokens.extraPercent,
              extraRemainingLabel: tokens.extraRemainingLabel,
              updatedAt: tokens.updatedAt.toISOString(),
            }
          : null,
      };
    },
  }),

  setTheme: defineAction({
    description: "Saves the chosen theme face (ink or porcelain) so the next open keeps it.",
    request: z.object({ theme: z.enum(["ink", "porcelain"]) }),
    response: z.object({ theme: z.enum(["ink", "porcelain"]) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureState(ctx);
      await db
        .update(schema.homeState)
        .set({ theme: args.theme, updatedAt: new Date() })
        .where(eq(schema.homeState.id, 1));
      ctx.invalidateQueries();
      return { theme: args.theme };
    },
  }),

  setSpeech: defineAction({
    description: "Replaces Hikari's one-line greeting shown at the bottom of the home screen.",
    request: z.object({ speech: z.string().trim().min(1).max(200) }),
    response: z.object({ speech: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureState(ctx);
      await db
        .update(schema.homeState)
        .set({ speech: args.speech, updatedAt: new Date() })
        .where(eq(schema.homeState.id, 1));
      ctx.invalidateQueries();
      return { speech: args.speech };
    },
  }),

  updatePanelSummary: defineAction({
    description:
      "Writes the summary text for one panel section (schedule, projects, events, board); empty body returns it to the empty state.",
    request: z.object({
      section: z.enum(SECTIONS),
      body: z.string().max(4000),
    }),
    response: z.object({ section: z.enum(SECTIONS), body: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.panels)
        .values({ section: args.section, body: args.body, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: schema.panels.section,
          set: { body: args.body, updatedAt: new Date() },
        });
      ctx.invalidateQueries();
      return { section: args.section, body: args.body };
    },
  }),

  updateTokenUsage: defineAction({
    description:
      "Stores Muse token usage read from `subscription-status status`: weekly percent used, reset label/instant, and extra-token percent and remaining label.",
    request: z.object({
      weeklyPercent: z.number().min(0).max(100),
      resetLabel: z.string().max(40).default(""),
      resetAt: z.string().max(60).nullable().default(null),
      extraPercent: z.number().min(0).max(100).default(0),
      extraRemainingLabel: z.string().max(60).default(""),
    }),
    response: z.object({ weeklyPercent: z.number(), resetLabel: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        id: 1,
        weeklyPercent: args.weeklyPercent,
        resetLabel: args.resetLabel,
        resetAt: args.resetAt,
        extraPercent: args.extraPercent,
        extraRemainingLabel: args.extraRemainingLabel,
        updatedAt: new Date(),
      };
      await db
        .insert(schema.tokenUsage)
        .values(values)
        .onConflictDoUpdate({ target: schema.tokenUsage.id, set: values });
      ctx.invalidateQueries();
      return { weeklyPercent: args.weeklyPercent, resetLabel: args.resetLabel };
    },
  }),

  refreshTokenUsage: defineAction({
    description:
      "Asks the agent to re-read `subscription-status status` and save fresh token usage through updateTokenUsage; stored values stay until it lands.",
    request: z.object({}),
    response: z.object({ started: z.boolean(), error: z.string().nullable() }),
    async handler(ctx) {
      const result = await ctx.agent.spawnTask(
        [
          "Update the token usage gauge in the ヒカリのお部屋 Space (slug: hikarinoobu-wu).",
          "Run the shell command `subscription-status status` exactly once and read its output.",
          "From the output extract: the weekly usage percent (e.g. \"Usage: 2% of free weekly limit\" -> 2),",
          "the weekly reset moment (e.g. \"Weekly limit resets Dec 31 at 7:09 AM JST\" -> resetLabel \"DEC 31\", resetAt as an ISO 8601 instant in JST if you can form it confidently, otherwise null),",
          "and the extra-token line (e.g. \"追加のトークン: 0%使用済み(残り10億トークン)\" -> extraPercent 0, extraRemainingLabel \"残り10億\").",
          "Then call the Space action `updateTokenUsage` on slug hikarinoobu-wu with those values.",
          "Do not invent numbers: if the command fails or a value is absent, leave the stored data untouched and say so in your reply.",
        ].join("\n"),
        { expectsAction: "updateTokenUsage", dedupeKey: "token-usage-refresh" },
      );
      if (!result.ok) return { started: false, error: result.error };
      return { started: true, error: null };
    },
  }),

  setPortrait: defineAction({
    description:
      "Stores a portrait image for one theme face (ink or porcelain) from base64 data, replacing the placeholder; pass dataBase64 null to clear it back to the placeholder.",
    request: z.object({
      theme: z.enum(["ink", "porcelain"]),
      dataBase64: z.string().min(1).nullable(),
      contentType: z.enum(["image/png", "image/jpeg", "image/webp"]).default("image/png"),
    }),
    response: z.object({ theme: z.enum(["ink", "porcelain"]), stored: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await ensureState(ctx);
      const key = `portrait-${args.theme}`;
      if (args.dataBase64) {
        const bytes = Uint8Array.from(atob(args.dataBase64), (c) => c.charCodeAt(0));
        await ctx.blobs.put(key, bytes, { contentType: args.contentType });
      } else {
        await ctx.blobs.delete(key).catch(() => undefined);
      }
      await db
        .update(schema.homeState)
        .set({
          ...(args.theme === "ink"
            ? { portraitInkKey: args.dataBase64 ? key : null }
            : { portraitPorcelainKey: args.dataBase64 ? key : null }),
          updatedAt: new Date(),
        })
        .where(eq(schema.homeState.id, 1));
      ctx.invalidateQueries();
      return { theme: args.theme, stored: Boolean(args.dataBase64) };
    },
  }),
} satisfies ActionsModule;
