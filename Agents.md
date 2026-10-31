# AGENTS.md — Khaana V2 Project Conventions

## Project Overview
Khaana is a PWA "Meal Autopilot" for urban Indian households with a domestic cook. It replaces daily meal-decision friction with a flat dish pool, Monday–Saturday lunch and dinner slot composition, automatic warm-start weekly schedules, and automated Telegram nudges.

**Target User:** Urban Indian couples with a cook who needs clear meal assignments and quantity notes.

---

## Tech Stack & Runtime

| Layer | Technology | Version / Convention |
|---|---|---|
| **Framework** | Next.js App Router | Next.js 16 (`next dev --webpack`, `next build --webpack`) |
| **Language & Runtime** | TypeScript + React 19 | Strict mode, React Compiler rules |
| **Styling** | Tailwind CSS v4 | `@tailwindcss/postcss`, CSS custom properties |
| **Design System** | `ui1/` System | Custom 23-component design system in `src/components/ui1/` (no shadcn) |
| **State Management** | `@tanstack/react-query` | Server state; query keys scoped per feature |
| **Backend & Auth** | Supabase | Postgres with household-scoped RLS, Supabase SSR/JS |
| **PWA & Offline** | Serwist | Service worker in `src/app/sw.ts`, bundled to `public/sw.js` |
| **Rich Text** | Tiptap 3 | Rich text description for dishes |
| **Package Manager** | `pnpm` | Lockfile: `pnpm-lock.yaml` |

---

## V2 Data Model & Relationships

```text
households (1) ──< users (M)
households (1) ──< dishes (M) [type: curry | dal | bread | rice | other]
households (1) ──< weekly_plans (M) [week_start: Monday]
weekly_plans (1) ──< meal_slots (12) [day: 0-5 (Mon-Sat), meal_type: lunch | dinner]
meal_slots (1) ──< meal_components (M) [dish_id, quantity_text, position]
households (1) ──< telegram_bindings (1) [chat_id]
```

### Key V2 Database Rules
- **No macros, no ingredients**: Nutritional calculations and USDA/IFCT ingredient tables were removed in the V2 pivot. Do not re-introduce them.
- **RLS Enforcement**: Every table has RLS enabled with access restricted to the user's `household_id`.
- **Migration Location**: Canonical SQL migration files live strictly in `supabase/migrations/` (format: `YYYYMMDDHHMMSS_name.sql`). Do not create migrations under `src/`.

---

## Component & Code Conventions

### Design System (`src/components/ui1/`)
- All shared primitive UI belongs in `src/components/ui1/` (`BottomSheet`, `Button`, `Chip`, `DishCard`, `PageHeader`, `IconButton`, `Icon`, etc.).
- Icons are inlined in `src/components/ui1/icons.tsx` and exported with `Icon` prefix (e.g. `IconCalendar`, `IconChevronLeft`).

### React 19 & Compiler Rules
1. **Never access refs during render (`react-hooks/refs`)**:
   - Access ref `.current` ONLY inside effects, event handlers, or callbacks.
   - For values needed during render (such as CSS positioning or drag animations), store them in React state.
2. **Never create components during render (`react-hooks/static-components`)**:
   - Declare sub-components at the top-level module scope, outside the parent component.
3. **Preserve manual memoization dependencies (`react-hooks/preserve-manual-memoization`)**:
   - Align `useMemo` dependency arrays with inferred variables. Extract chained property lookups before memoization.
4. **No unescaped entities in JSX (`react/no-unescaped-entities`)**:
   - Always escape `'` as `&apos;` and `"` as `&quot;`.

### TypeScript & Quality Guardrails
- **No `any`**: Use explicit interfaces, generics, or `unknown` with type guards.
- **No `@ts-ignore`**: If a compiler suppression is strictly unavoidable, use `@ts-expect-error` with an explanatory comment.
- **Named exports**: Use named exports for feature components and hooks.

---

## Development & Verification Commands

```bash
# Start local dev server
pnpm dev

# Type check codebase (must pass with 0 errors)
pnpm typecheck

# Lint check codebase (must pass with 0 errors)
pnpm lint

# Production build (must pass with 0 errors)
pnpm build
```
