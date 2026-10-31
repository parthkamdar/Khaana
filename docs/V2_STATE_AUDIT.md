# Khaana V2.0 — Project State Breakdown and Audit Report

> **Document Version:** 1.0  
> **Date:** October 30, 2026  
> **Target Branch:** `v2-pivot` (Commit: `9bd7e22`)  
> **Authoritative Specification:** Notion PRD `3cc8c80ae453802eb2b7d3e801fcc5b2` / `docs/Khaana_PRD.md`  
> **Fulfills Requirement:** R1 (Project State Breakdown and Audit Report)

---

## 1. Executive Summary

Khaana was initially conceived (V1) as an ingredient-level nutritional tracker and meal authoring application. Following post-mortem analysis of V1 usage patterns, it was recognized that high onboarding friction (entering ~100 ingredients with grams, protein, carbs, fats, calories before authoring a meal) and deferred value delivery caused complete user abandonment. 

In August 2026, the project underwent a formal architectural and product pivot to **Khaana V2: The Meal Autopilot**. V2 replaces monolithic recipes and computational macro tracking with a lightweight **Mon–Sat meal composition model** (`weekly_plans` $\to$ `meal_slots` $\to$ `meal_components` $\to$ `dishes`). The application shifts from a passive web tool to an active notification-driven assistant using **Telegram Bot nudges** for weekly warm-start proposals and nightly meal confirmations.

The repository is currently on the `v2-pivot` branch. The infrastructure chassis, authentication system, and custom `ui1` design system are intact and build cleanly (`pnpm typecheck` and `pnpm build` pass with exit code 0). However, the codebase is in a hybrid transition state: the database schema migrations have been established for the core V2 domain, but the frontend features (`features/recipes` and `features/menu`) remain bound to the legacy V1 data model (`recipes`, `recipe_tags`, `meal_dishes`) via a temporarily retained `src/lib/supabase/types.ts` definition. Furthermore, 34 ESLint errors exist due to missing ignore paths and React 19 compiler strictness, no automated test suite exists (0% test coverage), and several obsolete scripts, assets, and dependencies remain from V1.

This report provides an exhaustive audit of the current stage of development, a deep architectural comparison between V1 and V2, a comprehensive feature-by-feature status matrix, and a catalog of dead/redundant code and security vulnerabilities.

---

## 2. Current Stage of Development & Git Analysis

### 2.1 Branch & Commit Chronology
The project is operating on branch `v2-pivot`, which diverged from `main` to execute the V2 pivot. 

The recent commit history records the following sequence of transformations:
```text
9bd7e22 (HEAD -> v2-pivot, origin/v2-pivot) V2 PRD created
e7061ea Phase 1: fix households RLS so signup works (add created_by)
29a0e42 Phase 1: comment out DOWN blocks (supabase db push runs the whole file)
3a2f179 Revert premature types.ts deletion (3612d6c)
7f17801 Phase 1: fix migration 1 ordering + drop recursive users policy
3612d6c Phase 1: regenerate DB types from V2 schema
6d6b5ff Phase 1: archive invites_public_access migration fragment
20f91dc chore: approve build scripts for canvas/sharp/supabase/unrs-resolver
7232dfe Phase 1: V2 schema migrations (households, users, dishes, weekly_plans, meal_slots, meal_components, telegram_bindings)
76ec71b Phase 0: strip macro/ingredient references from dishes + menu features
a93442e Phase 0: remove ingredients feature and macros UI components
60daf68 docs: archive V1 docs superseded by V2 pivot governing docs
49170d5 docs: add V2 pivot governing docs (context, execution plan, architecture, design)
```

### 2.2 Execution Plan Progress Tracking
Comparing repository state against the phased milestones in `docs/Khaana_Execution_Plan.md`:

