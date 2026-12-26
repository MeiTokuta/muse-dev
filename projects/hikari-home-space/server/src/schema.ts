// Drizzle schema for ヒカリのお部屋 (Hikari's room, a personal home screen).
//
// One shared skeleton, two theme faces (Ink Rose / Porcelain). All display
// data lives here so scheduled tasks can write summaries in and the page
// itself only renders: home_state (theme, speech line, portrait blob keys),
// panels (one summary row per section), token_usage (weekly gauge values).

import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const homeState = sqliteTable("home_state", {
  id: integer("id").primaryKey(),
  theme: text("theme", { enum: ["ink", "porcelain"] })
    .notNull()
    .default("ink"),
  speech: text("speech").notNull().default(""),
  // Portrait images are replaceable later, one per theme face. Null renders
  // the placeholder frame.
  portraitInkKey: text("portrait_ink_key"),
  portraitPorcelainKey: text("portrait_porcelain_key"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const panels = sqliteTable("panels", {
  section: text("section", {
    enum: ["schedule", "projects", "events", "board"],
  }).primaryKey(),
  body: text("body").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const tokenUsage = sqliteTable("token_usage", {
  id: integer("id").primaryKey(),
  weeklyPercent: real("weekly_percent").notNull(),
  // Display label for the reset moment, e.g. "DEC 31" (source timezone JST).
  resetLabel: text("reset_label").notNull().default(""),
  resetAt: text("reset_at"),
  extraPercent: real("extra_percent").notNull().default(0),
  extraRemainingLabel: text("extra_remaining_label").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
