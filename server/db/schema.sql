-- Schema for New Horizon College of Engineering Literary Club Database

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'ADMIN', -- 'ADMIN' or 'EDITOR'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  date_start TEXT NOT NULL,
  date_end TEXT,
  year INTEGER NOT NULL DEFAULT 2025,
  category TEXT NOT NULL, -- 'Debate', 'MUN', 'Poetry', 'Quiz', 'Writing', 'Open Mic'
  venue TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT,
  poster_url TEXT,
  report_pdf_url TEXT,
  prize_info TEXT,
  rules TEXT,
  external_links TEXT, -- JSON string or comma-separated
  registration_link TEXT,
  is_featured INTEGER DEFAULT 0, -- 1 = featured, 0 = regular
  status TEXT NOT NULL DEFAULT 'published', -- 'published' or 'draft'
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS initium_editions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  year INTEGER NOT NULL UNIQUE,
  theme TEXT NOT NULL,
  description TEXT NOT NULL,
  hero_poster_url TEXT,
  prize_categories_json TEXT, -- JSON array of categories & bounties
  rules_pdf_url TEXT,
  reports_json TEXT,
  external_links_json TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nhmun_editions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  year INTEGER NOT NULL UNIQUE,
  description TEXT NOT NULL,
  hero_media_url TEXT,
  secretariat_info_json TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nhmun_committees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  edition_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL, -- e.g. 'UNGA - DISEC'
  delegate_count TEXT,
  description TEXT NOT NULL,
  agenda TEXT NOT NULL,
  moderator_info TEXT,
  badge_type TEXT DEFAULT 'PRIMARY', -- 'PRIMARY', 'SECONDARY', 'TERTIARY'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (edition_id) REFERENCES nhmun_editions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS literary_pieces (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  author TEXT NOT NULL,
  author_dept TEXT,
  category TEXT NOT NULL, -- 'POETRY', 'DEBATE REFLECTION', 'FLASH FICTION', 'MICRO HAIKU', 'ESSAY'
  content TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  cover_image_url TEXT,
  publication_date TEXT NOT NULL,
  is_featured INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  applause_count INTEGER DEFAULT 128,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS committee_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  academic_year TEXT NOT NULL, -- e.g. '2024-25'
  department TEXT NOT NULL, -- e.g. 'CSE '25'
  photograph_url TEXT NOT NULL,
  short_bio TEXT NOT NULL,
  quote TEXT,
  favorite_book TEXT,
  social_links_json TEXT,
  display_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active', -- 'active' or 'inactive'
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS gallery_albums (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  date_str TEXT NOT NULL,
  description TEXT,
  event_id INTEGER,
  cover_image_url TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS media (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  url TEXT NOT NULL,
  alt_text TEXT,
  album_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (album_id) REFERENCES gallery_albums(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  cta_text TEXT,
  cta_url TEXT,
  status TEXT NOT NULL DEFAULT 'active', -- 'active' or 'inactive'
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS homepage_content (
  id INTEGER PRIMARY KEY DEFAULT 1,
  hero_overline TEXT NOT NULL,
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  manifesto_quote TEXT NOT NULL,
  metrics_json TEXT NOT NULL,
  verbs_json TEXT NOT NULL,
  dispatch_title TEXT NOT NULL,
  dispatch_subtitle TEXT NOT NULL,
  dispatch_text TEXT NOT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  user_name TEXT NOT NULL,
  action TEXT NOT NULL, -- e.g. 'CREATE_EVENT', 'UPDATE_COMMITTEE'
  entity_type TEXT NOT NULL, -- e.g. 'EVENT', 'COMMITTEE'
  entity_id INTEGER,
  details TEXT,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Wordplay Feature Tables
CREATE TABLE IF NOT EXISTS daily_words (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  word TEXT UNIQUE NOT NULL,
  definition TEXT NOT NULL,
  part_of_speech TEXT NOT NULL DEFAULT 'noun',
  example_sentence TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'MEDIUM',
  scheduled_date TEXT UNIQUE NOT NULL, -- YYYY-MM-DD
  published INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS word_games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  daily_word_id INTEGER NOT NULL,
  user_id INTEGER,
  guest_session_id TEXT,
  player_name TEXT NOT NULL DEFAULT 'Anonymous Wordsmith',
  player_usn TEXT,
  started_at DATETIME NOT NULL,
  completed_at DATETIME,
  attempts INTEGER NOT NULL DEFAULT 0,
  solved INTEGER NOT NULL DEFAULT 0,
  completion_time_ms INTEGER,
  flagged INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (daily_word_id) REFERENCES daily_words(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS word_guesses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game_id INTEGER NOT NULL,
  guess TEXT NOT NULL,
  attempt_number INTEGER NOT NULL,
  result_json TEXT NOT NULL,
  submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (game_id) REFERENCES word_games(id) ON DELETE CASCADE
);

-- Club Achievements Table
CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  award_title TEXT NOT NULL DEFAULT 'Winner',
  event_name TEXT,
  recipients TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '2026 - 2027',
  achievement_date TEXT,
  category TEXT NOT NULL DEFAULT 'Debate',
  description TEXT NOT NULL,
  image_url TEXT,
  report_pdf_url TEXT,
  is_featured INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published', -- 'published' or 'draft'
  display_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

