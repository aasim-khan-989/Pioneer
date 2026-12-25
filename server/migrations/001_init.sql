-- Pioneer Enterprises — initial schema.
-- UUIDs via gen_random_uuid() (built into PostgreSQL 13+).
-- Personal data is kept to the minimum needed to answer inquiries.

CREATE TABLE IF NOT EXISTS services (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug        TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image       TEXT NOT NULL DEFAULT '',
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'manager', 'viewer')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row per anonymous visit. No IP addresses, no fingerprints — the browser
-- holds a random UUID in a signed cookie, only after consent.
CREATE TABLE IF NOT EXISTS visitor_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_visit   TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_activity TIMESTAMPTZ NOT NULL DEFAULT now(),
  landing_page  TEXT NOT NULL DEFAULT '/',
  referrer      TEXT,
  device        TEXT CHECK (device IN ('mobile', 'tablet', 'desktop'))
);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_activity ON visitor_sessions (last_activity);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_first_visit ON visitor_sessions (first_visit);

CREATE TABLE IF NOT EXISTS page_views (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES visitor_sessions (id) ON DELETE CASCADE,
  page_url   TEXT NOT NULL,
  referrer   TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_page_views_created ON page_views (created_at);
CREATE INDEX IF NOT EXISTS idx_page_views_session ON page_views (session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_url ON page_views (page_url);

CREATE TABLE IF NOT EXISTS interaction_events (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES visitor_sessions (id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  page       TEXT NOT NULL,
  meta       JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_interaction_events_type ON interaction_events (event_type, created_at);
CREATE INDEX IF NOT EXISTS idx_interaction_events_session ON interaction_events (session_id);

CREATE TABLE IF NOT EXISTS inquiries (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  phone          TEXT NOT NULL,
  email          TEXT,
  service        TEXT NOT NULL DEFAULT 'general',
  quantity       TEXT,
  description    TEXT NOT NULL,
  contact_method TEXT NOT NULL DEFAULT 'phone' CHECK (contact_method IN ('phone', 'whatsapp', 'email')),
  status         TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'converted', 'closed')),
  source_page    TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries (status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_service ON inquiries (service);
