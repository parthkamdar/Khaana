# Schema — Khaana Database

> **Source of truth for the Khaana database.** Supabase Postgres. All tables have RLS enabled. Regenerate types after any schema change: `supabase gen types typescript --project-id [ID] > src/lib/supabase/types.ts`.

---

## ERD overview

```
households
├── users (1:many, via auth)
├── invites (1:many)
├── ingredients (1:many, preseeded + custom)
├── recipes (1:many)
│   ├── recipe_ingredients → ingredients (many:many)
│   └── recipe_tags → tags (many:many)
├── weekly_plans (1:many)
│   └── meal_slots (1:many)
│       └── meal_dishes → recipes (many:many)
└── lists (1:many)
    └── items (1:many)

tags  (global, not per-household)
```

---

## Naming gotchas — read every time

These have caused real bugs. Memorize them.

| Wrong | Correct |
|---|---|
| `fat_per_100g` | `fats_per_100g` |
| `fiber_per_100g` | `fibre_per_100g` |
| `is_preset` | `is_preseeded` |
| Table `dishes` | Table `recipes` |
| `position` starting at 0 | `position >= 1` (CHECK on `meal_dishes`, `items`) |
| Day index includes Sunday | 0=Mon … 5=Sat. **No Sunday.** |

---

## Tables

### `households`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `name` | text | e.g., "Parth & Partner" |
| `created_at` | timestamptz | |

---

### `users`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | References `auth.users(id)` |
| `household_id` | uuid FK | Nullable until setup complete |
| `name` | text | Display name (added during auth migration) |
| `created_at` | timestamptz | |

---

### `invites`
Member invitation tokens. Created during signup or via invite flow.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK | |
| `email` | text | Invitee email |
| `token` | uuid UNIQUE | Used in invite URL `/invite/[token]` |
| `invited_by` | uuid FK | References `users(id)` |
| `expires_at` | timestamptz | 7 days from creation |
| `used_at` | timestamptz | NULL until accepted |
| `created_at` | timestamptz | |

**Indexes:**
- `idx_invites_token` on `token`
- `idx_invites_email` on `email` WHERE `used_at IS NULL`

**RLS:**
- `invites_select` — household members can view their household's invites
- `invites_insert` — authenticated users can create for their household
- `invites_update` — can mark as used
- `invites_public_token` — public SELECT WHERE `used_at IS NULL AND expires_at > NOW()` (needed to validate invite links pre-auth)

---

### `ingredients`
83 preseeded Indian cooking ingredients (USDA/IFCT data) + custom per-household.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK | NULL for preseeded items |
| `name` | text | e.g., "Toor Dal" |
| `protein_per_100g` | numeric(6,2) | |
| `carbs_per_100g` | numeric(6,2) | |
| `fats_per_100g` | numeric(6,2) | ⚠ "fats" not "fat" |
| `fibre_per_100g` | numeric(6,2) | ⚠ "fibre" not "fiber" |
| `is_preseeded` | boolean | ⚠ "preseeded" not "preset" |
| `created_at` | timestamptz | |

---

### `recipes`
Stored as "recipes" in DB, displayed as "Dishes" in UI.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK | |
| `name` | text | |
| `description` | text | HTML from Tiptap rich text editor |
| `image_url` | text | Supabase Storage path |
| `last_made_at` | date | |
| `times_made` | integer | Default 0 |
| `protein_total` | numeric(8,2) | Pre-calculated, auto-updated by trigger |
| `carbs_total` | numeric(8,2) | Pre-calculated |
| `fats_total` | numeric(8,2) | Pre-calculated |
| `fibre_total` | numeric(8,2) | Pre-calculated |
| `calories` | integer | Pre-calculated: `(P×4)+(C×4)+(F×9)` |
| `created_at` | timestamptz | |

**Critical:** Macros are pre-calculated in the DB. Do NOT recompute client-side. Performance-critical — reduced recipe-list payload from ~10MB to ~50KB.

---

### `recipe_ingredients`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `recipe_id` | uuid FK | ON DELETE CASCADE |
| `ingredient_id` | uuid FK | |
| `quantity_grams` | numeric(8,2) | |

**Trigger:** Updates parent recipe's macro totals on INSERT/UPDATE/DELETE via `calculate_recipe_macros()`.

---

### `tags`
Global, not per-household.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `name` | text UNIQUE | |
| `emoji` | text | Optional, e.g., "💖" |
| `sort_order` | integer | Display ordering |
| `created_at` | timestamptz | |

