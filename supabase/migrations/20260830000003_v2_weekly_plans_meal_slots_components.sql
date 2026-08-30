-- Migration: v2_weekly_plans_meal_slots_components
-- Created: 2026-08-30
-- Meal-composition backbone. A meal (slot) is an ordered list of 1..N components;
-- a component is one dish + optional free-text quantity. Quantity is dumb text —
-- never parsed or acted on by the system.
-- Day index: 0=Mon .. 5=Sat. NO SUNDAY. position starts at 1.

-- UP

-- weekly_plans ----------------------------------------------------------------
CREATE TABLE weekly_plans (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  week_start   DATE NOT NULL,           -- Monday of the week
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (household_id, week_start)
);

CREATE INDEX idx_weekly_plans_household ON weekly_plans(household_id);

ALTER TABLE weekly_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "weekly_plans_select" ON weekly_plans;
CREATE POLICY "weekly_plans_select" ON weekly_plans FOR SELECT
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "weekly_plans_insert" ON weekly_plans;
CREATE POLICY "weekly_plans_insert" ON weekly_plans FOR INSERT
  WITH CHECK (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "weekly_plans_update" ON weekly_plans;
CREATE POLICY "weekly_plans_update" ON weekly_plans FOR UPDATE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

DROP POLICY IF EXISTS "weekly_plans_delete" ON weekly_plans;
CREATE POLICY "weekly_plans_delete" ON weekly_plans FOR DELETE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

-- meal_slots ----------------------------------------------------------------
CREATE TABLE meal_slots (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  weekly_plan_id  UUID NOT NULL REFERENCES weekly_plans(id) ON DELETE CASCADE,
  day             SMALLINT NOT NULL CHECK (day BETWEEN 0 AND 5), -- 0=Mon .. 5=Sat
  meal_type       TEXT NOT NULL CHECK (meal_type IN ('lunch', 'dinner')),
  UNIQUE (weekly_plan_id, day, meal_type)
);

CREATE INDEX idx_meal_slots_plan ON meal_slots(weekly_plan_id);

ALTER TABLE meal_slots ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "meal_slots_select" ON meal_slots;
CREATE POLICY "meal_slots_select" ON meal_slots FOR SELECT
  USING (weekly_plan_id IN (
    SELECT id FROM weekly_plans WHERE household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid())));

DROP POLICY IF EXISTS "meal_slots_insert" ON meal_slots;
CREATE POLICY "meal_slots_insert" ON meal_slots FOR INSERT
  WITH CHECK (weekly_plan_id IN (
    SELECT id FROM weekly_plans WHERE household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid())));

DROP POLICY IF EXISTS "meal_slots_update" ON meal_slots;
CREATE POLICY "meal_slots_update" ON meal_slots FOR UPDATE
  USING (weekly_plan_id IN (
    SELECT id FROM weekly_plans WHERE household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid())));

DROP POLICY IF EXISTS "meal_slots_delete" ON meal_slots;
CREATE POLICY "meal_slots_delete" ON meal_slots FOR DELETE
  USING (weekly_plan_id IN (
    SELECT id FROM weekly_plans WHERE household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid())));

-- meal_components ---------------------------------------------------------
CREATE TABLE meal_components (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_slot_id  UUID NOT NULL REFERENCES meal_slots(id) ON DELETE CASCADE,
  dish_id       UUID NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  quantity_text TEXT,                              -- free text, optional, never parsed
  position      SMALLINT NOT NULL DEFAULT 1 CHECK (position >= 1),
  UNIQUE (meal_slot_id, position)
);

CREATE INDEX idx_meal_components_slot ON meal_components(meal_slot_id);
CREATE INDEX idx_meal_components_dish ON meal_components(dish_id);

ALTER TABLE meal_components ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "meal_components_select" ON meal_components;
CREATE POLICY "meal_components_select" ON meal_components FOR SELECT
  USING (meal_slot_id IN (
    SELECT ms.id FROM meal_slots ms
    JOIN weekly_plans wp ON wp.id = ms.weekly_plan_id
    WHERE wp.household_id IN (SELECT household_id FROM users WHERE id = auth.uid())));

DROP POLICY IF EXISTS "meal_components_insert" ON meal_components;
CREATE POLICY "meal_components_insert" ON meal_components FOR INSERT
  WITH CHECK (meal_slot_id IN (
    SELECT ms.id FROM meal_slots ms
    JOIN weekly_plans wp ON wp.id = ms.weekly_plan_id
    WHERE wp.household_id IN (SELECT household_id FROM users WHERE id = auth.uid())));

DROP POLICY IF EXISTS "meal_components_update" ON meal_components;
CREATE POLICY "meal_components_update" ON meal_components FOR UPDATE
  USING (meal_slot_id IN (
    SELECT ms.id FROM meal_slots ms
    JOIN weekly_plans wp ON wp.id = ms.weekly_plan_id
    WHERE wp.household_id IN (SELECT household_id FROM users WHERE id = auth.uid())));

DROP POLICY IF EXISTS "meal_components_delete" ON meal_components;
CREATE POLICY "meal_components_delete" ON meal_components FOR DELETE
  USING (meal_slot_id IN (
    SELECT ms.id FROM meal_slots ms
    JOIN weekly_plans wp ON wp.id = ms.weekly_plan_id
    WHERE wp.household_id IN (SELECT household_id FROM users WHERE id = auth.uid())));

-- DOWN (manual rollback only — kept as a comment, not runnable SQL):
--   DROP TABLE IF EXISTS meal_components CASCADE;
--   DROP TABLE IF EXISTS meal_slots CASCADE;
--   DROP TABLE IF EXISTS weekly_plans CASCADE;
