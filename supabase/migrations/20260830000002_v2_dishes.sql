-- Migration: v2_dishes
-- Created: 2026-08-30
-- V2 dish = name + optional type + optional Tiptap-HTML description + optional image.
-- No ingredients, no macros — every field except name is optional and never gates planning.

-- UP
CREATE TABLE dishes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  type         TEXT CHECK (type IS NULL OR type IN ('curry', 'dal', 'bread', 'rice', 'other')),
  description  TEXT,            -- Tiptap rich-text HTML, optional
  image_url    TEXT,            -- Supabase Storage public URL, optional
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_dishes_household ON dishes(household_id);

ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dishes_select" ON dishes;
CREATE POLICY "dishes_select" ON dishes FOR SELECT
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "dishes_insert" ON dishes;
CREATE POLICY "dishes_insert" ON dishes FOR INSERT
  WITH CHECK (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "dishes_update" ON dishes;
CREATE POLICY "dishes_update" ON dishes FOR UPDATE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "dishes_delete" ON dishes;
CREATE POLICY "dishes_delete" ON dishes FOR DELETE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- DOWN (manual rollback only — kept as a comment, not runnable SQL):
--   DROP TABLE IF EXISTS dishes CASCADE;
