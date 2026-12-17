-- =====================================================
-- Pavan Cuts Studio — SQLite Database Schema
-- Tables, Indexes, Views, and Triggers
-- =====================================================

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS system_config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS albums (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  emoji TEXT DEFAULT '🎬',
  description TEXT NOT NULL,
  cover_image TEXT,
  cover_video TEXT,
  subcategories TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER DEFAULT 0,
  is_featured INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  album_id INTEGER NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  subcategory TEXT NOT NULL DEFAULT 'Highlights',
  thumbnail_url TEXT,
  video_url TEXT,
  instagram_url TEXT DEFAULT '',
  duration TEXT DEFAULT '0:25',
  views_label TEXT DEFAULT 'New',
  is_showreel INTEGER DEFAULT 0,
  is_instagram_highlight INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'Film',
  description TEXT NOT NULL,
  turnaround TEXT DEFAULT '24–48 hrs',
  starting_price TEXT DEFAULT 'Custom Quote',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS testimonials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_name TEXT NOT NULL,
  client_role TEXT DEFAULT 'Verified Client',
  avatar_url TEXT,
  rating INTEGER DEFAULT 5,
  review TEXT NOT NULL,
  event_type TEXT DEFAULT 'Instagram Reel',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_name TEXT NOT NULL,
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  service TEXT NOT NULL,
  event_date TEXT DEFAULT '',
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS media_assets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  folder TEXT NOT NULL,
  filename TEXT NOT NULL,
  url TEXT UNIQUE NOT NULL,
  mime_type TEXT DEFAULT '',
  size_bytes INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);

-- Indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_videos_album_id ON videos(album_id);
CREATE INDEX IF NOT EXISTS idx_videos_showreel ON videos(is_showreel);
CREATE INDEX IF NOT EXISTS idx_videos_ig ON videos(is_instagram_highlight);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON media_assets(folder);

-- Views (SQLite read projections)
CREATE VIEW IF NOT EXISTS v_albums_with_counts AS
SELECT
  a.*,
  COUNT(v.id) AS video_count
FROM albums a
LEFT JOIN videos v ON v.album_id = a.id
GROUP BY a.id;

CREATE VIEW IF NOT EXISTS v_videos_detailed AS
SELECT
  v.*,
  a.title AS album_title,
  a.slug AS album_slug,
  a.emoji AS album_emoji
FROM videos v
JOIN albums a ON a.id = v.album_id;

-- Triggers for automatic timestamps
CREATE TRIGGER IF NOT EXISTS trg_settings_updated_at
AFTER UPDATE ON settings
FOR EACH ROW
BEGIN
  UPDATE settings SET updated_at = datetime('now') WHERE key = NEW.key;
END;

CREATE TRIGGER IF NOT EXISTS trg_system_config_updated_at
AFTER UPDATE ON system_config
FOR EACH ROW
BEGIN
  UPDATE system_config SET updated_at = datetime('now') WHERE key = NEW.key;
END;
