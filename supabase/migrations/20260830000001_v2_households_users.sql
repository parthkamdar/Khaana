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
  -- who created it; lets the creator SELECT the row back immediately after INSERT
  -- (before their users row links them to it). Defaults to the JWT subject.
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid(),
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
-- "created_by = auth.uid()" is what makes signup work: the INSERT ... RETURNING
-- that supabase-js does on .insert().select() requires the new row to be visible
-- via a SELECT policy, and the users row that would link the creator does not
-- exist yet at that point.
DROP POLICY IF EXISTS "households_select" ON households;
CREATE POLICY "households_select" ON households FOR SELECT
  USING (created_by = auth.uid()
         OR id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "households_insert" ON households;
CREATE POLICY "households_insert" ON households FOR INSERT
  WITH CHECK (created_by = auth.uid()); -- authenticated user, creating on their own behalf

DROP POLICY IF EXISTS "households_update" ON households;
CREATE POLICY "households_update" ON households FOR UPDATE
  USING (created_by = auth.uid()
         OR id IN (SELECT household_id FROM users WHERE id = auth.uid()));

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

-- NOTE: this file was updated after it was already applied to the remote project.
-- The live database is brought in sync by 20260830000005_v2_households_created_by.sql,
-- which is the idempotent version of the households changes above. A fresh
-- `supabase db reset` / new project applies this file, then 0005 is a no-op.
