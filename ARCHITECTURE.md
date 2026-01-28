# ARCHITECTURE.md — Khaana System Design

## Overview

Khaana is a Progressive Web App for weekly meal planning with macro tracking, designed for Indian households with employed cooks.

---

## Data Models

### Entity Relationship Diagram

```
┌─────────────────┐       ┌───────────────────────┐       ┌─────────────────┐
│   ingredients   │       │   recipe_ingredients  │       │     recipes     │
├─────────────────┤       ├───────────────────────┤       ├─────────────────┤
│ id (PK)         │──────<│ ingredient_id (FK)    │>──────│ id (PK)         │
│ household_id    │       │ recipe_id (FK)        │       │ household_id    │
│ name            │       │ quantity_grams        │       │ name            │
│ protein_per_100g│       │ created_at            │       │ image_url       │
│ carbs_per_100g  │       └───────────────────────┘       │ description     │
│ fat_per_100g    │                                       │ instructions    │
│ fiber_per_100g  │                                       │ prep_time_mins  │
│ is_preset       │                                       │ last_made_at    │
│ created_at      │                                       │ times_made      │
└─────────────────┘                                       │ created_at      │
                                                          └─────────────────┘
                                                               │
                                                               │
┌─────────────────┐       ┌─────────────────────┐              │
│   households    │       │    menu_items       │              │
├─────────────────┤       ├─────────────────────┤              │
│ id (PK)         │──────<│ household_id (FK)   │              │
│ name            │       │ recipe_id (FK)      │>─────────────┘
│ created_at      │       │ menu_date           │
└─────────────────┘       │ meal_type (enum)    │  ┌─────────────────┐
        │                 │ created_at          │  │     lists       │
        │                 └─────────────────────┘  ├─────────────────┤
        │                                          │ id (PK)         │
        │                 ┌─────────────────────┐  │ household_id    │
        │                 │    list_items       │  │ title           │
        │                 ├─────────────────────┤  │ description     │
        └────────────────<│ list_id (FK)        │>─│ created_at      │
                          │ text                │  └─────────────────┘
                          │ is_checked          │
                          │ sort_order          │
                          │ created_at          │
                          └─────────────────────┘

┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │  ← Supabase Auth
│ household_id    │
│ email           │
│ created_at      │
└─────────────────┘
```

### Enums

```sql
CREATE TYPE meal_type AS ENUM ('lunch', 'dinner');
```

---

## Database Schema (SQL)

```sql
-- households
CREATE TABLE households (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- users (extends Supabase auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  household_id UUID REFERENCES households(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ingredients
CREATE TABLE ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID REFERENCES households(id),
  name TEXT NOT NULL,
  protein_per_100g NUMERIC(6,2) DEFAULT 0,
  carbs_per_100g NUMERIC(6,2) DEFAULT 0,
  fats_per_100g NUMERIC(6,2) DEFAULT 0,
  fibre_per_100g NUMERIC(6,2) DEFAULT 0,
  is_preseeded BOOLEAN DEFAULT false,  -- true for seeded data
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(household_id, name)
);

-- recipes
CREATE TABLE recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id),
  name TEXT NOT NULL,
  image_url TEXT,
  description TEXT,
  instructions TEXT,
  prep_time_mins INTEGER,
  last_made_at DATE,
  times_made INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- recipe_ingredients (junction)
CREATE TABLE recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id UUID NOT NULL REFERENCES ingredients(id),
  quantity_grams NUMERIC(8,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(recipe_id, ingredient_id)
);

-- weekly_plans: One per household per week
CREATE TABLE weekly_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id),
  week_start DATE NOT NULL,  -- Monday of the week
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(household_id, week_start)
);

-- meal_slots: Day + meal type within a weekly plan
CREATE TABLE meal_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  weekly_plan_id UUID NOT NULL REFERENCES weekly_plans(id) ON DELETE CASCADE,
  day SMALLINT NOT NULL,  -- 0=Monday, 5=Saturday (no Sunday)
  meal_type TEXT NOT NULL,  -- 'lunch' or 'dinner'
  UNIQUE(weekly_plan_id, day, meal_type)
);

-- meal_dishes: Multiple recipes per slot with ordering
CREATE TABLE meal_dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meal_slot_id UUID NOT NULL REFERENCES meal_slots(id) ON DELETE CASCADE,
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  position SMALLINT NOT NULL DEFAULT 0,
  UNIQUE(meal_slot_id, recipe_id)
);

-- lists
CREATE TABLE lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id),
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- list_items
CREATE TABLE list_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  is_checked BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## Computed Values (Client-Side)

### Recipe Macros
```typescript
function calculateRecipeMacros(recipe: RecipeWithIngredients): Macros {
  return recipe.ingredients.reduce((acc, item) => ({
    protein: acc.protein + (item.ingredient.protein_per_100g * item.quantity_grams / 100),
    carbs: acc.carbs + (item.ingredient.carbs_per_100g * item.quantity_grams / 100),
    fat: acc.fat + (item.ingredient.fats_per_100g * item.quantity_grams / 100),
    fiber: acc.fiber + (item.ingredient.fibre_per_100g * item.quantity_grams / 100),
  }), { protein: 0, carbs: 0, fat: 0, fiber: 0 })
}
```

### Daily Macros
Sum of lunch + dinner recipe macros for a given date.

### Weekly Macros
Sum of all 14 meals (7 days × 2 meals).

---

## Screen Map

```
┌─────────────────────────────────────────────────────────────────┐
│                        APP STRUCTURE                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │   /menu     │    │  /dishes    │    │   /lists    │         │
│  │  (default)  │    │             │    │             │         │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘         │
│         │                  │                  │                 │
│  Weekly Calendar     Dish Gallery       List of Lists          │
│  - Day rows          - Grid view        - Grocery              │
│  - Lunch/Dinner      - Search/filter    - Custom lists         │
│  - Daily macros      - Frequency badge                         │
│         │                  │                  │                 │
│         ▼                  ▼                  ▼                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │ Dish Picker │    │/dishes/[id] │    │/lists/[id]  │         │
│  │  (modal)    │    │             │    │             │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│                     Dish Detail         List Detail            │
│                     - Photo             - Checklist            │
│                     - Ingredients       - Add/remove items     │
│                     - Instructions                             │
│                     - Macros                                   │
│                            │                                   │
│                            ▼                                   │
│                     ┌─────────────┐                            │
│                     │/dishes/new  │                            │
│                     │/dishes/edit │                            │
│                     └─────────────┘                            │
│                     Add/Edit Dish                              │
│                     - Photo upload                             │
│                     - Ingredient picker                        │
│                     - Rich text editor                         │
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐                            │
│  │/ingredients │    │  /settings  │                            │
│  └─────────────┘    └─────────────┘                            │
│  Ingredient List    App Settings                               │
│  - Search           - Household name                           │
│  - Add custom       - Invite partner                           │
│  - View macros      - Export data                              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