| Execution Plan Phase | Target Objective | Current State | Progress % | Detailed Status Assessment |
|---|---|---|:---:|---|
| **Phase 0: Chassis Cleanup** | Land on a domain-free chassis; excise `calculate-macros.ts`, `MacrosBar`, `ingredients` feature, and obsolete UI. | **Partially Complete** | **80%** | Application-level ingredient and macro UI (`MacrosBar`, `features/ingredients`) was deleted. However, legacy V1 scripts (`verify-phase1.ts`, `verify-migration.ts`), stray migration files, `package-lock.json`, and dead dependencies remain in the repository. |
| **Phase 1: Domain Model** | Deploy V2 schema migrations on Supabase (households, users, dishes, weekly_plans, meal_slots, meal_components, telegram_bindings). | **Partially Complete** | **75%** | Core V2 tables exist in `supabase/migrations/` (migrations 000001 through 000005). However, migration for `invites` was archived because of syntax issues, breaking partner invites on fresh databases. Additionally, no migration exists for `lists`/`items` (orphaned feature), and `src/lib/supabase/types.ts` had to be reverted to V1 to keep frontend compiling. |
| **Phase 2: PWA CRUD Rebuild** | Rebuild Dishes CRUD, Meal Slot Component Editor, Mon–Sat Weekly Plan view, and Cold-Start Seed Picker. | **Not Started** | **0%** | Active screens in `src/app/(dashboard)/` and components in `src/features/` continue to execute legacy V1 queries (`recipes`, `meal_dishes`). No component editor or cold-start seed picker exists. |
| **Phase 3: Telegram Bot & Nudges** | Telegram bot registration, `/start` handshake, Saturday warm-start clone cron, and nightly keep/swap nudges. | **Not Started** | **5%** | Only the database table `telegram_bindings` exists. Webhook routes, cron jobs, bot interaction handlers, and deep-link handlers are completely unwritten. |
| **Phase 4: QA & Rollout** | End-to-end testing, cold-start validation, production hardening, and multi-week nudge verification. | **Not Started** | **0%** | Zero automated tests exist in the codebase. Linting currently fails with 34 errors. |

---

## 3. Core Architecture & Data Model Comparison: V1 vs V2

### 3.1 Root Causes of V1 Product Failure
The post-mortem documentation (`docs/Khaana_Context.md`) identifies five critical structural flaws that caused V1 to fail:

1. **High Friction and Deferred Value:**
   V1 enforced a three-stage hierarchical workflow before delivering any utility:
   $$\text{Pre-seed/Input Ingredients} \longrightarrow \text{Author Recipes with Grams} \longrightarrow \text{Schedule into Meal Plan}$$
   A household had to spend hours measuring ingredients and creating recipes before seeing a single meal plan.
2. **The "Blank Canvas" Fallacy:**
   V1 assumed households want to author new culinary plans every week. In reality, urban Indian households eat a predictable rotation of staple and seasonal dishes. Meal planning is **arrangement and shuffling**, not creative authoring.
3. **Passive Channel & Lack of Trigger:**
   V1 relied on users voluntarily opening a PWA every weekend to plan. In real life, impromptu dinners, busy schedules, and fatigue meant the app was forgotten. Furthermore, aggressive Android OEM battery management killed background Service Worker push notifications.
4. **Monolithic Recipe vs. Multi-Component Reality:**
   V1 treated meals as single recipes (e.g. "Dal Makhani with Jeera Rice"). In real Indian households, lunch and dinner are composed of 2 to 4 independent items (e.g. Roti + Dal Tadka + Bhindi Fry + Rice). A family often keeps the roti and dal constant while swapping the sabzi. V1's monolithic model made editing individual components impossible without creating duplicate recipes.
5. **Over-Precise Macro Obsession:**
   V1 built a complex nutritional engine linking USDA/IFCT food composition databases, auto-calculating grams of protein, carbohydrates, fats, and calories via PostgreSQL triggers. However, household cooks do not cook with gram scales, making the computed macro numbers inaccurate and the input friction intolerable.

### 3.2 The V2 Paradigm Shift: "Meal Autopilot"
Khaana V2 pivots from a **Meal Planner** to a **Meal Autopilot**:
- **Effortless Warm Start:** The system automatically clones last week's plan into the new week every Saturday evening. If the household wants the same rotation, confirming takes **one tap**.
- **Component Composition Model:** Slots (`lunch`, `dinner`) contain independent `meal_components`. Each component points to a dish in the household's flat pool (`dishes`) and carries an optional, unparsed free-text quantity (e.g. "5 rotis", "1 bowl").
- **Day-One Utility via Seed List:** A new household bootstraps instantly by selecting 10–20 dishes from a curated catalog of ~50–100 classic Indian dishes.
- **Telegram Push Channel:** Nudges are delivered directly into a shared household Telegram group chat (which bypasses Android battery optimizations and engages both partners simultaneously).

### 3.3 Architectural Comparison: V1 vs. V2

