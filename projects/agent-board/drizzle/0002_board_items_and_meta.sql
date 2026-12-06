DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  title_ja TEXT,
  url TEXT NOT NULL UNIQUE,
  source_name TEXT,
  favicon_url TEXT,
  summary_ja TEXT NOT NULL,
  category TEXT NOT NULL,
  takeaway TEXT NOT NULL,
  source_published_at TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  starred INTEGER NOT NULL DEFAULT 0,
  added_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE meta (
  id INTEGER PRIMARY KEY,
  last_refreshed_at INTEGER,
  trend_note TEXT,
  trend_note_week TEXT
);
