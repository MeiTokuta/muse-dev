DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
--> statement-breakpoint
CREATE TABLE home_state (
  id INTEGER PRIMARY KEY,
  theme TEXT NOT NULL DEFAULT 'ink',
  speech TEXT NOT NULL DEFAULT '',
  portrait_ink_key TEXT,
  portrait_porcelain_key TEXT,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE panels (
  section TEXT PRIMARY KEY,
  body TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE token_usage (
  id INTEGER PRIMARY KEY,
  weekly_percent REAL NOT NULL,
  reset_label TEXT NOT NULL DEFAULT '',
  reset_at TEXT,
  extra_percent REAL NOT NULL DEFAULT 0,
  extra_remaining_label TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