| Architectural Dimension | Legacy V1 (Deprecated) | Khaana V2 (Active Pivot) |
|---|---|---|
| **Core Product Concept** | Nutritional meal planner & recipe authoring tool | **Meal autopilot** (arrangement & rotation) |
| **Primary Interaction Loop** | Active weekend authoring from blank calendar | **Saturday push nudge** (cloned prior week) + **Nightly keep/swap nudge** |
| **Notification Channel** | PWA Web Push (Service Worker) — blocked by Android OEM battery savers | **Telegram Bot API** in shared household group |
| **Planning Horizon** | 7-day calendar (Monday – Sunday) | **6-day calendar (Monday – Saturday)**; Sunday cook off-day/dining out |
| **Meal Slot Model** | Rigid single-recipe slots (`meal_dishes` $\to$ `recipes`) | **Dynamic multi-component composition** (`meal_slots` $\to$ `meal_components` $\to$ `dishes`) |
| **Dish/Recipe Model** | Heavy `recipes` entity with prep time, cook time, instructions, macro triggers | Lightweight `dishes` pool (`name`, `type`, optional rich-text description, optional image) |
| **Dish Types / Categories** | Unstructured tags (`tags`, `recipe_tags`) | Strict classification: `curry`, `dal`, `bread`, `rice`, `other` |
| **Nutritional Tracking** | Database triggers, IFCT/USDA tables, `protein_total`, `calories`, `MacrosBar` | **Completely deleted** in v0 (rough signal bands deferred to Stage 2) |
| **Ingredients Model** | Mandatory `ingredients` table & `recipe_ingredients` gram weights | **Completely deleted**; replaced by free-text `quantity_text` on component |
| **Dish Creation Context** | Isolated multi-step recipe builder screen | Fast standalone form OR **inline creation inside meal slot editor** |
| **Cold Start Experience** | Blank database, empty screens, intimidating setup | **Seed picker** with ~50–100 curated Indian dishes grouped by type |
| **Household Multi-tenancy** | Supabase Auth + `households` + `users` | Supabase Auth + `households` + `users` + `telegram_bindings` |
| **Data Retention** | Cron job purging meal plans older than 4 weeks | **Indefinite retention** to support future longitudinal rotation models |

---

## 4. Comprehensive Status Breakdown Matrix

This matrix maps every feature, component, screen, and workflow specified in the V2 documentation (`Khaana_PRD.md`, `Khaana_Context.md`, `Khaana_System_Architecture.md`, `Khaana_Design_Context.md`).

### Status Definitions:
- **Done:** Fully implemented, verified against V2 specifications, and active in codebase.
- **In-Progress:** Partially built or functional on legacy patterns, requiring migration or completion.
- **Remaining / Missing:** Specified in V2 documentation but not yet implemented.
- **Omitted / Deleted:** Explicitly retired, excised, or deferred from V0 scope.

---

### 4.1 Database & Migrations

| # | Feature / Table | Scope / Category | V2 Spec Reference | Status | Built Implementation Detail | Remaining / Delta Implementation Detail |
|---|---|---|---|:---:|---|---|
| 1 | `households` table | Database | PRD §11, Arch §3 | **Done** | Implemented in `supabase/migrations/20260830000001_v2_households_users.sql` and patched in `20260830000005_v2_households_created_by.sql` with `id`, `name`, `created_by`, `created_at`. RLS configured. | Fully functional on database. |
| 2 | `users` table | Database | PRD §11, Arch §3 | **Done** | Implemented in `20260830000001_v2_households_users.sql`. References `auth.users(id)` and `households(id)`. Non-recursive RLS policy active. | Fully functional on database. |
| 3 | `dishes` pool table | Database | PRD §7, §11 | **Done** | Implemented in `20260830000002_v2_dishes.sql`. Columns: `id`, `household_id`, `name`, `type` (`curry`, `dal`, `bread`, `rice`, `other`), `description` (TEXT), `image_url` (TEXT), `created_at`. RLS scoped to household. | Fully functional on database. |
| 4 | `weekly_plans` table | Database | PRD §7, §11 | **Done** | Implemented in `20260830000003_v2_weekly_plans_meal_slots_components.sql`. Columns: `id`, `household_id`, `week_start` (DATE, Monday), `created_at`. Unique constraint on `(household_id, week_start)`. RLS enabled. | Fully functional on database. |
| 5 | `meal_slots` table | Database | PRD §7, §11 | **Done** | Implemented in `20260830000003_...sql`. Columns: `id`, `weekly_plan_id`, `day` (SMALLINT 0–5 Mon–Sat), `meal_type` (`lunch`, `dinner`). Unique constraint on `(weekly_plan_id, day, meal_type)`. | Fully functional on database. |
| 6 | `meal_components` table | Database | PRD §7, §11 | **Done** | Implemented in `20260830000003_...sql`. Columns: `id`, `meal_slot_id`, `dish_id` (`ON DELETE RESTRICT`), `quantity_text` (TEXT), `position` (SMALLINT DEFAULT 0). RLS enabled. | Fully functional on database. |
| 7 | `telegram_bindings` table | Database | PRD §7, §11 | **Done** | Implemented in `20260830000004_v2_telegram_bindings.sql`. Columns: `id`, `household_id` (UNIQUE), `chat_id` (TEXT), `created_at`. RLS enabled. | Fully functional on database. |
| 8 | `invites` table & RLS | Database | PRD §3, Context §8 | **Remaining** | Migration `6d6b5ff` archived broken migration fragment. Database currently has no `invites` table, causing signup step 3 and `/invite/[token]` to fail on fresh Supabase instances. | Create fresh V2 migration for `invites` (`id`, `household_id`, `email`, `token`, `status`, `created_at`, `expires_at`) with public token lookup RPC. |
| 9 | `lists` and `items` tables | Database | PRD §3, §10 | **Remaining** | Tables exist in frontend code (`features/lists`) and V1 types, but are **missing from `supabase/migrations/`**. Fresh Supabase deployments crash when accessing `/lists`. | Determine if Lists is kept in V2 v0; if kept, author fresh V2 migration in `supabase/migrations/` with household RLS. |
| 10 | Seed dish catalog migration | Database / Asset | PRD §6.1, §10 | **Remaining** | No SQL seed file or static JSON exists in `supabase/` or `src/` containing the curated ~50–100 Indian dishes. | Author static catalog / SQL migration with curated Indian dishes categorized by type (`curry`, `dal`, `bread`, `rice`, `other`). |
| 11 | `ingredients` & `recipe_ingredients` tables | Database | PRD §5.5, Context §7 | **Omitted / Deleted** | V1 tables deleted from V2 migrations. | None (intentionally deleted). |
| 12 | Nutritional trigger functions | Database | PRD §5.5 | **Omitted / Deleted** | Macro calculation triggers deleted. | None (intentionally deleted). |

