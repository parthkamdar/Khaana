# AGENTS.md — Khaana Project Conventions

## Project Overview
Khaana is a PWA meal planner for Indian households with cooks. Users plan weekly lunch/dinner menus with macro tracking.

**Target:** Single couple, manual grocery shopping, cook receives verbal instructions.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript (strict mode) |
| Styling | Tailwind CSS + shadcn/ui components |
| State | React Query (server) + Zustand (UI) |
| Backend | Supabase (Auth, Database, Storage) |
| Hosting | Vercel |
| Package Manager | pnpm |

**Constraints:**
- FREE TIER ONLY — no paid services
- No AI APIs for ingredient lookup (use pre-seeded database)
- Client-side image compression before upload

---

## Folder Structure

```
src/
├── app/                    # Next.js app router pages
├── components/
│   └── ui/                 # shadcn/ui components only
├── features/
│   ├── ingredients/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── types.ts
│   │   └── index.ts        # public exports
│   ├── dishes/
│   ├── menu/
│   └── lists/
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── types.ts        # generated from Supabase
│   │   └── migrations/     # SQL files
│   └── utils/
├── stores/                 # Zustand stores
└── styles/
    └── globals.css
```

**Rules:**
- Each feature folder is self-contained
- Cross-feature imports go through `index.ts` exports only
- No circular dependencies between features

---

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `DishCard.tsx` |
| Hooks | camelCase, `use` prefix | `useDishes.ts` |
| Types | PascalCase, no `I` prefix | `Dish`, not `IDish` |
| DB tables | snake_case, plural | `dishes`, `menu_items` |
| DB columns | snake_case | `created_at`, `protein_grams` |
| Zustand stores | camelCase + `Store` | `menuStore.ts` |
| Files | kebab-case except components | `use-dishes.ts` |

---

## Component Patterns

### Standard Component Template
```tsx
// features/dishes/components/DishCard.tsx
import { type Dish } from '../types'

interface DishCardProps {
  dish: Dish
  onSelect?: (id: string) => void
}

export function DishCard({ dish, onSelect }: DishCardProps) {
  return (
    // JSX
  )
}
```

**Rules:**
- Named exports only (no default exports)
- Props interface defined in same file
- Destructure props in function signature
- No inline styles — use Tailwind classes

---

## React Query Patterns

```tsx
// features/dishes/hooks/use-dishes.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'

export const dishKeys = {
  all: ['dishes'] as const,
  detail: (id: string) => ['dishes', id] as const,
}

export function useDishes() {
  return useQuery({
    queryKey: dishKeys.all,
    queryFn: async () => {
      const { data, error } = await supabase.from('dishes').select('*')
      if (error) throw error
      return data
    },
  })
}
```

**Rules:**
- Query keys defined as const objects per feature
- Always handle Supabase errors
- Mutations must invalidate relevant queries

---

## Supabase Conventions

### Migration Files
Location: `src/lib/supabase/migrations/`
Naming: `YYYYMMDD_HHMMSS_description.sql`

```sql
-- UP
CREATE TABLE dishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- DOWN
DROP TABLE dishes;
```

### Row Level Security (RLS)
- ALL tables must have RLS enabled
- Default policy: users can only access their own household's data
- Use `auth.uid()` for user checks

### Type Generation
After schema changes, run:
```bash
pnpm supabase gen types typescript --local > src/lib/supabase/types.ts
```

---

## Domain Rules

### Macro Calculations
- Macros stored per 100g on ingredients
- Dish macros = Σ(ingredient.macro × quantity / 100)
- Round to 1 decimal place for display
- Store raw values (no rounding) in DB

### Data Model Relationships
```
Ingredient (1) ←→ (M) DishIngredient (M) ←→ (1) Dish
Dish (1) ←→ (M) MenuItem (M) ←→ (1) Menu
Menu = 1 week (Mon-Sun, Lunch + Dinner)
```

---

## Common Mistakes Log

Track recurring issues to avoid repeating them.

### 1. Undeclared refs/variables
**Symptom:** Runtime error "X is not defined"
**Rule:** When adding code that uses a ref (e.g., `isClick.current = true`), ALWAYS declare the ref first:
```typescript
const isClick = useRef(true)  // Declare BEFORE using
isClick.current = true         // Now safe to use
```
**Verification:** Search the file for `.current` usage and confirm each has a matching `useRef` declaration.

### 2. Schema drift between docs and database
**Symptom:** Type errors or runtime failures due to wrong column names
**Rule:** Before writing database queries, check `src/lib/supabase/types.ts` for actual column names. Don't trust skill files or ARCHITECTURE.md blindly.
**Example:** Docs said `fat_per_100g` but DB has `fats_per_100g`.

### 3. Missing error boundaries in async code
**Symptom:** Unhandled promise rejections
**Rule:** All Supabase calls must have error handling:
```typescript
const { data, error } = await supabase.from('x').select()
if (error) throw error  // Or handle gracefully
```

### 4. Forgetting stopPropagation on nested click handlers
**Symptom:** Click events trigger parent handlers unexpectedly
**Rule:** When buttons are inside clickable containers, always add:
```typescript
onClick={(e) => {
  e.stopPropagation()
  // handler logic
}}
```

---

## Agent Instructions

### Always Do
- Generate TypeScript with strict types
- Include error handling for all Supabase calls
- Add loading and error states to components
- Run `pnpm typecheck` after changes
- End tasks with a status report summarizing changes
- Verify all useRef declarations exist before using `.current`
- Check src/lib/supabase/types.ts for actual column names before writing queries
- Test touch/click interactions work before reporting complete

### Never Do
- Install paid dependencies
- Use `any` type
- Skip RLS policies on new tables
- Create components in `/components/ui/` (reserved for shadcn)
- Use default exports

### Status Report Format
After completing a task, output:
```
## Status Report
**Task:** [what was requested]
**Changes:**
- [file]: [what changed]
**Tests needed:** [list any manual verification steps]
**Risks:** [anything to watch out for]
```

---

## Commands Reference

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Start dev server |
| `pnpm typecheck` | Run TypeScript compiler |
| `pnpm lint` | Run ESLint |
| `pnpm supabase start` | Start local Supabase |
| `pnpm supabase db reset` | Reset local DB with migrations |
