// Drizzle schema for the agent tips board.
//
// `items` holds one clipped article per row: a real search result (title +
// URL copied verbatim from the search channel) enriched by inference with a
// Japanese summary, a category, and a one-line takeaway. `url` is unique and
// is the dedupe key for the daily refresh. `meta` is a single-row table
// (id = 1) holding board-level state: last refresh time and the weekly
// trend note.

import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const CATEGORIES = [
  "活用アイディア",
  "ノウハウ",
  "モデル比較",
  "Skills",
  "Tips",
] as const;

export const ITEM_STATUSES = ["new", "later", "tried", "archived"] as const;

export const items = sqliteTable("items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  titleJa: text("title_ja"),
  url: text("url").notNull().unique(),
  sourceName: text("source_name"),
  faviconUrl: text("favicon_url"),
  summaryJa: text("summary_ja").notNull(),
  category: text("category", { enum: CATEGORIES }).notNull(),
  takeaway: text("takeaway").notNull(),
  sourcePublishedAt: text("source_published_at"),
  status: text("status", { enum: ITEM_STATUSES }).notNull().default("new"),
  starred: integer("starred", { mode: "boolean" }).notNull().default(false),
  addedAt: integer("added_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const meta = sqliteTable("meta", {
  id: integer("id").primaryKey(),
  lastRefreshedAt: integer("last_refreshed_at", { mode: "timestamp_ms" }),
  trendNote: text("trend_note"),
  trendNoteWeek: text("trend_note_week"),
});