Bottom Navigation: [ Menu ] [ Dishes ] [ Lists ] [ Settings ]
```

---

## User Flows

### Flow 1: Weekly Menu Planning (Primary)
```
1. Open app → lands on /menu (current week)
2. See Mon-Sun with Lunch/Dinner slots
3. Tap empty slot → Dish Picker modal opens
4. Search or browse dishes → select one
5. Slot fills, daily macros update
6. Repeat for all 14 slots
7. View weekly macro summary at top
```

### Flow 2: Adding a New Dish
```
1. Navigate to /dishes
2. Tap "Add Dish" button
3. Enter name, upload photo (compressed client-side)
4. Add ingredients:
   a. Search ingredient database
   b. If not found, add custom ingredient with macros
   c. Enter quantity in grams
5. Add description/instructions (rich text)
6. Save → redirects to dish detail
```

### Flow 3: Grocery List from Menu
```
1. On /menu, tap "Generate Grocery List"
2. System aggregates all ingredients from week's dishes
3. Creates new list with ingredient names + total quantities
4. User can check off items while shopping
```

---

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Auth | Supabase Auth (magic link) | No passwords to manage, free tier |
| Multi-user | Household model | Couple shares data via household_id |
| Image storage | Supabase Storage | Free 1GB, integrated with auth |
| Image compression | Client-side (browser-image-compression) | Reduce storage, stay in free tier |
| Ingredient data | Pre-seeded + user additions | No AI API costs |
| Offline support | PWA + React Query persistence | Works without connection |
| Menu history | Keep old menu_items, query by date | Can reference past weeks |

---

## RLS Policy Pattern

All tables follow this pattern:

```sql
-- Enable RLS
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

-- Users can only see their household's data
CREATE POLICY "Users can view household recipes"
  ON recipes FOR SELECT
  USING (
    household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  );

-- Users can only insert into their household
CREATE POLICY "Users can insert household recipes"
  ON recipes FOR INSERT
  WITH CHECK (
    household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  );

-- Similar for UPDATE and DELETE
```

---

## API Routes (if needed)

For MVP, direct Supabase client calls are sufficient. Server routes only needed later for:
- Webhook handlers
- Complex aggregations
- Third-party integrations

---

## Performance Considerations

1. **Menu page**: Single query with joins for week's recipes + ingredients
2. **Recipe list**: Paginated, 20 items per load
3. **Images**: Lazy load, blur placeholder via next/image
4. **Ingredient search**: Client-side filter on pre-loaded list (typically <500 items)
