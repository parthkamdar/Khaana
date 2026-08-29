-- Migration: v2_households_users
-- Created: 2026-08-30
-- V2 pivot — fresh schema on a new (empty) Supabase project. All CREATE, no ALTER.
-- RLS pattern: household-scoped access via users.household_id = auth.uid() lookup.

-- UP

-- households ---------------------------------------------------------------
CREATE TABLE households (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE households ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "households_select" ON households;
CREATE POLICY "households_select" ON households FOR SELECT
  USING (id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "households_insert" ON households;
CREATE POLICY "households_insert" ON households FOR INSERT
  WITH CHECK (true); -- any authenticated user may create a household during setup

DROP POLICY IF EXISTS "households_update" ON households;
CREATE POLICY "households_update" ON households FOR UPDATE
  USING (id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- users (extends auth.users) ----------------------------------------------
CREATE TABLE users (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES households(id) ON DELETE SET NULL,
  name         TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_household ON users(household_id);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "users_select_self" ON users;
CREATE POLICY "users_select_self" ON users FOR SELECT
  USING (id = auth.uid());

-- also allow seeing household co-members (shared household data)
DROP POLICY IF EXISTS "users_select_household" ON users;
CREATE POLICY "users_select_household" ON users FOR SELECT
  USING (household_id IS NOT NULL
         AND household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "users_insert_self" ON users;
CREATE POLICY "users_insert_self" ON users FOR INSERT
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "users_update_self" ON users;
CREATE POLICY "users_update_self" ON users FOR UPDATE
  USING (id = auth.uid());

-- DOWN
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS households;