---

### 4.2 PWA UI Screens & Navigation

| # | Screen / Route | Scope / Category | V2 Spec Reference | Status | Built Implementation Detail | Remaining / Delta Implementation Detail |
|---|---|---|---|:---:|---|---|
| 13 | 4-Tab Navigation Bar | Navigation Shell | PRD §4, §12 | **In-Progress** | `src/components/ui1/navigation-bar.tsx` implements 4 tabs: Menu, Dishes, Lists, Profile. Ingredients tab was removed. | URL route for Dishes currently points to legacy `/recipes` instead of `/dishes`. Fix React 19 ref-during-render lint errors. |
| 14 | Weekly Plan — Filled View (`/menu` or `/`) | PWA UI Screen | PRD §5, §7 | **In-Progress** | `src/app/(dashboard)/menu/page.tsx` renders day tabs and meal sections. | Still queries legacy V1 `meal_dishes` and `recipes`. Must be updated to query `weekly_plans` $\to$ `meal_slots` $\to$ `meal_components` $\to$ `dishes`. |
| 15 | Weekly Plan — Empty View | PWA UI Screen | PRD §5, §7 | **Remaining** | Generic empty state exists in `src/features/menu/components/menu-view.tsx`. | Does not provide V2 warm-start prompt ("Copy Last Week's Plan") or cold-start prompt ("Bootstrap from Seed List"). |
| 16 | Meal Slot Component Editor | PWA UI Screen | PRD §5, §6.4 | **Remaining** | None. (V1 only allowed assigning a single recipe to a slot). | Build interactive bottom sheet / modal: list slot components, drag-to-reorder (`position`), edit free-text `quantity_text`, remove component, dish search picker. |
| 17 | Inline Dish Creation inside Slot Editor | User Flow | PRD §6.3, §8 | **Remaining** | None. | Inside slot component search picker, if query has no matches, render "Create new dish" CTA; creates dish and immediately assigns to active slot in a single flow. |
| 18 | Dishes List View (`/recipes` or `/dishes`) | PWA UI Screen | PRD §5, §7 | **In-Progress** | `src/app/(dashboard)/recipes/page.tsx` renders dishes search and cards. | Uses legacy V1 `tags` instead of V2 strict type chips (`curry`, `dal`, `bread`, `rice`, `other`). Displays old recipe metadata. Route needs aliasing to `/dishes`. |
| 19 | Dish Detail View (`/recipes/[id]`) | PWA UI Screen | PRD §5, §7 | **In-Progress** | `src/app/(dashboard)/recipes/[id]/page.tsx` displays dish details and Tiptap description. | Macro summary and ingredients table were excised, but data hook queries `recipes` instead of `dishes`. Update route and hook. |
| 20 | Dish Add/Edit Form (`/recipes/new`, `[id]/edit`) | PWA UI Screen | PRD §5, §7 | **In-Progress** | Form exists with Tiptap editor and image upload. | Remove any remaining tag picker; replace with V2 type selector (`curry`, `dal`, `bread`, `rice`, `other`). Connect to `dishes` table. |
| 21 | Cold-Start Seed Dish Picker | PWA UI Screen | PRD §5, §6.1 | **Remaining** | None. | Build seed picker screen: display ~50–100 curated dishes grouped by type, multi-select checkboxes, "Add to My Dishes" CTA bulk-inserting into `dishes`. |
| 22 | Telegram Connection Management (Profile) | PWA UI Screen | PRD §5, §6.6 | **Remaining** | Profile tab in `NavigationBar` only triggers a simple logout popup. | Build dedicated `/profile` screen: household details, member list, Telegram connection status ("Connected to [Group Name]" vs "Not Connected"), setup guide. |
| 23 | Deep Linking Handler | Routing & Auth | PRD §6.5, §8 | **Remaining** | `src/middleware.ts` handles basic session auth. | Middleware must support preserving deep-link query params (e.g. `?planId=...&slotId=...`) through authentication redirect to open the target slot editor directly. |

