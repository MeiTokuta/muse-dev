# Data Plan

## Context provenance
- `試しにエージェント用ボードを作ってみて` (verbatim build request; the user accepted the assistant's proposal to trial a topic-specific board Space as a pseudo-feed)
- `スペースとは、私が貴方のために作る小さなWebページ／アプリ…話題ごとにスペースを1つ作る…中は話題別のタブや列に分けて、集めた記事をカードで並べる…毎朝の定期実行で、そのスペースの中身を自動更新する` (assistant proposal explicitly accepted by the build request; defines the board shape: category-separated cards, daily automatic updates)
- `AI エージェント活用アイディア／AGENTS.md やプロンプトの推奨例・最適化テクニック／モデル毎の性格の違いや得意不得意／公開されている便利 Skills／その他の周辺情報、Tips` (prior user statement; defines the five board categories)
- `私の情報源が Twitter に偏りがちなので、それ以外のソースにも目を向けてもらえると嬉しい…Reddit なんかは日本語話者の私にとって漁りにくい` (prior user statement; refresh searches must span Reddit, Hacker News, GitHub, dev blogs — not just X — and English sources get Japanese summaries)
- `英語ソースは日本語要約＋出典＋「自分のMuse運用への活かし方」を添える` (accepted assistant proposal; every card carries a Japanese summary, a source link, and a one-line takeaway)
- `毎朝8時頃にダイジェストも開始して` (prior user statement; the board refresh runs daily just before the 8:00 digest so the board is fresh in the morning)
- The digest's dedupe ledger `workspace/goals/ai/hidden_files/seen.md` was probed with `muse.read` and does not exist yet (first digest run is 2026-12-07), so the board keeps its own dedupe by source URL in its database instead of depending on that file.

## Tested sources
### ctx.tool.web_search (runtime search channel)
**Used by**: `refreshBoard` action (daily cron + manual refresh button + post-submit first populate)
**Test command**: `bun /opt/muse/assets/spaces/ts-runtime/dist/probe-ctx.js < /tmp/probe-search.ts` — snippet calls `ctx.tool.web_search(q)` (query is a plain string) for three topic queries
**Sample output**: `AGENTS.md best practices` → dev.to "AGENTS.md: how to write the one rules file most coding agents now read" (https://dev.to/rulestack/agentsmd-how-to-write-the-one-rules-file-most-coding-agents-now-read-1p21), readme.com, builder.io, a GitHub gist; `Claude Code workflow tips reddit` → muneebdev.com, morphllm.com, zenn.dev; `AI coding agent skills github` → kdnuggets.com, awesome.hagicode.com, incube.club. Each result carries title, url, source domain, snippet, published_at (often null — treated as a hint only, never parsed into dates).
**Processing**: refresh runs a rotating set of ~6 queries across the five categories (AGENTS.md/prompt optimization, agent use-case ideas, model comparisons, agent Skills/SKILL.md, Reddit/HN discussions, general tips), drops index/section pages (`is_index_page`), drops URLs already stored, caps new cards at 8 per run.

### ctx.inference.complete (runtime inference channel)
**Used by**: `refreshBoard` action — turns each new search result into a board card
**Test command**: `bun /opt/muse/assets/spaces/ts-runtime/dist/probe-ctx.js < /tmp/probe-inference.ts` — signature is `complete(prompt, { system, schema })` with a Zod schema (an object-first call and a schema-less call both error; the two-arg form with schema succeeds)
**Sample output**: for the dev.to AGENTS.md result → `{"summary_ja":"AGENTS.mdは、多くのコーディングエージェントが参照する共通のオープン形式のルールファイルだ。短く保ち、古くなったルールは定期的に削除し…","category":"ノウハウ","takeaway":"自分のエージェント運用では、AGENTS.mdを定期的に見直して不要な指示を削り…"}`
**Processing**: one call per candidate with a Zod schema {title_ja (only if the original title is not Japanese), summary_ja (2–3 sentences), category (one of the five), takeaway (one line: how to apply it to the user's own agent setup)}. On Sundays the refresh additionally makes one call that synthesizes the week's stored cards into a short trend note stored on the board.

## Long-term data behavior
- **Refresh policy**: `refreshBoard` runs once daily via a silent space_action cron (~07:00–08:00 JST window, before the 8:00 chat digest) and on demand from the board's refresh button. It only ever appends new cards; it never rewrites or deletes stored cards, and user state (status, star) is never touched by a refresh.
- **Growth**: up to ~8 new cards per run; dedupe is by exact source URL against all stored items, so the board grows monotonically and repeats are impossible. No cap that deletes old cards.
- **Ordering**: newest added first; category filter chips （すべて／活用アイディア／ノウハウ／モデル比較／Skills／Tips), a 「あとで試す」 status filter, and text search over title/summary.
- **Time semantics**: `added_at` is the refresh instant (stored as timestamp_ms, rendered viewer-local in Asia/Tokyo); the source's own publish date is shown only when the search result supplied one, labeled as the source date, never inferred.

## Imagery
Imagery not needed: the board is a text clipping board (title, Japanese summary, takeaway, source link). The only images are source favicons returned by the search channel, which its schema explicitly permits as small decorative icons with an onError fallback; no content photography is depicted.

## Rejected approaches
- **Tried**: reading the chat digest's dedupe ledger `workspace/goals/ai/hidden_files/seen.md` to seed or sync the board. **Why rejected**: the file does not exist yet (first digest runs 2026-12-07) and cross-reading another system's ledger is fragile; the board dedupes on its own stored URLs.
- **Tried**: populating the board from the Muse feed. **Why rejected**: the feed has no per-topic separation and no read API for artifacts (established in the parent conversation); the board's own daily search refresh is the mechanism the user accepted.
- **Tried**: `ctx.inference.complete` with an options-object first argument. **Why rejected**: probe proved the signature is `complete(prompt, options)` and a Zod `schema` is mandatory.
