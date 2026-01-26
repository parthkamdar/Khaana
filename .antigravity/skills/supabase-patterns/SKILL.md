# Supabase Patterns Skill

## Description
Use this skill when working with Supabase: database migrations, RLS policies, queries, type generation, or authentication.

---

## Migration File Template

**Location:** `src/lib/supabase/migrations/`
**Naming:** `YYYYMMDD_HHMMSS_description.sql`

```sql
-- Migration: [description]
-- Created: [date]

-- UP
[your schema changes here]

-- DOWN
[rollback statements here]
```

### Example Migration

```sql
-- Migration: add_dishes_table
-- Created: 2025-01-26

-- UP
CREATE TABLE dishes (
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

ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view household dishes"
  ON dishes FOR SELECT
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can insert household dishes"
  ON dishes FOR INSERT
  WITH CHECK (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can update household dishes"
  ON dishes FOR UPDATE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Users can delete household dishes"
  ON dishes FOR DELETE
  USING (household_id IN (SELECT household_id FROM users WHERE id = auth.uid()));

CREATE INDEX idx_dishes_household ON dishes(household_id);

-- DOWN
DROP TABLE dishes;
```

---

## RLS Policy Pattern

**CRITICAL:** Every table MUST have RLS enabled and policies defined.

### Standard Household-Scoped Policy Set

```sql
-- Enable RLS (required)
ALTER TABLE [table_name] ENABLE ROW LEVEL SECURITY;

-- SELECT policy
CREATE POLICY "[table]_select_policy"
  ON [table_name] FOR SELECT
  USING (
    household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  );

-- INSERT policy
CREATE POLICY "[table]_insert_policy"
  ON [table_name] FOR INSERT
  WITH CHECK (
    household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  );

-- UPDATE policy
CREATE POLICY "[table]_update_policy"
  ON [table_name] FOR UPDATE
  USING (
    household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  );

-- DELETE policy
CREATE POLICY "[table]_delete_policy"
  ON [table_name] FOR DELETE
  USING (
    household_id IN (
      SELECT household_id FROM users WHERE id = auth.uid()
    )
  );
```

### For Junction Tables (no household_id)

```sql
-- Example: dish_ingredients
CREATE POLICY "dish_ingredients_select"
  ON dish_ingredients FOR SELECT
  USING (
    dish_id IN (
      SELECT id FROM dishes WHERE household_id IN (
        SELECT household_id FROM users WHERE id = auth.uid()
      )
    )
  );
```

---

## Type Generation

After ANY schema change, regenerate types:

```bash
pnpm supabase gen types typescript --local > src/lib/supabase/types.ts
```

### Using Generated Types

```typescript
// src/lib/supabase/types.ts is auto-generated
import { Database } from './types'

// Table row type
type Dish = Database['public']['Tables']['dishes']['Row']

// Insert type (excludes auto-generated fields)
type DishInsert = Database['public']['Tables']['dishes']['Insert']

// Update type (all fields optional)
type DishUpdate = Database['public']['Tables']['dishes']['Update']
```

---

## Supabase Client Setup

```typescript
// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
import { Database } from './types'

export const supabase = createBrowserClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
```

---

## Query Patterns

### Basic Select
```typescript
const { data, error } = await supabase
  .from('dishes')
  .select('*')
  .order('created_at', { ascending: false })

if (error) throw error
return data
```

### Select with Relations
```typescript
const { data, error } = await supabase
  .from('dishes')
  .select(`
    *,
    dish_ingredients (
      quantity_grams,
      ingredient:ingredients (*)
    )
  `)
  .eq('id', dishId)
  .single()
```

### Insert with Return
```typescript
const { data, error } = await supabase
  .from('dishes')
  .insert({
    household_id: householdId,
    name: 'Dal Tadka',
  })
  .select()
  .single()
```

### Upsert (Insert or Update)
```typescript
const { data, error } = await supabase
  .from('menu_items')
  .upsert({
    household_id: householdId,
    menu_date: '2025-01-27',
    meal_type: 'lunch',
    dish_id: dishId,
  }, {
    onConflict: 'household_id,menu_date,meal_type'
  })
```

---

## Error Handling Pattern

```typescript
import { PostgrestError } from '@supabase/supabase-js'

async function fetchDishes(): Promise<Dish[]> {
  const { data, error } = await supabase
    .from('dishes')
    .select('*')

  if (error) {
    console.error('Supabase error:', error.message)
    throw new Error(`Failed to fetch dishes: ${error.message}`)
  }

  return data ?? []
}
```

---

## Storage (Images)

### Upload Pattern
```typescript
import imageCompression from 'browser-image-compression'

async function uploadDishImage(file: File, dishId: string): Promise<string> {
  // Compress first (stay within free tier)
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1024,
  })

  const path = `dishes/${dishId}/${Date.now()}.jpg`
  
  const { error } = await supabase.storage
    .from('dish-images')
    .upload(path, compressed)

  if (error) throw error

  const { data } = supabase.storage
    .from('dish-images')
    .getPublicUrl(path)

  return data.publicUrl
}
```

---

## Auth Patterns

### Get Current User's Household
```typescript
async function getHouseholdId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data, error } = await supabase
    .from('users')
    .select('household_id')
    .eq('id', user.id)
    .single()

  if (error || !data.household_id) {
    throw new Error('User not in a household')
  }

  return data.household_id
}
```

---

## Common Mistakes to Avoid

1. **Forgetting RLS** — NEVER create a table without enabling RLS
2. **Missing indexes** — Add indexes for foreign keys and frequent filters
3. **Not handling null** — Supabase returns `null` for empty results, not undefined
4. **Skipping type generation** — Always regenerate after schema changes
5. **Direct storage URLs** — Use `getPublicUrl()`, don't construct URLs manually