---

### 4.3 Design System & Components (`ui1`)

| # | Component | Scope / Category | V2 Spec Reference | Status | Built Implementation Detail | Remaining / Delta Implementation Detail |
|---|---|---|---|:---:|---|---|
| 24 | `DishCard` | Component | Design Context §4 | **Done** | `src/components/ui1/dish-card.tsx` implements image, title, and type badge. | Working as intended; ready for V2 dish data. |
| 25 | `BottomSheet` | Component | Design Context §4 | **Done** | `src/components/ui1/bottom-sheet.tsx` provides touch-friendly mobile bottom sheet with drag handle. | Ready for Meal Slot Component Editor. |
| 26 | `Button`, `IconButton`, `Chip` | Component | Design Context §4 | **Done** | `src/components/ui1/` contains MD3-styled interactive elements. | Fully functional. |
| 27 | `RichTextEditor` | Component | Design Context §4 | **Done** | `src/components/rich-text-editor.tsx` wraps Tiptap for dish description HTML editing. | Fully functional. |
| 28 | `WeekNavigator`, `SortMenu`, `DetailHeader` | Component | Design Context §4 | **Done** | `src/components/ui1/` contains standard navigation headers. | Fully functional. |
| 29 | `EmptyState` | Component | Design Context §4 | **In-Progress** | `src/components/ui1/empty-state.tsx` exists. | Has React 19 compiler lint error: internal `Illustration` component declared inside render function. |
| 30 | `MacrosBar` | Component | Context §7, PRD §5.5 | **Omitted / Deleted** | `MacrosBar` component was excised from codebase in commit `a93442e`. | None (permanently retired for v0). |
| 31 | `IngredientRow`, `IngredientTable` | Component | Context §7, PRD §5.5 | **Omitted / Deleted** | Ingredient components excised in commit `a93442e`. | None (permanently retired). |

---

### 4.4 Feature Modules & Data Hooks

| # | Feature Module / Hook | Scope / Category | V2 Spec Reference | Status | Built Implementation Detail | Remaining / Delta Implementation Detail |
|---|---|---|---|:---:|---|---|
| 32 | `src/features/auth/hooks/use-auth.ts` | Data Hook | PRD §3 | **Done** | Manages Supabase session, user login, logout, household context. | Working cleanly. |
| 33 | `src/features/recipes/` | Feature Module | PRD §5, §7 | **In-Progress** | Contains hooks (`use-recipes.ts`, `use-tags.ts`) and views. | Strongly coupled to V1 `recipes` and `recipe_tags`. Needs renaming/refactoring to `src/features/dishes/` querying `dishes` table. |
| 34 | `src/features/menu/` | Feature Module | PRD §5, §7 | **In-Progress** | Contains `use-menu.ts` and meal view. | Queries `meal_dishes`. Needs complete rewrite for `weekly_plans`, `meal_slots`, and `meal_components`. |
| 35 | `src/features/lists/` | Feature Module | PRD §3, §10 | **In-Progress** | Contains `use-lists.ts`, `use-items.ts`, and views. | Functional in UI, but tables are missing in `supabase/migrations/`. Lint errors on drag-and-drop ref access. |
| 36 | `src/lib/supabase/types.ts` | Type Definition | PRD §11 | **In-Progress** | Contains old V1 generated database types (reverted in commit `3a2f179`). | Once Phase 2 UI migration is underway, regenerate types from the live V2 schema migrations. |

---

### 4.5 Telegram Integration & Notification Loops

| # | Feature / Workflow | Scope / Category | V2 Spec Reference | Status | Built Implementation Detail | Remaining / Delta Implementation Detail |
|---|---|---|---|:---:|---|---|
| 37 | Telegram Bot Handshake (`/start`) | Bot Integration | PRD §6.6, §11 | **Remaining** | None. Table `telegram_bindings` exists in DB. | Register bot via BotFather, build Next.js API route `/api/telegram/webhook`, implement `/start <token>` pairing handler. |
| 38 | Saturday Warm-Start Plan Cloning Cron | Backend / Cron | PRD §5.1, §6.2 | **Remaining** | None. | Implement scheduled job (Vercel Cron / Supabase `pg_cron`): detects households with active plans, duplicates prior week's slots & components into next week's `weekly_plans`. |
| 39 | Saturday Weekly Plan Telegram Nudge | Push Notification | PRD §6.2, §9 | **Remaining** | None. | Generate summary message of next week's plan with inline deep link button to PWA Weekly Plan view; send to `chat_id`. |
| 40 | Nightly Meal Telegram Nudge | Push Notification | PRD §6.5, §9 | **Remaining** | None. | Scheduled nightly cron reads tomorrow's lunch/dinner components, formats Telegram message, provides "Edit in app" deep link. |
| 41 | Deep Link Landing Logic | PWA Integration | PRD §6.5, §8 | **Remaining** | None. | Route `/menu?planId=...&slotId=...` automatically opens the corresponding slot component editor upon loading. |

