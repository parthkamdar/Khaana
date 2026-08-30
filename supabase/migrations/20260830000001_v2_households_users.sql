-- Migration: v2_households_users
-- Created: 2026-08-30
-- V2 pivot — fresh schema on a new (empty) Supabase project. All CREATE, no ALTER.
-- RLS pattern: household-scoped access via users.household_id = auth.uid() lookup.
-- NOTE: both tables are created before any policy, because the households policies
-- reference the users table (CREATE POLICY validates table refs immediately).

-- UP

-- 1. Tables --------------------------------------------------------------------
CREATE TABLE households (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES households(id) ON DELETE SET NULL,
  name         TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_household ON users(household_id);

-- 2. Enable RLS --------------------------------------------------------------
ALTER TABLE households ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 3. Policies: households ---------------------------------------------------
DROP POLICY IF EXISTS "households_select" ON households;
CREATE POLICY "households_select" ON households FOR SELECT
  USING (id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "households_insert" ON households;
CREATE POLICY "households_insert" ON households FOR INSERT
  WITH CHECK (true); -- any authenticated user may create a household during setup

DROP POLICY IF EXISTS "households_update" ON households;
CREATE POLICY "households_update" ON households FOR UPDATE
  USING (id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- 4. Policies: users ------------------------------------------------------
-- Self-access only. A policy that lets users see household co-members would have
-- to sub-query `users` from within a `users` policy -> infinite RLS recursion.
-- Every other table derives the household via `SELECT household_id FROM users
-- WHERE id = auth.uid()`, which only needs this self-select policy. If co-member
-- visibility is needed later, expose it through a SECURITY DEFINER function.
DROP POLICY IF EXISTS "users_select_self" ON users;
CREATE POLICY "users_select_self" ON users FOR SELECT
  USING (id = auth.uid());

DROP POLICY IF EXISTS "users_insert_self" ON users;
CREATE POLICY "users_insert_self" ON users FOR INSERT
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "users_update_self" ON users;
CREATE POLICY "users_update_self" ON users FOR UPDATE
  USING (id = auth.uid());

-- DOWN (manual rollback only — `supabase db push` executes every statement in
-- this file, so the rollback is kept as a comment, not runnable SQL):
--   DROP TABLE IF EXISTS users CASCADE;
--   DROP TABLE IF EXISTS households CASCADE;
