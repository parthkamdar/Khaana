-- Migration: v2_telegram_bindings
-- Created: 2026-08-30
-- Binds ONE shared household Telegram group chat to a household (not per-user).
-- Nudges (Saturday + nightly) post to this chat_id. One-time /start handshake sets it.

-- UP
CREATE TABLE telegram_bindings (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL UNIQUE REFERENCES households(id) ON DELETE CASCADE,
  chat_id      TEXT NOT NULL,          -- Telegram group chat id (may be negative, hence TEXT)
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_telegram_bindings_chat ON telegram_bindings(chat_id);

ALTER TABLE telegram_bindings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "telegram_bindings_select" ON telegram_bindings;
CREATE POLICY "telegram_bindings_select" ON telegram_bindings FOR SELECT
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "telegram_bindings_insert" ON telegram_bindings;
CREATE POLICY "telegram_bindings_insert" ON telegram_bindings FOR INSERT
  WITH CHECK (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "telegram_bindings_update" ON telegram_bindings;
CREATE POLICY "telegram_bindings_update" ON telegram_bindings FOR UPDATE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "telegram_bindings_delete" ON telegram_bindings;
CREATE POLICY "telegram_bindings_delete" ON telegram_bindings FOR DELETE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- NOTE: the scheduled nudge worker reads telegram_bindings with the service role
-- key, which bypasses RLS. No public/anon policy is defined here by design.

-- DOWN (manual rollback only — kept as a comment, not runnable SQL):
--   DROP TABLE IF EXISTS telegram_bindings CASCADE;