---

### 4.6 Authentication, Onboarding & Household Setup

| # | Feature / Workflow | Scope / Category | V2 Spec Reference | Status | Built Implementation Detail | Remaining / Delta Implementation Detail |
|---|---|---|---|:---:|---|---|
| 42 | Supabase Email/Password Auth | Authentication | PRD §3 | **Done** | Handled in `src/app/login/` and `src/app/signup/`. | Working cleanly. |
| 43 | Household Creation on Signup | Onboarding | PRD §3 | **Done** | `src/app/signup/page.tsx` step 2 creates household with `created_by`. | Working cleanly. |
| 44 | Partner Invite via Link | Onboarding | PRD §3 | **Remaining** | UI exists in `src/app/signup/page.tsx` and `src/app/invite/[token]/page.tsx`. | Broken because `invites` table does not exist in `supabase/migrations/`. Requires V2 migration. |
| 45 | Password Reset & Forgot Password | Authentication | PRD §3 | **Done** | `src/app/forgot-password/` and `src/app/reset-password/` exist. | Fix lint issues (unescaped quotes, `@ts-ignore`). |

---

## 5. Complete Audit of Redundant, Dead, and Waste Code / Assets

A thorough inspection of the repository identifies numerous remnants of V1 and obsolete prototypes that must be cleaned up to ensure architectural clarity and hygiene.

### 5.1 V1 Database Remnants & Schema Drift

1. **`src/lib/supabase/types.ts`:**
   - **Issue:** Still exports TypeScript declarations for `ingredients`, `recipe_ingredients`, `recipes` (with `protein_total`, `carbs_total`, `fats_total`, `calories`), `recipe_tags`, `tags`, and `meal_dishes`.
   - **Impact:** Misleads developers and obscures actual database schema. Reverted in `3a2f179` as a temporary fix to keep UI building.
   - **Resolution:** Retain temporarily during Phase 0 baseline, but regenerate cleanly against V2 schema once Phase 2 adapts the UI.
2. **`src/lib/supabase/migrations/20260126_init_schema.sql`:**
   - **Issue:** A 136-line orphaned migration file located inside `src/` instead of `supabase/migrations/`. Contains obsolete V1 schema definitions (`recipe_ingredients`, `ingredients`).
   - **Resolution:** Delete immediately. Canonical migrations must live exclusively in `supabase/migrations/`.
3. **Missing `invites` Migration:**
   - **Issue:** Commit `6d6b5ff` archived `20260830000005_v2_invites_public_access.sql.archived` because of syntax errors. No active migration exists for `invites`.
   - **Resolution:** Author a clean V2 migration for `invites`.
4. **Orphaned `lists` and `items`:**
   - **Issue:** `src/features/lists` queries tables `lists` and `items`, but they are completely absent from `supabase/migrations/`.
   - **Resolution:** Either create migration `20260830000006_v2_lists.sql` or cleanly deprecate the feature.

---

### 5.2 Legacy Frontend Coupling

1. **`src/features/recipes/` Directory:**
   - **Files:** `use-recipes.ts`, `use-tags.ts`, `types.ts`, `recipe-card.tsx`, `recipe-form.tsx`, `recipe-list.tsx`.
   - **Issue:** Directly queries `recipes`, `recipe_tags`, and `tags`. Does not recognize the V2 `dishes` table or `type` column (`curry`, `dal`, `bread`, `rice`, `other`).
   - **Resolution:** Refactor and rename to `src/features/dishes/` in Phase 2.
2. **`src/features/menu/` Directory:**
   - **Files:** `use-menu.ts`, `menu-view.tsx`, `menu-day-card.tsx`, `types.ts`.
   - **Issue:** Queries legacy table `meal_dishes` instead of `weekly_plans`, `meal_slots`, and `meal_components`.
   - **Resolution:** Rewrite in Phase 2 to implement the V2 component composition model.
3. **Route `/recipes` vs `/dishes`:**
   - **Issue:** V2 PRD specifies bottom navigation tab as "Dishes", but routes are currently structured under `src/app/(dashboard)/recipes/`.
   - **Resolution:** Move or alias route to `/dishes` in Phase 2.

