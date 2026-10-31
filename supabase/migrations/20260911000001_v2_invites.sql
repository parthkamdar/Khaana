-- Migration: v2_invites
-- Created: 2026-09-11
-- WHY: Retained from V1 as-is (signup wizard + /invite/[token] already reference this
-- table; see docs/_v1-archive/schema.md for the original column shape). Deferred out
-- of Phase 1 (docs/status/2026-09-08_phase-0-1.md, open item #2) since signup already
-- tolerates its absence. Created now because regenerating src/lib/supabase/types.ts
-- for the Phase 2 UI rebuild would otherwise type-error every `.from('invites')` call
-- in the (out-of-scope, untouched) auth feature. Auth behavior itself is not redesigned
-- here — this only makes the existing V1 auth code compile and work again.
--
-- NOTE: /invite/[token]/page.tsx joins `households!inner(name)` from an anonymous
-- (pre-signup) session. This migration does not add public household access, so that
-- join may still come back empty for an anon reader — a pre-existing V1 gap, not
-- something this migration attempts to fix (auth redesign is out of scope).

-- UP
CREATE TABLE invites (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  email        TEXT NOT NULL,
  token        UUID NOT NULL DEFAULT gen_random_uuid(),
  invited_by   UUID REFERENCES users(id) ON DELETE SET NULL,
  expires_at   TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  used_at      TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (token)
);

CREATE INDEX idx_invites_token ON invites(token);
CREATE INDEX idx_invites_email ON invites(email) WHERE used_at IS NULL;

ALTER TABLE invites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "invites_select_household" ON invites;
CREATE POLICY "invites_select_household" ON invites FOR SELECT
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "invites_select_public_token" ON invites;
CREATE POLICY "invites_select_public_token" ON invites FOR SELECT
  USING (used_at IS NULL AND expires_at > now());

DROP POLICY IF EXISTS "invites_insert_household" ON invites;
CREATE POLICY "invites_insert_household" ON invites FOR INSERT
  WITH CHECK (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "invites_update_accept" ON invites;
CREATE POLICY "invites_update_accept" ON invites FOR UPDATE
  USING (used_at IS NULL AND expires_at > now())
  WITH CHECK (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- DOWN (manual rollback only — kept as a comment, not runnable SQL):
--   DROP TABLE IF EXISTS invites CASCADE;
