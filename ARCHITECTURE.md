# ARCHITECTURE.md — Khaana System Design

## Overview

Khaana is a Progressive Web App for weekly meal planning with macro tracking, designed for Indian households with employed cooks.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16.1.4 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + shadcn/ui (New York style, Zinc palette) |
| State | React Query (server) + Zustand (UI) |
| Backend | Supabase (Auth, DB, Storage) |
| Rich Text | Tiptap |
| PWA | Serwist |
| Build | webpack |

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
│ fats_per_100g   │                                       │ last_made_at    │
│ fibre_per_100g  │       ┌───────────────────────┐       │ times_made      │
│ is_preseeded    │       │      recipe_tags      │       │ created_at      │
│ created_at      │       ├───────────────────────┤       └─────────────────┘
└─────────────────┘       │ recipe_id (FK)        │                │
                          │ tag_id (FK)           │>───────────────┘
                          └───────────────────────┘
                                      │
                                      ▼
                          ┌───────────────────────┐
                          │         tags          │
                          ├───────────────────────┤
                          │ id (PK)               │
                          │ name                  │
                          │ emoji                 │
                          │ sort_order            │
                          └───────────────────────┘

┌─────────────────┐       ┌─────────────────────┐
│   households    │       │    weekly_plans     │
├─────────────────┤       ├─────────────────────┤
│ id (PK)         │──────<│ household_id (FK)   │
│ name            │       │ week_start          │
│ created_at      │       │ created_at          │
└─────────────────┘       └─────────────────────┘
        │                            │
        │                            ▼
        │                 ┌─────────────────────┐
        │                 │     meal_slots      │
        │                 ├─────────────────────┤
        │                 │ weekly_plan_id (FK) │
        │                 │ day                 │
        │                 │ meal_type           │
        │                 └─────────────────────┘
        │                            │
        │                            ▼
        │                 ┌─────────────────────┐
        │                 │     meal_dishes     │
        │                 ├─────────────────────┤
        │                 │ meal_slot_id (FK)   │
        └─────────────────│ recipe_id (FK)      │
                          │ position            │
                          └─────────────────────┘

┌─────────────────┐       ┌─────────────────────┐
│     lists       │       │       items         │
├─────────────────┤       ├─────────────────────┤
│ id (PK)         │──────<│ list_id (FK)        │
│ household_id    │       │ text                │
│ title           │       │ is_checked          │
│ description     │       │ checked_at          │
│ created_at      │       │ position            │
└─────────────────┘       └─────────────────────┘

┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │  ← Supabase Auth
│ household_id    │
│ created_at      │
└─────────────────┘
```

### Enums

No native database enums used; strings used for `meal_type` ('lunch', 'dinner').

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
  protein_per_100g NUMERIC DEFAULT 0,
  carbs_per_100g NUMERIC DEFAULT 0,
  fats_per_100g NUMERIC DEFAULT 0,
  fibre_per_100g NUMERIC DEFAULT 0,
  is_preseeded BOOLEAN DEFAULT false,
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
  last_made_at TIMESTAMPTZ,
  times_made INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- tags
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  emoji TEXT,
  sort_order INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- recipe_tags (junction)
CREATE TABLE recipe_tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- recipe_ingredients (junction)
CREATE TABLE recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id UUID NOT NULL REFERENCES ingredients(id),
  quantity_grams NUMERIC NOT NULL,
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

-- items (grocery list items)
CREATE TABLE items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  is_checked BOOLEAN DEFAULT false,
  checked_at TIMESTAMPTZ,
  position INTEGER NOT NULL DEFAULT 0,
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
│  │   /menu     │    │  /recipes   │    │   /lists    │         │
│  │  (default)  │    │             │    │             │         │
│  └──────┬──────┘    └──────┬──────┘    └──────┬──────┘         │
│         │                  │                  │                 │
│  Weekly Calendar     Recipe Gallery     List of Lists          │
│  - Day rows          - Grid view        - Grocery              │
│  - Lunch/Dinner      - Search/filter    - Custom lists         │
│  - Daily macros      - Frequency badge                         │
│         │                  │                  │                 │
│         ▼                  ▼                  ▼                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐         │
│  │Recipe Picker│    │/recipes/[id]│    │/lists/[id]  │         │
│  │  (modal)    │    │             │    │             │         │
│  └─────────────┘    └─────────────┘    └─────────────┘         │
│                     Recipe Detail       List Detail            │
│                     - Photo             - Checklist            │
│                     - Ingredients       - Add/remove items     │
│                     - Macros                                   │
│                            │                                   │
│                            ▼                                   │
│                     ┌─────────────┐                            │
│                     │/recipes/new │                            │
│                     │/recipes/edit│                            │
│                     └─────────────┘                            │
│                     Add/Edit Recipe                            │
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

Bottom Navigation: [ Menu ] [ Recipes ] [ Lists ] [ Settings ]
```

---

## User Flows

### Flow 1: Weekly Menu Planning (Primary)
```
1. Open app → lands on /menu (current week)
2. See Mon-Sun with Lunch/Dinner slots
3. Tap empty slot → Recipe Picker modal opens
4. Search or browse recipes → select one
5. Slot fills, daily macros update
6. Repeat for all 14 slots
7. View weekly macro summary at top
```

### Flow 2: Adding a New Recipe
```
1. Navigate to /recipes
2. Tap "Add Recipe" button
3. Enter name, upload photo (compressed client-side)
4. Add ingredients:
   a. Search ingredient database
   b. If not found, add custom ingredient with macros
   c. Enter quantity in grams
5. Add description/instructions (rich text)
6. Save → redirects to recipe detail
```

### Flow 3: Grocery List from Menu
```
1. On /menu, tap "Generate Grocery List"
2. System aggregates all ingredients from week's recipes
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
| Menu history | Query by date | Can reference past weeks |

---

## PWA Configuration

- Manifest: public/manifest.json
- Service Worker: src/app/sw.ts (Serwist)
- Icons: public/icons/ (192x192, 512x512)
- Offline page: src/app/offline/page.tsx

Caching Strategy:
- API (Supabase): NetworkFirst, 24h cache
- Images: CacheFirst, 30 days
- Fonts: CacheFirst, 1 year

Build command: `pnpm build` (uses --webpack flag)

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

1. **Menu page**: Server action to fetch week's recipes + ingredients
2. **Recipe list**: Infinite scroll, 20 items per load
3. **Images**: Next.js Image optimization
4. **Ingredient search**: Client-side filter on pre-loaded list
