-- Migration: v2_households_created_by
-- Created: 2026-08-30
-- Brings the already-applied remote project in sync with the updated
-- 20260830000001 file. Idempotent: on a fresh db that already has these changes
-- from 0001, every statement here is a no-op.
--
-- WHY: signup does `supabase.from('households').insert({name}).select().single()`.
-- The .select() makes it INSERT ... RETURNING, and Postgres requires the new row
-- to be visible via a SELECT policy. The old households_select checked household
-- membership via the `users` table, but the creator's users row does not exist
-- yet at that moment -> "new row violates row-level security policy for table
-- households". A `created_by` column (default auth.uid()) fixes it.

-- UP
ALTER TABLE households
  ADD COLUMN IF NOT EXISTS created_by UUID
  REFERENCES auth.users(id) ON DELETE SET NULL DEFAULT auth.uid();

DROP POLICY IF EXISTS "households_select" ON households;
CREATE POLICY "households_select" ON households FOR SELECT
  USING (created_by = auth.uid()
         OR id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "households_insert" ON households;
CREATE POLICY "households_insert" ON households FOR INSERT
  WITH CHECK (created_by = auth.uid());

DROP POLICY IF EXISTS "households_update" ON households;
CREATE POLICY "households_update" ON households FOR UPDATE
  USING (created_by = auth.uid()
         OR id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- DOWN (manual rollback only — kept as a comment, not runnable SQL):
--   ALTER TABLE households DROP COLUMN IF EXISTS created_by;
--   (and restore the membership-only households policies from 20260830000001)