**Seeded:** Lunch, Dinner, Snack, High protein, Low carbs, High fibre, Salad, Junk, Most loved (💖)

The "Most loved" tag is the implementation of the heart/favourite feature on dish cards. Toggling the heart adds/removes a `recipe_tags` row for this tag.

---

### `recipe_tags`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `recipe_id` | uuid FK | ON DELETE CASCADE |
| `tag_id` | uuid FK | ON DELETE CASCADE |
| `created_at` | timestamptz | |
| UNIQUE | | `(recipe_id, tag_id)` |

---

### `weekly_plans`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK | |
| `week_start` | date | Monday of the week |
| `created_at` | timestamptz | |
| UNIQUE | | `(household_id, week_start)` |

**Behavior:** Plans are created on-demand when user adds a dish — not auto-created on `/menu` visit. See `useCreateWeeklyPlan` mutation.

---

### `meal_slots`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `weekly_plan_id` | uuid FK | ON DELETE CASCADE |
| `day` | smallint | 0=Mon, 1=Tue … 5=Sat. **No Sunday.** |
| `meal_type` | text | `'lunch'` or `'dinner'` |
| UNIQUE | | `(weekly_plan_id, day, meal_type)` |

---

### `meal_dishes`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `meal_slot_id` | uuid FK | ON DELETE CASCADE |
| `recipe_id` | uuid FK | ON DELETE CASCADE |
| `position` | smallint | ⚠ CHECK >= 1 |
| UNIQUE | | `(meal_slot_id, recipe_id)` |

---

### `lists`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `household_id` | uuid FK | |
| `title` | text | |
| `description` | text | Optional |
| `created_at` | timestamptz | |

---

### `items`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `list_id` | uuid FK | |
| `text` | text | |
| `is_checked` | boolean | Default false |
| `checked_at` | timestamptz | For 24h auto-delete logic |
| `position` | smallint | ⚠ CHECK >= 1 |

**Behavior:** Checked items >24h old are deleted client-side on page load.

---

## Database functions

### `check_email_exists(user_email TEXT) RETURNS BOOLEAN`
Used in signup Step 1 and forgot-password to enforce one email = one household.

```sql
CREATE OR REPLACE FUNCTION check_email_exists(user_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM auth.users au
    JOIN users u ON au.id = u.id
    WHERE au.email = user_email
      AND u.household_id IS NOT NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

`SECURITY DEFINER` bypasses RLS — required to read `auth.users`.

---

### `calculate_recipe_macros(recipe_id UUID) RETURNS VOID`
Recomputes and writes a recipe's `protein_total`, `carbs_total`, `fats_total`, `fibre_total`, `calories` from its `recipe_ingredients`. Triggered on INSERT/UPDATE/DELETE on `recipe_ingredients`.

Macro formula:
```
calories = round(protein × 4 + carbs × 4 + fats × 9)
```

---

## RLS patterns

Every table has RLS enabled. Three patterns are used.

### 1. Direct household access
```sql
CREATE POLICY "table_select" ON table FOR SELECT
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));
```
Used on: `ingredients`, `recipes`, `weekly_plans`, `lists`, `invites`.

### 2. Nested access (via parent)
```sql
CREATE POLICY "items_select" ON items FOR SELECT
  USING (list_id IN (
    SELECT id FROM lists WHERE household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  ));
```
Used on: `items`, `recipe_ingredients`, `recipe_tags`, `meal_slots`, `meal_dishes`.

### 3. Public read by token (pre-auth)
```sql
CREATE POLICY "invites_public_token" ON invites FOR SELECT
  USING (used_at IS NULL AND expires_at > NOW());
```
Used on: `invites` only — needed so unauthenticated users can validate invite links.

### Migration rule
Postgres does NOT support `CREATE POLICY IF NOT EXISTS`. Always:
```sql
DROP POLICY IF EXISTS "policy_name" ON table;
CREATE POLICY "policy_name" ON table ...;
```

---

## Storage

**Bucket:** `recipe-images` (public)
**Policy:** Authenticated users can INSERT
**Constraint:** Client-side compression to <0.5MB before upload (1GB total free-tier storage)

---

## Free tier constraints

- **Database:** 500MB
- **Storage:** 1GB (drives image compression requirement)
- **Auth users:** 50K (not a concern at current scale)

---

## Multi-tenancy note

Schema is future-proofed for multi-household via `household_id`. Currently used for one household with 2 users; design accommodates expansion without migration.
