# Changelog — Khaana

> **Reverse chronological. Latest at top.** What shipped, when, and the lessons worth remembering. For decision rationale on architectural choices, see `architecture.md` (V1, archived) or `docs/decisions/` (V2).

---

## Sep 11, 2026 — V2 Pivot: Phase 2 (Moon UI rebuild)

Menu, Dishes, and Profile screens built on the Moon design system against the "Khaana V2
Wireframes" project. See `docs/decisions/2026-09-11-moon-design-system.md` and
`docs/status/2026-09-11_phase-2-progress.md`.

**Shipped:**
- Moon design system vendored (`src/styles/moon/`) and wired into `globals.css`; font
  Quicksand → DM Sans. `ui1` trimmed to 4 auth-only files (`Button`/`TextInput`/`IconButton`/
  `icons.tsx`); its CSS tokens restored alongside Moon's (no collisions) so auth keeps working.
- `recipes` feature renamed to `dishes`; dropped tags/`recipe_tags`/favoriting (no such tables
  in V2); `dishes.description` reused as the wireframe's single "Recipe" rich-text field (no
  schema change); category chips map the existing `dishes.type` CHECK values onto 5 wireframe
  labels (Mains/Dals/Rice/Breads/Side dishes).
- `menu` feature fixed and rebuilt: it was querying `meal_dishes`/`recipes` — tables that don't
  exist on the live V2 DB at all (real names `meal_components`/`dishes`), broken independent of
  Phase 2. Now: always-open week arrows, inline per-slot edit, a categorized dish picker that
  flags dishes already used that week, no-cold-start weeks (an empty week copies the previous
  week's plan forward), and a new `/menu/summary` route.
- `lists` feature + route deleted — no `lists`/`items` tables in V2, no Lists tab in the
  wireframes.
- New `profile` feature: Telegram connect flow against the already-live `telegram_bindings`
  table.
- Nav rebuilt to 3 tabs (Menu/Dishes/Profile); Profile is a routed page now, not a popover.
- `supabase/migrations/20260911000001_v2_invites.sql` (the `invites` table, deferred from
  Phase 1) and the `dish-images` storage bucket — both prerequisites surfaced by this work.
- `src/lib/supabase/types.ts` regenerated against the live schema — closes Phase 1's last open
  item.
- `@material-symbols/svg-400` removed from `package.json` (no runtime import existed).

**Gotchas:**
- `moon-preflight.css` imported as a plain `@import` was *unlayered*, which beats *any* layered
  CSS (Tailwind's utilities included) regardless of specificity — it was silently eating `ui1`'s
  `.border` class. Fixed with explicit `layer(base)`/`layer(utilities)` on the Moon CSS imports
  that apply real visual rules (the token files that only declare custom properties didn't need
  it).
- Live signup was still blocked on Phase 1's open item #0 (email confirmation required → no
  session → household insert fails RLS) — fixed via `supabase config push` after adding
  `enable_confirmations = false` to `config.toml`. Note: `config push` applies the *entire*
  resolved auth config, not one field — it also reset a few unrelated defaults (MFA TOTP
  enrollment, `additional_redirect_urls`, OTP length/frequency) to CLI stock values.
- `cn()`'s tailwind-merge silently drops `ui1`'s custom `.text-label`/`.text-body` classes when
  combined with a real Tailwind color utility sharing the `text-` prefix — pre-existing, confined
  to the untouched auth code.

**Still open:** auth screens (still on `ui1`, no wireframes exist yet); `telegram_bindings` has
no group-name column (Profile shows generic "Connected" copy, not the actual group name);
drag-to-reorder in meal slots renders but isn't wired up; the "update this week's menu" banner is
a heuristic (future week + has content), not a tracked flag; Vercel deploy/env vars for the new
project still unverified.

---

## Aug 30 – Sep 8, 2026 — V2 Pivot: Phase 1 (fresh schema)

Fresh `CREATE`-only schema for the V2 "meal autopilot" domain on a **new** Supabase project
(`alczcnvtcvuynrmmjhgy`) — the V1 project was destroyed. See
`docs/decisions/2026-08-30-v2-schema-and-rls.md` and `docs/status/2026-09-08_phase-0-1.md`.

**Shipped (migrations `20260830000001`–`5` in `/supabase/migrations/`, synced to remote):**
- `households`, `users`, `dishes` (name + optional type/description/image_url), `weekly_plans`,
  `meal_slots` (day 0–5, no Sunday), `meal_components` (dish_id, free-text `quantity_text`,
  position), `telegram_bindings` (one shared group chat per household)
- RLS enabled + household-scoped policies on all 7 tables
- `households.created_by DEFAULT auth.uid()` — makes signup's `INSERT … RETURNING` pass RLS
- Kept the V1 `check_email_exists` function migration; archived the broken
  `invites_public_access` fragment

**Gotchas (each cost a failed `db push`):** `supabase db push` runs the whole file (no UP/DOWN);
recursive RLS on a `users`-self policy; `INSERT … RETURNING` must satisfy the SELECT policy;
`CREATE POLICY` validates table refs immediately; new projects default email-confirmation ON.

**Still open:** disable email confirmation (dashboard); `invites` table; `types.ts` regen
(Phase 2); `recipe-images` storage bucket (Phase 2).

---

## Aug 30, 2026 — V2 Pivot: Phase 0 (chassis cleanup)

Removed all ingredient/macro application code so the chassis (auth, `ui1`, infra) is
domain-free before building V2 forward.

**Removed:**
- `src/features/ingredients/` (whole feature), the `/ingredients` route + its nav entry
- `ui1/MacrosBar`, `ui1/IngredientRow`, `ui1/IngredientTable`, `recipes/ingredient-picker.tsx`
- The dead `/test-components` page and the V1 `add_recipe_macros` migration
- Macro/ingredient coupling in `ui1/{dish-card,meal-section,sort-menu}`, the `recipes` feature
  (kept name + description + image + tags), the `menu` feature (`RecipeWithMacros` → `SlotDish`)

**Result:** zero ingredient/macro references in application code; `pnpm typecheck` + `pnpm build`
green. `recipes`/`menu`/`lists` still use V1 table names — renamed in Phase 2.

**Also:** archived superseded V1 docs to `docs/_v1-archive/`; added `pnpm-workspace.yaml`
build-script approval so `pnpm typecheck`/`build` pass the supply-chain preflight.

---

## Feb 18, 2026 — UI Redesign: Batches 3 & 4 (Ingredients + Lists)

Migrated the remaining feature areas to the `ui1/` design system. Concludes the first UI redesign effort.

**Shipped:**
- Ingredients page rebuilt with `IngredientTable` (sticky first column, horizontal scroll), `SearchInput`, `BottomSheet` for add/edit
- Lists index rebuilt with `ListCard` (count badge, double chevron), swipe-to-delete preserved
- List detail rebuilt with `ListItem` (unchecked / checked / empty states), inline editing, 24h auto-delete logic intact
- Add/edit list and add/edit ingredient flows in `BottomSheet`

**Notable:**
- Zero shadcn/lucide imports across all migrated screens. The `src/components/ui/` folder still exists but is unused — slated for deletion in the second redesign.

---

## Feb 18, 2026 — UI Redesign: Batch 2 (Dishes)

Rebuilt the Dishes feature on `ui1/` components.

**Shipped:**
- Full-width horizontal `DishCard` list (replaced 2-col grid)
- Dish detail page with hero image, wrapping tag chips, ingredients table, `BottomActionBar` (Delete + Edit details)
- Add/edit dish form with custom `TagSelect` and `IngredientPicker` (replaced shadcn Popover-based versions)
- `ConfirmDialog` component created for destructive actions
- `NavigationBar` hides on detail and form pages via path regex

**Components updated during batch:**
- `Chip` — added `onDelete` prop for tag removal in forms
- `FormFooter` — added `disabled` prop for save button control
- `icons.ts` — added `IconLandscape` for image upload placeholder

**Deleted:**
- `recipe-card.tsx`, `tag-filter.tsx` — replaced by `ui1` equivalents
- `calculate-macros.ts` — no longer used since macros are pre-calculated in DB

**Notable:**
- Original spec for the dish detail page had significant errors compared to Figma (header position, hero image dimensions, button placement). Caught via Figma audit before implementation. Lesson: always verify spec against Figma before writing prompts.

---

## Feb 18, 2026 — UI Redesign: Batch 1 (Menu)

First feature migration to `ui1/`. Established the migration pattern.

**Shipped:**
- `WeekNavigator` with backward-only navigation (cannot go past current week)
- `MealSection` with `MacrosBar` (big), `DishCard` (meal-plan), `EmptyState`
- Day chip dot indicators for days with planned meals
- Add Dish drawer with `BottomSheet` + `SortMenu` + `Chip` row for tag filtering
- `useToggleFavorite` mutation (heart toggles "Most loved" tag)
- On-demand weekly plan creation (no auto-create on page visit)

**Hook optimization:**
- `useWeeklyPlan` now reads pre-calculated recipe macros (`protein_total`, `carbs_total`, etc.) — removed deep joins to `recipe_ingredients → ingredients`. Major perf win on the menu page.

**Pre-batch fix:**
- `NavigationBar` was missing the Ingredients icon. Now has all 5: Menu, Dishes, Ingredients, Lists, Profile. Profile opens logout popup with confirmation.

**Deleted:**
- `day-tabs.tsx`, `meal-macro-summary.tsx` — replaced by `ui1` components

---

## Feb 18, 2026 — Phase 0: Design Foundation

Built the `ui1/` custom design system from scratch. Replaces shadcn for all new feature work.

**Shipped:**
- 24 components across atoms, molecules, organisms (see `ui-design.md` for inventory)
- Quicksand font via `next/font/google` (replaced Geist)
- CSS variables in `globals.css` as design token source of truth
- Tailwind v4 `@theme inline` referencing CSS variables (dual approach)
- SVGR + `@material-symbols/svg-400` for icons
- Typography utility classes (`.text-heading-1` through `.text-label-xs`)

**Hotfixes during build:**
- SVGR + Turbopack incompatibility → dev script changed to `--webpack`
- Button `fullWidth` not stretching → moved width logic out of CVA
- `EmptyState` centering and text wrapping fixes
- `WeekNavigator` date wrapping → `whitespace-nowrap`

**Notable:**
- Rejected `@material/web` (Lit Web Components) for SSR incompatibility with Next.js — the entire reason `ui1/` exists rather than using a framework.
- No existing screens were modified in Phase 0. Migration happened in Batches 1–4.

---

## Feb 7–9, 2026 — Auth System Migration

Migrated from magic link (OTP) to email/password authentication. Built complete signup, invite, and password reset flows.

**Driver:** Supabase free tier daily OTP send limits were blocking development.

**Shipped:**
- Email/password login with show/hide toggle
- 3-step signup wizard (personal info → household → optional invites), localStorage persistence
- Custom token-based invite system (`/invite/[token]`, 7-day expiry)
- Password reset flow (forgot-password → email → reset-password)
- Logout with confirmation dialog in bottom nav

**Database:**
- New `invites` table with public-by-token RLS policy
- `users.name` column added
- `check_email_exists()` function (SECURITY DEFINER) for email uniqueness check

**Notable bugs fixed:**
- Email validation moved to Step 1 of signup (was on Step 3 — terrible UX)
- Auth links inside `<form>` tags didn't navigate. Lesson: links to auth pages must be **outside** form elements.
- Middleware was redirecting auth pages themselves to `/login`. Fixed by excluding public routes.
- Service worker registered in dev caused middleware redirect errors. Fixed by making SW production-only.

**Acceptable limitations (still true today):**
- Invite emails are NOT sent automatically. Records are created; links must be shared manually. Resend/SendGrid integration is post-MVP.
- Email verification disabled (auto-confirm) for closed beta.
- No profile/settings page — change password via forgot-password flow.

---

## Feb 2, 2026 — Performance Optimization: Pre-calculated Macros

Recipe list page was loading in 5–10 seconds with ~10MB payloads due to client-side macro calculation requiring deep joins.

**Shipped:**
- Macro columns added to `recipes` table: `protein_total`, `carbs_total`, `fats_total`, `fibre_total`, `calories`
- `calculate_recipe_macros()` function + trigger on `recipe_ingredients` (INSERT/UPDATE/DELETE)
- React Query staleTime tuning: recipes 5min, ingredients 24h, lists 2min
- Next.js `<Image>` adoption with WebP/AVIF, lazy loading, responsive sizes

**Result:**
- Recipe list payload: ~10MB → ~50KB
- Recipe list load time: 5–10s → <1s (90% improvement)
- Total app payload: ~35MB → ~5MB

**Notable:**
- Client-side `calculate-macros.ts` utility was kept in place during the transition, then deleted in Batch 2 once nothing referenced it.

---

## Baseline — MVP (circa Jan–Feb 2026)

Initial build. All core features shipped before the documented changes above.

**Features:**
- Magic link authentication (later migrated)
- Ingredients (83 preseeded, custom add/edit, swipe to reveal)
- Recipes ("Dishes" in UI) with tags, ingredients, images, Tiptap rich text
- Weekly menu planning (Mon–Sat)
- General-purpose lists with checkbox items, 24h auto-delete on completed
- PWA with Serwist (offline support, installable)

**Stack established:**
- Next.js 16 App Router, TypeScript strict
- Tailwind CSS + shadcn/ui (later replaced)
- React Query + Zustand
- Supabase (Postgres + Auth + Storage)
- Vercel hosting

**Schema decisions made at this point** that have caused gotchas since:
- Column names: `fats_per_100g` (not `fat`), `fibre_per_100g` (not `fiber`), `is_preseeded` (not `is_preset`)
- Table named `recipes` (UI calls them "Dishes")
- `position` column has CHECK >= 1 constraint on `meal_dishes` and `items`
- No Sunday in meal plans (cultural choice) — `day` field is 0=Mon to 5=Sat

---

*For active roadmap, see `project-context.md`. For technical patterns, see `architecture.md`. For data model, see `schema.md`.*
