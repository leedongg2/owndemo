CREATE TABLE IF NOT EXISTS inbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  received_at TEXT NOT NULL,
  env_from TEXT,
  env_to TEXT,
  hdr_from TEXT,
  hdr_reply_to TEXT,
  subject TEXT,
  message_id TEXT,
  in_reply_to TEXT,
  text_body TEXT,
  attachments TEXT,
  parse_error TEXT,
  raw_size INTEGER,
  truncated INTEGER NOT NULL DEFAULT 0,
  raw BLOB,
  auth TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  note TEXT
);
CREATE INDEX IF NOT EXISTS inbox_received ON inbox (received_at);
CREATE INDEX IF NOT EXISTS inbox_status ON inbox (status);