---

### 5.3 Obsolete Utility Scripts in `scripts/`

The `scripts/` directory contains five legacy or one-off utility scripts that are obsolete:

1. **`scripts/verify-phase1.ts` (144 lines):**
   - **Issue:** Verifies V1 database triggers on `recipe_ingredients` and tests automatic calculation of `protein_total`, `carbs_total`, `fats_total`, and `calories`. These tables and columns do not exist in V2.
   - **Resolution:** Delete immediately.
2. **`scripts/verify-migration.ts` (140 lines):**
   - **Issue:** Verifies that V1 recipe data properly recalculates macros (`protein_total`, etc.). Completely irrelevant to V2.
   - **Resolution:** Delete immediately.
3. **`scripts/count-recipes.ts` (19 lines):**
   - **Issue:** One-off diagnostic script querying legacy `recipes` table count.
   - **Resolution:** Delete immediately.
4. **`scripts/generate-icons.js` (81 lines):**
   - **Issue:** One-off script using Node `canvas` to generate PWA PNG icons (`public/icons/`). The icons are already generated and committed. Keeping this script forces the heavy native C++ dependency `canvas` to remain in `devDependencies`.
   - **Resolution:** Delete script and remove `canvas` from `devDependencies`.
5. **`scripts/inline-icons.js` (67 lines):**
   - **Issue:** One-off script using Node `fs` and `@material-symbols/svg-400` to inline SVGs into `src/components/ui1/icons.tsx`. The inlining is already complete and committed.
   - **Resolution:** Delete script.

---

### 5.4 Redundant Dependencies and Build Tools

Inspection of `package.json` reveals several redundant packages:

1. **`canvas` (`^3.2.3` in devDependencies):**
   - Native C++ canvas implementation for Node.js.
   - Only used by the obsolete `scripts/generate-icons.js`. Causes build overhead and node-gyp compilation issues.
   - **Action:** Remove from `package.json`.
2. **`@material-symbols/svg-400` (`^0.40.2` in devDependencies):**
   - Massive package of raw SVG glyphs.
   - Used by `scripts/inline-icons.js` to populate `src/components/ui1/icons.tsx`. Exactly 0 imports exist in `src/`.
   - **Action:** Remove from `package.json`.
3. **`@svgr/webpack` (`^8.1.0` in devDependencies):**
   - Configured in `next.config.ts` to transform `.svg` files into React components.
   - Grep verification across `src/` reveals **0 SVG component imports** (all icons are inlined in `icons.tsx`).
   - Introduces the vulnerable `deepmerge` transitive dependency.
   - **Action:** Remove Webpack rule from `next.config.ts` and remove dependency.
4. **`package-lock.json` (249 KB in root directory):**
   - The project uses `pnpm` (managed via `pnpm-lock.yaml` and `pnpm-workspace.yaml`).
   - Having `package-lock.json` creates confusion and dual-lockfile divergence.
   - **Action:** Delete immediately.
5. **`components.json` (shadcn config):**
   - Config file for shadcn/ui pointing to non-existent `@/components/ui`. The project has completely migrated to `ui1`.
   - **Action:** Delete immediately.

---

### 5.5 Dead Assets & Obsolete Wireframes

1. **`Icons & Assets/` Directory:**
   - `Icons & Assets/Icons/ingredients.svg`: Deleted domain icon.
   - `Icons & Assets/Wireframes/`: Contains 10+ obsolete V1 wireframe PNGs showing ingredient lists, macro tables, and recipe gram calculators (`Add ingredients.png`, `Ingredients.png`, `Add new dish _ Add ingredients.png`).
   - **Action:** Delete or archive out of active root.
2. **Default Next.js SVGs in `public/`:**
   - `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`.
   - Default boilerplate files generated by `create-next-app`, never imported or rendered.
   - **Action:** Delete immediately.

---

### 5.6 Outdated Documentation

1. **`README.md`:**
   - Contains broken links to `[ARCHITECTURE.md](ARCHITECTURE.md)` and `[CHANGELOG.md](CHANGELOG.md)` (which were moved to `docs/_v1-archive/repo-root/`).
   - Describes the V1 product architecture with ingredient tracking and macro calculations.
   - **Action:** Rewrite completely to document Khaana V2 architecture, data model, scripts, and roadmap.
2. **`Agents.md`:**
   - Outdated developer guideline document describing `ingredients`, macro formulas, `React 18`, and `shadcn/ui`.
   - **Action:** Update to reflect V2 conventions or archive.

---

## 6. Code Quality, Lint & Security Health Audit

### 6.1 ESLint Audit Breakdown (Exit Code: 1 — 34 Errors, 135 Warnings)

Running `pnpm lint` fails with 34 fatal errors across 15 files:

