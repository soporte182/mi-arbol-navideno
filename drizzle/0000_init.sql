CREATE TABLE IF NOT EXISTS trees (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  theme TEXT NOT NULL,
  unlock_at INTEGER NOT NULL,
  token_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS gifts (
  id TEXT PRIMARY KEY NOT NULL,
  tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  sender TEXT NOT NULL,
  message TEXT NOT NULL,
  wrap TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS gifts_tree_created ON gifts(tree_id,created_at);
