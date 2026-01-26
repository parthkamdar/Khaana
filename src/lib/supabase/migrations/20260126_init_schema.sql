-- Migration: init_schema
-- Created: 2026-01-26

-- UP
-- households
CREATE TABLE households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- users (extends Supabase auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES households(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS: households
ALTER TABLE households ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their household"
  ON households FOR SELECT
  USING (id IN (SELECT household_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can create households"
  ON households FOR INSERT
  WITH CHECK (true); -- Authenticated users can create a household

-- RLS: users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  WITH CHECK (id = auth.uid());

-- Indexes
CREATE INDEX idx_users_household ON users(household_id);

-- DOWN
DROP TABLE users;
DROP TABLE households;