```text
=== Lint Errors Summary (34 Fatal Errors) ===
next.config.ts                                : 1 error  (@typescript-eslint/no-explicit-any)
public/sw.js                                  : 1 error  (@typescript-eslint/no-this-alias)
scripts/generate-icons.js                     : 2 errors (@typescript-eslint/no-require-imports)
scripts/inline-icons.js                       : 2 errors (@typescript-eslint/no-require-imports)
src/app/forgot-password/page.tsx              : 5 errors (unescaped quotes, explicit any, @ts-ignore)
src/app/invite/[token]/page.tsx               : 3 errors (explicit any)
src/app/login/login-form.tsx                  : 1 error  (unescaped quotes)
src/app/offline/page.tsx                      : 1 error  (unescaped quotes)
src/app/reset-password/page.tsx               : 1 error  (explicit any)
src/app/signup/page.tsx                       : 3 errors (unescaped quotes, explicit any, @ts-ignore)
src/components/ui1/empty-state.tsx            : 1 error  (react-hooks/static-components)
src/components/ui1/navigation-bar.tsx         : 4 errors (react-hooks/refs)
src/features/lists/components/list-detail.tsx : 1 error  (react-hooks/refs)
src/features/lists/components/list-sheet.tsx  : 1 error  (react-hooks/preserve-manual-memoization)
src/features/lists/components/lists-view.tsx  : 7 errors (react-hooks/refs)
```

#### Root Causes:
1. **Unscoped ESLint Ignores:** `eslint.config.mjs` ignores `.next/**` and `build/**`, but fails to ignore `public/**` (where Serwist compiles `sw.js`) and `scripts/**`.
2. **React 19 Compiler Violations:** Next.js 16 enforces strict React 19 rules:
   - In `src/components/ui1/empty-state.tsx:40:14`, component `Illustration` is declared inside the `EmptyState` function body.
   - In `src/components/ui1/navigation-bar.tsx:83:65`, `anchorRef.current?.getBoundingClientRect()` is read during JSX rendering to compute inline styles.
   - In `src/features/lists/components/lists-view.tsx:109:21`, `!isDragging.current` is read directly in the JSX className evaluation.
3. **Entities and Banned Comments:** Unescaped single quotes (`'`) instead of `&apos;`, explicit `any` types in catch blocks, and banned `@ts-ignore` comments.

---

### 6.2 Test Suite Status (Coverage: 0%)

- **Automated Test Runners:** None configured (`package.json` contains no `"test"` script).
- **Test Files:** Exactly **0 test files** exist in the repository (`find src -name "*test*" -o -name "*spec*"` returns 0 results).
- **Impact:** Any changes to database queries, RLS policies, or authentication flows risk undetected regressions. A testing framework (such as Vitest + React Testing Library) is urgently required.

---

### 6.3 Security Vulnerabilities (`pnpm audit`)

Running `pnpm audit` reports **104 vulnerabilities (7 low, 35 moderate, 57 high, 5 critical)**.

#### Critical Vulnerabilities:
1. **`next` (`16.1.4` installed, patched in `>=16.4.1`):**
   - `GHSA-673q-mjm6-r5xr`: Next.js Unauthenticated Remote Code Execution in `use cache` functions returning typed arrays.
   - `GHSA-2464-fhr4-w9xw`: Next.js Unauthenticated Remote Code Execution on windows-hosted servers.
   - **Mitigation:** Upgrade `next` to `16.4.3` (or latest stable).
2. **`tar` via `supabase` CLI (`<=7.5.18` installed, patched in `>=7.5.19`):**
   - `GHSA-23hp-3jrh-7fpw`: `node-tar` Decompression/parse Denial of Service via unlimited input.
   - **Mitigation:** Update `supabase` dev dependency to latest (`^2.122.0`).

---

## 7. Audit Conclusion & Baseline Verdict

The Khaana codebase possesses a strong, modern technical foundation:
- Next.js 16 App Router, React 19, Tailwind CSS v4, and Serwist PWA compile successfully.
- The 23-component custom `ui1` design system provides a polished, responsive mobile-first aesthetic with zero remaining shadcn dependencies.
- The core V2 database schema migrations (`households`, `users`, `dishes`, `weekly_plans`, `meal_slots`, `meal_components`, `telegram_bindings`) are well-formed and verified.

However, restart of active development requires resolving the **hybrid state**:
1. Clean up dead V1 code, obsolete scripts, redundant dependencies, and stray migrations.
2. Resolve ESLint violations and ignore generated PWA artifacts to restore a green lint baseline.
3. Patch critical security vulnerabilities in Next.js and Supabase CLI.
4. Establish the missing database migrations (`invites`, seed catalog, and `lists`).
5. Proceed to Phase 2 to rebuild the PWA screens for dishes CRUD and the meal slot component composition model.
