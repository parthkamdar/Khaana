-- ============================================
-- KHAANA MVP - Database Migration
-- ============================================
-- Run this in Supabase SQL Editor
-- ============================================

-- ==================== UP ====================

-- 1. households
CREATE TABLE households (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ingredients
CREATE TABLE ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    protein_per_100g NUMERIC(6,2) DEFAULT 0,
    carbs_per_100g NUMERIC(6,2) DEFAULT 0,
    fats_per_100g NUMERIC(6,2) DEFAULT 0,
    fibre_per_100g NUMERIC(6,2) DEFAULT 0,
    is_preseeded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ingredients_household ON ingredients(household_id);
CREATE INDEX idx_ingredients_name ON ingredients(household_id, name);

-- 3. recipes
CREATE TABLE recipes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    last_made_at DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_recipes_household ON recipes(household_id);
CREATE INDEX idx_recipes_last_made ON recipes(household_id, last_made_at);

-- 4. recipe_ingredients (junction)
CREATE TABLE recipe_ingredients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
    quantity_grams NUMERIC(8,2) NOT NULL,
    UNIQUE(recipe_id, ingredient_id)
);

CREATE INDEX idx_recipe_ingredients_recipe ON recipe_ingredients(recipe_id);

-- 5. weekly_plans
-- Helper function to get Monday of current week
CREATE OR REPLACE FUNCTION get_current_week_monday()
RETURNS DATE AS $$
BEGIN
    RETURN DATE_TRUNC('week', CURRENT_DATE)::DATE;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE weekly_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    week_start DATE NOT NULL DEFAULT get_current_week_monday(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(household_id, week_start)
);

CREATE INDEX idx_weekly_plans_household ON weekly_plans(household_id);
CREATE INDEX idx_weekly_plans_week ON weekly_plans(household_id, week_start DESC);

-- 6. meal_slots
CREATE TABLE meal_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    weekly_plan_id UUID NOT NULL REFERENCES weekly_plans(id) ON DELETE CASCADE,
    day SMALLINT NOT NULL CHECK (day >= 0 AND day <= 6),
    meal_type TEXT NOT NULL CHECK (meal_type IN ('lunch', 'dinner')),
    UNIQUE(weekly_plan_id, day, meal_type)
);

CREATE INDEX idx_meal_slots_plan ON meal_slots(weekly_plan_id);

-- 7. meal_dishes (junction)
CREATE TABLE meal_dishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    meal_slot_id UUID NOT NULL REFERENCES meal_slots(id) ON DELETE CASCADE,
    recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE RESTRICT,
    position SMALLINT NOT NULL CHECK (position >= 1 AND position <= 4),
    UNIQUE(meal_slot_id, position),
    UNIQUE(meal_slot_id, recipe_id)
);

CREATE INDEX idx_meal_dishes_slot ON meal_dishes(meal_slot_id);
CREATE INDEX idx_meal_dishes_recipe ON meal_dishes(recipe_id);

-- 8. lists
CREATE TABLE lists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_lists_household ON lists(household_id);

-- 9. items
CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    is_checked BOOLEAN DEFAULT FALSE,
    position SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_items_list ON items(list_id);


-- ============================================
-- TRIGGERS: Auto-update last_made_at
-- ============================================

-- Function to update last_made_at when dish is added to meal plan
CREATE OR REPLACE FUNCTION update_recipe_last_made_on_insert()
RETURNS TRIGGER AS $$
DECLARE
    v_week_start DATE;
BEGIN
    -- Get the week_start for this meal
    SELECT wp.week_start INTO v_week_start
    FROM meal_slots ms
    JOIN weekly_plans wp ON wp.id = ms.weekly_plan_id
    WHERE ms.id = NEW.meal_slot_id;

    -- Update recipe's last_made_at if this week is more recent
    UPDATE recipes
    SET last_made_at = v_week_start
    WHERE id = NEW.recipe_id
    AND (last_made_at IS NULL OR last_made_at < v_week_start);

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to recalculate last_made_at when dish is removed
CREATE OR REPLACE FUNCTION update_recipe_last_made_on_delete()
RETURNS TRIGGER AS $$
DECLARE
    v_latest_week DATE;
BEGIN
    -- Find the most recent week this recipe is still planned
    SELECT MAX(wp.week_start) INTO v_latest_week
    FROM meal_dishes md
    JOIN meal_slots ms ON ms.id = md.meal_slot_id
    JOIN weekly_plans wp ON wp.id = ms.weekly_plan_id
    WHERE md.recipe_id = OLD.recipe_id;

    -- Update recipe's last_made_at (could be NULL if not planned anywhere)
    UPDATE recipes
    SET last_made_at = v_latest_week
    WHERE id = OLD.recipe_id;

    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER trg_meal_dishes_insert
    AFTER INSERT ON meal_dishes
    FOR EACH ROW
    EXECUTE FUNCTION update_recipe_last_made_on_insert();

CREATE TRIGGER trg_meal_dishes_delete
    AFTER DELETE ON meal_dishes
    FOR EACH ROW
    EXECUTE FUNCTION update_recipe_last_made_on_delete();


-- ============================================
-- SEED: Create your household
-- ============================================
-- Replace 'Your Household Name' with your actual name
INSERT INTO households (id, name)
VALUES ('00000000-0000-0000-0000-000000000001', 'Parth Household');


-- ==================== DOWN ====================
-- Run these in reverse order to tear down

/*
DROP TRIGGER IF EXISTS trg_meal_dishes_delete ON meal_dishes;
DROP TRIGGER IF EXISTS trg_meal_dishes_insert ON meal_dishes;
DROP FUNCTION IF EXISTS update_recipe_last_made_on_delete();
DROP FUNCTION IF EXISTS update_recipe_last_made_on_insert();
DROP FUNCTION IF EXISTS get_current_week_monday();

DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS lists;
DROP TABLE IF EXISTS meal_dishes;
DROP TABLE IF EXISTS meal_slots;
DROP TABLE IF EXISTS weekly_plans;
DROP TABLE IF EXISTS recipe_ingredients;
DROP TABLE IF EXISTS recipes;
DROP TABLE IF EXISTS ingredients;
DROP TABLE IF EXISTS households;
*/