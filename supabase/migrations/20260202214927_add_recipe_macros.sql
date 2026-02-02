-- Add macro columns to recipes table
ALTER TABLE recipes
ADD COLUMN protein_total NUMERIC(8, 2) DEFAULT 0,
    ADD COLUMN carbs_total NUMERIC(8, 2) DEFAULT 0,
    ADD COLUMN fats_total NUMERIC(8, 2) DEFAULT 0,
    ADD COLUMN fibre_total NUMERIC(8, 2) DEFAULT 0,
    ADD COLUMN calories INTEGER DEFAULT 0;
-- Function to calculate and update recipe macros
CREATE OR REPLACE FUNCTION calculate_recipe_macros(recipe_id_param UUID) RETURNS VOID AS $$
DECLARE total_protein NUMERIC(8, 2);
total_carbs NUMERIC(8, 2);
total_fats NUMERIC(8, 2);
total_fibre NUMERIC(8, 2);
total_calories INTEGER;
BEGIN -- Sum up macros from all ingredients in this recipe
SELECT COALESCE(
        SUM((i.protein_per_100g * ri.quantity_grams) / 100),
        0
    ),
    COALESCE(
        SUM((i.carbs_per_100g * ri.quantity_grams) / 100),
        0
    ),
    COALESCE(
        SUM((i.fats_per_100g * ri.quantity_grams) / 100),
        0
    ),
    COALESCE(
        SUM((i.fibre_per_100g * ri.quantity_grams) / 100),
        0
    ) INTO total_protein,
    total_carbs,
    total_fats,
    total_fibre
FROM recipe_ingredients ri
    JOIN ingredients i ON ri.ingredient_id = i.id
WHERE ri.recipe_id = recipe_id_param;
-- Calculate calories: (P × 4) + (C × 4) + (F × 9)
total_calories := ROUND(
    (total_protein * 4) + (total_carbs * 4) + (total_fats * 9)
);
-- Update recipes table
UPDATE recipes
SET protein_total = total_protein,
    carbs_total = total_carbs,
    fats_total = total_fats,
    fibre_total = total_fibre,
    calories = total_calories
WHERE id = recipe_id_param;
END;
$$ LANGUAGE plpgsql;
-- Trigger function to recalculate macros on ingredient changes
CREATE OR REPLACE FUNCTION trigger_recalculate_recipe_macros() RETURNS TRIGGER AS $$ BEGIN -- For INSERT/UPDATE, use NEW.recipe_id
    IF (
        TG_OP = 'INSERT'
        OR TG_OP = 'UPDATE'
    ) THEN PERFORM calculate_recipe_macros(NEW.recipe_id);
RETURN NEW;
-- For DELETE, use OLD.recipe_id
ELSIF (TG_OP = 'DELETE') THEN PERFORM calculate_recipe_macros(OLD.recipe_id);
RETURN OLD;
END IF;
RETURN NULL;
END;
$$ LANGUAGE plpgsql;
-- Create trigger on recipe_ingredients table
DROP TRIGGER IF EXISTS recalculate_recipe_macros ON recipe_ingredients;
CREATE TRIGGER recalculate_recipe_macros
AFTER
INSERT
    OR
UPDATE
    OR DELETE ON recipe_ingredients FOR EACH ROW EXECUTE FUNCTION trigger_recalculate_recipe_macros();
-- Backfill: Calculate macros for all existing recipes
DO $$
DECLARE recipe_record RECORD;
BEGIN FOR recipe_record IN
SELECT id
FROM recipes LOOP PERFORM calculate_recipe_macros(recipe_record.id);
END LOOP;
END $$;