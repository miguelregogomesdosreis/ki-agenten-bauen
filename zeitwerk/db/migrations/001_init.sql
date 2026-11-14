-- ZEITWERK: Ausgangsschema
-- Öffentliche Katalogdaten und interne Vorgangsdaten liegen in getrennten Tabellen.

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE admin_users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'redaktion')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE TABLE watches (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  reference TEXT NOT NULL DEFAULT '',
  year INTEGER,
  condition TEXT NOT NULL CHECK (condition IN ('ungetragen', 'sehr_gut', 'gut', 'getragen')),
  condition_notes TEXT NOT NULL DEFAULT '',
  price_eur INTEGER,
  price_on_request INTEGER NOT NULL DEFAULT 0,
  -- Öffentlicher Produktstatus. Der Bearbeitungsstatus von Anfragen ist davon getrennt.
  status TEXT NOT NULL DEFAULT 'entwurf'
    CHECK (status IN ('entwurf', 'verfuegbar', 'reserviert', 'verkauft', 'archiviert')),
  diameter_mm REAL,
  case_size_label TEXT NOT NULL DEFAULT '',
  movement TEXT NOT NULL CHECK (movement IN ('automatik', 'handaufzug', 'quarz', 'spring_drive')),
  caliber TEXT NOT NULL DEFAULT '',
  case_material TEXT NOT NULL
    CHECK (case_material IN ('edelstahl', 'titan', 'gelbgold', 'rotgold', 'weissgold', 'stahl_gold', 'platin', 'keramik')),
  dial TEXT NOT NULL DEFAULT '',
  bracelet TEXT NOT NULL DEFAULT '',
  has_box INTEGER NOT NULL DEFAULT 0,
  has_papers INTEGER NOT NULL DEFAULT 0,
  delivery_scope TEXT NOT NULL DEFAULT '',
  service_history TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  -- Herkunft der Angaben: was der Verkäufer mitgeteilt hat
  seller_statements TEXT NOT NULL DEFAULT '',
  -- Dokumentierte Prüfung. Öffentlich nur sichtbar, wenn alle drei Felder gefüllt sind.
  auth_checked_at TEXT,
  auth_checked_by TEXT NOT NULL DEFAULT '',
  auth_check_scope TEXT NOT NULL DEFAULT '',
  -- Intern, niemals öffentlich
  serial_number TEXT NOT NULL DEFAULT '',
  internal_notes TEXT NOT NULL DEFAULT '',
  is_demo INTEGER NOT NULL DEFAULT 0,
  is_featured INTEGER NOT NULL DEFAULT 0,
  illustration TEXT,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX watches_status_idx ON watches(status, published_at);
CREATE INDEX watches_brand_idx ON watches(brand);

CREATE TABLE watch_images (
  id INTEGER PRIMARY KEY,
  watch_id INTEGER NOT NULL REFERENCES watches(id) ON DELETE CASCADE,
  file_base TEXT NOT NULL,
  alt TEXT NOT NULL DEFAULT '',
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX watch_images_watch_idx ON watch_images(watch_id, sort);

-- Kaufanfragen zu einer Uhr und allgemeine Kontaktanfragen
CREATE TABLE inquiries (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('uhr', 'kontakt')),
  watch_id INTEGER REFERENCES watches(id) ON DELETE SET NULL,
  watch_label TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  preferred_contact TEXT NOT NULL DEFAULT 'email' CHECK (preferred_contact IN ('email', 'telefon')),
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'neu' CHECK (status IN ('neu', 'in_bearbeitung', 'beantwortet', 'abgeschlossen')),
  closed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX inquiries_status_idx ON inquiries(status, created_at);

CREATE TABLE sell_submissions (
  id INTEGER PRIMARY KEY,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  reference TEXT NOT NULL DEFAULT '',
  year INTEGER,
  condition TEXT NOT NULL,
  has_box TEXT NOT NULL CHECK (has_box IN ('ja', 'nein', 'unbekannt')),
  has_papers TEXT NOT NULL CHECK (has_papers IN ('ja', 'nein', 'unbekannt')),
  service_known TEXT NOT NULL CHECK (service_known IN ('ja', 'nein', 'unbekannt')),
  notes TEXT NOT NULL DEFAULT '',
  sale_type TEXT NOT NULL CHECK (sale_type IN ('kommission', 'ankauf', 'unentschlossen')),
  price_expectation_eur INTEGER,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  preferred_contact TEXT NOT NULL DEFAULT 'email' CHECK (preferred_contact IN ('email', 'telefon')),
  privacy_ack_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'neu'
    CHECK (status IN ('neu', 'in_pruefung', 'rueckfrage', 'angebot', 'vereinbart', 'abgelehnt', 'abgeschlossen')),
  closed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX sell_status_idx ON sell_submissions(status, created_at);

-- Private Uploads. Die Dateien liegen außerhalb des öffentlichen Verzeichnisses.
CREATE TABLE sell_files (
  id INTEGER PRIMARY KEY,
  submission_id INTEGER NOT NULL REFERENCES sell_submissions(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('vorderseite', 'rueckseite', 'armband', 'zubehoer')),
  stored_name TEXT NOT NULL UNIQUE,
  size_bytes INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE search_requests (
  id INTEGER PRIMARY KEY,
  brand TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '',
  budget_eur INTEGER,
  condition_pref TEXT NOT NULL DEFAULT 'egal',
  box_papers_pref TEXT NOT NULL DEFAULT 'egal'
    CHECK (box_papers_pref IN ('egal', 'erwuenscht', 'erforderlich')),
  email TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'neu' CHECK (status IN ('neu', 'aktiv', 'pausiert', 'abgeschlossen')),
  closed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE notes (
  id INTEGER PRIMARY KEY,
  entity TEXT NOT NULL CHECK (entity IN ('inquiry', 'sell', 'search')),
  entity_id INTEGER NOT NULL,
  admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX notes_entity_idx ON notes(entity, entity_id);

CREATE TABLE authors (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  is_placeholder INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE articles (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  key_points TEXT NOT NULL DEFAULT '[]',
  sources TEXT NOT NULL DEFAULT '[]',
  related_brands TEXT NOT NULL DEFAULT '',
  author_id INTEGER REFERENCES authors(id) ON DELETE SET NULL,
  category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'entwurf' CHECK (status IN ('entwurf', 'veroeffentlicht')),
  -- Öffentlich sichtbar, aber als ungeprüfter Entwurf markiert und von der Indexierung ausgenommen
  needs_review INTEGER NOT NULL DEFAULT 1,
  published_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE audit_events (
  id INTEGER PRIMARY KEY,
  admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL DEFAULT '',
  entity_id TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX audit_created_idx ON audit_events(created_at);

-- Postausgang des Demo-Mailadapters. Einträge hier wurden NICHT versendet.
CREATE TABLE outbox (
  id INTEGER PRIMARY KEY,
  template TEXT NOT NULL,
  recipient_role TEXT NOT NULL,
  subject TEXT NOT NULL,
  entity TEXT NOT NULL DEFAULT '',
  entity_id INTEGER,
  delivery TEXT NOT NULL DEFAULT 'nicht_versendet',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
