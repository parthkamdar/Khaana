# Khaana V2.0 — Structured Roadmap & Effort Estimation

> **Document Version:** 1.0  
> **Date:** October 30, 2026  
> **Target Branch:** `v2-pivot`  
> **Authoritative Specification:** Notion PRD `3cc8c80ae453802eb2b7d3e801fcc5b2` / `docs/Khaana_PRD.md`  
> **Fulfills Requirement:** R2 (Roadmap and Work Estimation)

---

## 1. Executive Overview & Development Strategy

### 1.1 Mission & Value Delivery
The goal of Khaana V2 is to deliver an **effortless meal autopilot** for urban Indian households. Unlike V1, which suffered from deferred value and manual authoring fatigue, V2 prioritizes immediate utility from Day 1:
1. **Zero-Friction Bootstrap:** Cold-start seed dish picker lets new households select their staple meals in 60 seconds.
2. **One-Tap Weekly Maintenance:** Saturday automated cloning presents next week pre-filled; confirming takes one tap.
3. **Proactive Mobile Trigger:** Daily push notifications via Telegram prompt nightly review with direct deep links to swap components.

### 1.2 Estimation Methodology & Calibration
- **Unit of Estimation:** Developer Hours and Developer Days (1 Developer Day = 7 productive engineering hours).
- **Scope Breakdown:** For every phase and feature, effort is categorized across:
  - **FE (Frontend):** UI screens, React components, state hooks, styling, Serwist PWA integration.
  - **BE (Backend / Database):** PostgreSQL migrations, RLS policies, RPC functions, API routes, cron triggers.
  - **INT (Integration / DevOps):** Telegram Bot API, Vercel cron, Supabase storage, build tooling.
  - **TEST (Testing & QA):** Unit tests, integration tests, E2E user flow verification.
- **Velocity Assumption:** Assumes a senior full-stack TypeScript engineer familiar with Next.js App Router, Supabase, and Tailwind CSS.

---

## 2. Phase-by-Phase Roadmap

```mermaid
gantt
    title Khaana V2 Restart Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 0: Chassis & Hygiene
    Chassis Cleanup & Lint Fixes    :p0, 2026-11-02, 3d
    section Phase 1: Database & Seed
    Invites & Lists Migrations     :p1a, after p0, 2d
    Curated Seed Dish Catalog       :p1b, after p0, 2d
    section Phase 2: PWA Rebuild
    Dishes Pool CRUD                :p2a, after p1b, 4d
    Meal Slot Component Editor      :p2b, after p2a, 4d
    Mon-Sat Weekly Plan Views       :p2c, after p2b, 4d
    Cold-Start Seed Dish Picker     :p2d, after p2c, 2d
    section Phase 3: Telegram & Push
    Bot Setup & /start Handshake    :p3a, after p2d, 3d
    Saturday Clone Cron & Nudge     :p3b, after p3a, 3d
    Nightly Meal Nudge & Deep Link  :p3c, after p3b, 3d
    section Phase 4: QA & Rollout
    Vitest Suite & E2E Validation   :p4a, after p3c, 4d
    PWA Hardening & Prod Deployment :p4b, after p4a, 3d
```

---

## Phase 0: Chassis Cleanup, Dependency Hardening & Lint Cleanliness

### Objective
Establish a pristine, secure, and warning-free engineering baseline. Eliminate dead V1 code, obsolete scripts, redundant dependencies, and fix all 34 ESLint errors.

---

### Feature 0.1: Build & Config Hardening
- **User Story:** As a developer, I need build tooling and lint configs that ignore generated artifacts and patch known security vulnerabilities, so that CI/CD runs reliably without false positives.
- **Acceptance Criteria:**
  - `eslint.config.mjs` updated to include `public/**` and `scripts/**` in `globalIgnores`.
  - Next.js upgraded from `16.1.4` to `>=16.4.3`, eliminating critical CVEs (GHSA-673q-mjm6-r5xr, GHSA-2464-fhr4-w9xw).
  - `supabase` CLI dev dependency updated to `>=2.122.0`, resolving `tar` DoS advisory.
  - Redundant dependencies removed from `package.json`: `canvas`, `@material-symbols/svg-400`, `@svgr/webpack`.
  - Webpack SVGR custom rule removed from `next.config.ts`.
- **Technical Dependencies & Data Flow:**
  - `pnpm update next@16.4.3 supabase@latest`.
  - `eslint.config.mjs` configures flat config ignores.
- **Effort Estimation:**
  - FE: 2h | BE: 1h | INT: 2h | TEST: 2h | **Total: 7h (1.0 Dev Day)**

---

### Feature 0.2: Dead Code & Asset Deletion
- **User Story:** As a maintainer, I want all obsolete V1 files and boilerplate removed, so the codebase contains zero misleading artifacts.
- **Acceptance Criteria:**
  - `package-lock.json` and `components.json` deleted.
  - Stray migration `src/lib/supabase/migrations/20260126_init_schema.sql` deleted.
  - Obsolete test scripts deleted: `scripts/verify-phase1.ts`, `scripts/verify-migration.ts`, `scripts/count-recipes.ts`.
  - Obsolete build scripts deleted: `scripts/generate-icons.js`, `scripts/inline-icons.js`.
  - Default Next.js boilerplate SVGs deleted: `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`.
  - `README.md` and `Agents.md` updated to remove broken links and document V2 architecture.
- **Technical Dependencies & Data Flow:**
  - File deletions via git rm.
- **Effort Estimation:**
  - FE: 1h | BE: 1h | INT: 1h | TEST: 1h | **Total: 4h (0.6 Dev Days)**

---

### Feature 0.3: React 19 Lint & Hook Refactor
- **User Story:** As a developer, I need all active UI components and pages to comply with strict React 19 compiler rules, so that `pnpm lint` exits with code 0.
- **Acceptance Criteria:**
  - `src/components/ui1/empty-state.tsx`: Lift `Illustration` component definition outside the `EmptyState` render function.
  - `src/components/ui1/navigation-bar.tsx`: Refactor `anchorRef.current?.getBoundingClientRect()` out of inline JSX styles into a `useEffect` or state hook.
  - `src/features/lists/components/lists-view.tsx`, `list-detail.tsx`, `list-sheet.tsx`: Refactor `isDragging.current` ref reads during JSX render to local state.
  - Fix unescaped entities (`&apos;`) and replace explicit `any` / `@ts-ignore` in `src/app/forgot-password/`, `login/`, `offline/`, `reset-password/`, `signup/`, `invite/`.
  - `pnpm lint` passes with **0 errors**.
- **Technical Dependencies & Data Flow:**
  - React 19 hooks discipline.
- **Effort Estimation:**
  - FE: 6h | BE: 0h | INT: 0h | TEST: 2h | **Total: 8h (1.1 Dev Days)**

---

## Phase 1: Database Schema Completion & Seed Data

### Objective
Complete the database schema on Supabase, unbreak partner invites, resolve the Lists domain, curate the ~50–100 dish seed catalog, and align TypeScript type definitions.

---

### Feature 1.1: Invites Schema & RPC Migration
- **User Story:** As a household creator, I want to invite my partner via an email/token link, so that both of us share the same weekly meal schedule.
- **Acceptance Criteria:**
  - Create migration `supabase/migrations/20260830000006_v2_invites.sql`:
    - Table `invites` (`id UUID PRIMARY KEY`, `household_id UUID REFERENCES households ON DELETE CASCADE`, `email TEXT NOT NULL`, `token TEXT UNIQUE NOT NULL`, `status TEXT CHECK (status IN ('pending', 'accepted', 'expired'))`, `created_at TIMESTAMPTZ`, `expires_at TIMESTAMPTZ`).
    - RLS policy: household members can view and insert invites for their `household_id`.
    - RPC function `get_invite_details(token_param TEXT)` with `SECURITY DEFINER` allowing unauthenticated invite validation on `/invite/[token]`.
    - RPC function `accept_household_invite(token_param TEXT, user_id UUID)` updating user `household_id` and setting status to `accepted`.
  - Signup step 3 and `/invite/[token]/page.tsx` execute without database schema errors.
- **Technical Dependencies & Data Flow:**
  - Supabase Auth + Postgres RLS.
- **Effort Estimation:**
  - FE: 3h | BE: 4h | INT: 1h | TEST: 2h | **Total: 10h (1.4 Dev Days)**

---

### Feature 1.2: Lists Domain Resolution (Migration)
- **User Story:** As a household member, I want to maintain shared checklists (e.g. pantry staples, household chores), so that shared tasks stay synchronized.
- **Acceptance Criteria:**
  - Product decision confirmed: Retain Lists as general household checklists for V0 (per PRD §3).
  - Create migration `supabase/migrations/20260830000007_v2_lists.sql`:
    - Table `lists` (`id UUID PRIMARY KEY`, `household_id UUID REFERENCES households ON DELETE CASCADE`, `name TEXT NOT NULL`, `color TEXT`, `icon TEXT`, `position INT`, `created_at TIMESTAMPTZ`).
    - Table `items` (`id UUID PRIMARY KEY`, `list_id UUID REFERENCES lists ON DELETE CASCADE`, `text TEXT NOT NULL`, `completed BOOLEAN DEFAULT false`, `position INT`, `created_at TIMESTAMPTZ`).
    - RLS policies restricting read/write to the user's `household_id`.
  - Frontend routes `/lists` and `/lists/[id]` function seamlessly against the live database.
- **Technical Dependencies & Data Flow:**
  - `src/features/lists/hooks/use-lists.ts` and `use-items.ts`.
- **Effort Estimation:**
  - FE: 2h | BE: 3h | INT: 1h | TEST: 2h | **Total: 8h (1.1 Dev Days)**

---

### Feature 1.3: Curated Indian Dish Catalog Seed
- **User Story:** As a newly onboarded household, I want a pre-curated catalog of classic Indian dishes categorized by type, so that I can bootstrap my meal plan immediately without typing dish names from scratch.
- **Acceptance Criteria:**
  - Create static data catalog `src/lib/data/curated-dishes.ts` (and companion SQL seed):
    - Contains 80–100 classic Indian household dishes categorized into:
      - `curry`: Paneer Butter Masala, Palak Paneer, Aloo Gobi, Chole, Rajma, Bhindi Masala, Baingan Bharta, Matar Mushroom, Kadai Chicken, etc.
      - `dal`: Dal Tadka, Dal Makhani, Sambhar, Rasam, Moong Dal, Chana Dal, Toor Dal Fry, Panchmel Dal.
      - `bread`: Roti (Phulka), Paratha, Aloo Paratha, Methi Paratha, Poori, Thepla, Naan.
      - `rice`: Steamed Basmati Rice, Jeera Rice, Curd Rice, Khichdi, Veg Pulao, Lemon Rice, Biryani.
      - `other`: Dosa, Idli, Upma, Poha, Raita, Green Salad, Chaas, Sprouts.
    - Each entry contains: `name`, `type`, and an optional brief Indian kitchen description.
  - Utility function `seedHouseholdDishes(householdId, dishNames[])` bulk-inserting selections into the `dishes` table.
- **Technical Dependencies & Data Flow:**
  - Static JSON/TS asset consumed by onboarding seed picker.
- **Effort Estimation:**
  - FE: 3h | BE: 3h | INT: 0h | TEST: 2h | **Total: 8h (1.1 Dev Days)**

---

### Feature 1.4: Database Types Generation & Alignment
- **User Story:** As a developer, I want strongly typed TypeScript definitions generated directly from the V2 Supabase schema, so that all queries and mutations are type-safe.
- **Acceptance Criteria:**
  - Run Supabase CLI type generation against the fresh schema.
  - Update `src/lib/supabase/types.ts` with V2 tables (`households`, `users`, `dishes`, `weekly_plans`, `meal_slots`, `meal_components`, `telegram_bindings`, `invites`, `lists`, `items`).
  - Completely purge legacy types (`ingredients`, `recipe_ingredients`, `meal_dishes`, `tags`, `recipe_tags`).
- **Technical Dependencies & Data Flow:**
  - `supabase gen types typescript`.
- **Effort Estimation:**
  - FE: 2h | BE: 2h | INT: 0h | TEST: 1h | **Total: 5h (0.7 Dev Days)**

---

## Phase 2: PWA Core Screen Rebuild (The Core Experience)

### Objective
Replace legacy V1 recipes and menu code with the V2 Dishes Pool CRUD and the Mon–Sat Meal Composition Model. Deliver the complete 8-screen inventory specified in `Khaana_PRD.md`.

---

### Feature 2.1: Dishes Pool Management & CRUD
- **User Story:** As a household planner, I want to browse, search, create, and edit our household's dish pool with category chips and rich-text notes, so that we have an organized collection of meals we cook.
- **Acceptance Criteria:**
  - Create feature package `src/features/dishes/`:
    - `use-dishes.ts`: React Query hooks for fetching, creating, updating, deleting dishes from `dishes` table.
  - Screen `/dishes` (and `/recipes` route redirect):
    - Search input filtering dishes by name.
    - Filter chips for types: `All`, `Curry`, `Dal`, `Bread`, `Rice`, `Other`.
    - List of `DishCard` items showing dish image, name, and type badge.
    - Floating action button / header button: "+ Add Dish".
  - Screen `/dishes/new` and `/dishes/[id]/edit`:
    - Name field (required).
    - Type selector chips (optional).
    - Description field utilizing `RichTextEditor` (Tiptap HTML, optional).
    - Image upload with client-side compression (`browser-image-compression`) and Supabase Storage upload.
  - Screen `/dishes/[id]`:
    - Header with dish name, type badge, hero image.
    - Rendered HTML description.
    - "Edit" and "Delete" actions (with delete confirmation dialog preventing deletion if dish is referenced in active meal plans).
- **Technical Dependencies & Data Flow:**
  - Supabase `dishes` table, `ui1/dish-card`, `ui1/chip`, `rich-text-editor`.
- **Effort Estimation:**
  - FE: 10h | BE: 3h | INT: 2h | TEST: 3h | **Total: 18h (2.6 Dev Days)**

---

### Feature 2.2: Meal Slot Component Editor
- **User Story:** As a user planning Wednesday dinner, I want an interactive bottom sheet to add, remove, and reorder independent components (e.g. Roti + Dal + Bhindi) with optional quantity notes, so that my meal plan matches real Indian cooking.
- **Acceptance Criteria:**
  - Interactive `BottomSheet` triggered by tapping any meal slot in the Weekly Plan view.
  - Header displaying Slot Title (e.g. "Wednesday Dinner").
  - List of assigned `meal_components` ordered by `position`:
    - Dish name and type chip.
    - Editable free-text `quantity_text` field (e.g. "5 rotis", "1 bowl") — never parsed or converted to grams.
    - Drag-handle or up/down controls to reorder components (updating `position` integer).
    - "Delete" button removing component from slot.
  - "+ Add Component" button:
    - Opens searchable dish picker sheet with type filter chips.
    - Selecting an existing dish immediately creates `meal_components` row linked to `meal_slot_id`.
  - Optimistic UI updates with instant feedback via React Query mutations.
- **Technical Dependencies & Data Flow:**
  - `meal_components` table joined to `dishes`, `BottomSheet` component.
- **Effort Estimation:**
  - FE: 12h | BE: 4h | INT: 1h | TEST: 3h | **Total: 20h (2.9 Dev Days)**

---

### Feature 2.3: Inline Dish Creation inside Slot Editor
- **User Story:** As a user building a meal slot, when I search for a dish that isn't in our pool yet, I want to create it inline without leaving the slot editor, so that my planning flow is uninterrupted.
- **Acceptance Criteria:**
  - Inside the dish picker modal, when search query yields no matches (or at the bottom of results), show "Create new dish: '[query]'".
  - Tapping opens a minimal inline dish form (name pre-populated with search query; optional type chips).
  - On save: in a single transaction/mutation:
    1. Inserts dish into `dishes` table with `household_id`.
    2. Inserts `meal_components` row linking the new `dish_id` to the active `meal_slot_id`.
  - Component appears immediately in the slot editor list.
- **Technical Dependencies & Data Flow:**
  - Supabase client mutation, React Query invalidation.
- **Effort Estimation:**
  - FE: 6h | BE: 2h | INT: 1h | TEST: 2h | **Total: 11h (1.6 Dev Days)**

---

### Feature 2.4: Mon–Sat Weekly Plan Views (Filled & Empty)
- **User Story:** As a household planner, I want to view our 6-day meal plan (Mon–Sat, Lunch & Dinner) with clear empty and filled states, so that I can see the entire week at a glance.
- **Acceptance Criteria:**
  - Screen `/menu` (and root `/`):
    - Week date range header (`WeekNavigator`) showing current Monday–Saturday dates.
    - Horizontal day selector tabs: `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat` (no Sunday — Sunday is cook off-day/dining out).
    - For selected day: Lunch section and Dinner section (`MealSection`).
    - Filled State: Cards displaying ordered components (`dish.name` + optional `quantity_text`). Tapping a slot opens Feature 2.2 Component Editor.
    - Empty State (when current week has no plan or empty slots):
      - Clear call-to-action cards:
        - "Copy Last Week's Plan" (duplicates previous week's slots & components into current week).
        - "Start from Seed List" (opens Feature 2.5 Seed Picker).
    - Plan status confirmation button: "Finalize Week" (records status or logs confirmation timestamp).
- **Technical Dependencies & Data Flow:**
  - `weekly_plans`, `meal_slots`, `meal_components` joined to `dishes`.
- **Effort Estimation:**
  - FE: 12h | BE: 4h | INT: 1h | TEST: 3h | **Total: 20h (2.9 Dev Days)**

---

### Feature 2.5: Cold-Start Seed Dish Picker Onboarding
- **User Story:** As a brand-new household opening Khaana for the first time, I want to pick our favourite dishes from a curated Indian menu, so that we can create our first week in under 2 minutes.
- **Acceptance Criteria:**
  - Screen `/onboarding/seed-picker`:
    - Automatically triggered when a household has 0 dishes in their pool.
    - Renders ~80 curated Indian dishes from Feature 1.3 grouped into sections (`Curries`, `Dals`, `Breads`, `Rice`, `Others`).
    - Multi-select cards/checkboxes with counter ("14 dishes selected").
    - "Add to My Dishes" CTA button.
  - On confirm:
    1. Bulk-inserts selections into `dishes` table.
    2. Initializes blank `weekly_plans` record for current week with 12 `meal_slots` (Mon–Sat, Lunch/Dinner).
    3. Redirects directly to `/menu`.
- **Technical Dependencies & Data Flow:**
  - Feature 1.3 seed catalog, Supabase bulk insert.
- **Effort Estimation:**
  - FE: 6h | BE: 2h | INT: 1h | TEST: 2h | **Total: 11h (1.6 Dev Days)**

---

### Feature 2.6: Profile & Household Management Screen
- **User Story:** As a household user, I want a dedicated Profile screen showing household details and Telegram bot connection status, so that I can configure partner integrations and log out.
- **Acceptance Criteria:**
  - Screen `/profile`:
    - Household Name, Member List (emails & names).
    - Invite partner link generator (using Feature 1.1).
    - Telegram Connection Status Card:
      - If connected: Shows green badge "Connected to [Chat Title]" with "Disconnect" button.
      - If disconnected: Shows "Connect Telegram" with step-by-step setup guide and deep link to `@KhaanaBot`.
    - Logout button with confirmation modal.
  - 4th tab in `NavigationBar` routes to `/profile`.
- **Technical Dependencies & Data Flow:**
  - `telegram_bindings`, `households`, `users`.
- **Effort Estimation:**
  - FE: 6h | BE: 2h | INT: 2h | TEST: 2h | **Total: 12h (1.7 Dev Days)**

---

## Phase 3: Telegram Bot & Scheduled Nudges

### Objective
Build the proactive push loop. Register the Telegram bot, implement the `/start` handshake to bind household groups, and configure scheduled cron jobs for Saturday warm-start planning and nightly keep/swap meal nudges.

---

### Feature 3.1: Telegram Bot Registration & Webhook API
- **User Story:** As an engineer, I need a secure Next.js API webhook endpoint to process incoming Telegram bot updates and commands.
- **Acceptance Criteria:**
  - Bot registered via Telegram BotFather (`@KhaanaBot`), bot token stored in `.env.local` / Vercel secrets (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`).
  - Next.js API route created at `src/app/api/telegram/webhook/route.ts`:
    - Validates `X-Telegram-Bot-Api-Secret-Token` header on incoming requests.
    - Dispatches commands (`/start`, `/help`, `/status`) to dedicated handlers.
    - Returns HTTP 200 promptly to avoid Telegram delivery retries.
- **Technical Dependencies & Data Flow:**
  - Next.js Route Handler, Telegram Bot API.
- **Effort Estimation:**
  - FE: 0h | BE: 4h | INT: 3h | TEST: 2h | **Total: 9h (1.3 Dev Days)**

---

### Feature 3.2: `/start <token>` Handshake & Household Group Pairing
- **User Story:** As a household couple, we want to add the Khaana bot to our shared Telegram group and send a setup command, so that the bot knows which household to notify.
- **Acceptance Criteria:**
  - On `/profile`, user taps "Connect Telegram", which generates a unique pairing token tied to their `household_id` and provides a link `t.me/KhaanaBot?startgroup=<token>`.
  - User adds bot to household group; bot receives `/start <token>`.
  - Webhook resolves `token` to `household_id`, captures `chat_id` and chat `title`.
  - Upserts into `telegram_bindings (household_id, chat_id)`.
  - Bot posts confirmation message in group: *"🥗 Khaana connected to [Household Name]! We'll push your weekly meal plans here every Saturday and nightly meal reviews."*
  - Profile screen updates connection status to "Connected".
- **Technical Dependencies & Data Flow:**
  - `telegram_bindings`, Telegram Bot API `sendMessage`.
- **Effort Estimation:**
  - FE: 3h | BE: 4h | INT: 3h | TEST: 2h | **Total: 12h (1.7 Dev Days)**

---

### Feature 3.3: Saturday Warm-Start Plan Cloning Cron & Push Nudge
- **User Story:** As a busy household, I want Khaana to automatically clone last week's meal plan into next week every Saturday evening and send a Telegram nudge, so that we don't have to author our week from scratch.
- **Acceptance Criteria:**
  - API endpoint `src/app/api/cron/saturday-nudge/route.ts` secured with `CRON_SECRET`.
  - Triggered every Saturday at 18:00 IST (12:30 UTC) via Vercel Cron (`vercel.json`).
  - For each household with an active `telegram_bindings` record:
    1. Fetches current week's plan (`weekly_plans`).
    2. If plan exists: checks if next week's plan (next Monday) already exists; if not, clones all 12 `meal_slots` and `meal_components` into a new `weekly_plans` record.
    3. If no prior plan exists: sends cold-start bootstrap prompt with button linking to `/onboarding/seed-picker`.
    4. Formats Telegram message:
       ```text
       🥗 Next Week's Meal Plan is Ready!
       We've copied this week's meals for Mon–Sat.
       Review or swap dishes in 30 seconds:
       ```
    5. Includes inline URL button: `[ Review Plan in Khaana ]` pointing to `https://khaana.app/menu?week=<next_monday>`.
- **Technical Dependencies & Data Flow:**
  - Vercel Cron, Supabase RPC / Transaction, Telegram Bot API.
- **Effort Estimation:**
  - FE: 1h | BE: 6h | INT: 4h | TEST: 3h | **Total: 14h (2.0 Dev Days)**

---

### Feature 3.4: Nightly Meal Push Nudge & Deep Linking
- **User Story:** As a household, I want a message every evening showing tomorrow's lunch and dinner dishes with a direct swap button, so that we know what to tell our cook or swap dishes if plans change.
- **Acceptance Criteria:**
  - API endpoint `src/app/api/cron/nightly-nudge/route.ts` secured with `CRON_SECRET`.
  - Triggered nightly at 20:30 IST (15:00 UTC) via Vercel Cron.
  - For each household with `telegram_bindings`:
    1. Calculates tomorrow's day index (0=Mon to 5=Sat). If tomorrow is Sunday, defaults to Monday's meals or sends a skip message.
    2. Fetches tomorrow's lunch and dinner `meal_components`.
    3. Formats Telegram message:
       ```text
       🍲 Tomorrow's Meals (Wednesday):
       • Lunch: Bhindi Masala, Dal Tadka, Phulkas (5)
       • Dinner: Paneer Butter Masala, Jeera Rice
       
       Keeping this? No action needed!
       Need changes? Tap below to edit in 10 seconds.
       ```
    4. Includes inline button: `[ Edit Tomorrow's Meals ]` pointing to `https://khaana.app/menu?day=<tomorrow_day>&slot=<slot_id>`.
- **Technical Dependencies & Data Flow:**
  - Vercel Cron, Supabase query, Telegram Bot API.
- **Effort Estimation:**
  - FE: 1h | BE: 5h | INT: 3h | TEST: 3h | **Total: 12h (1.7 Dev Days)**

---

### Feature 3.5: PWA Deep Linking & Auth Preservation Middleware
- **User Story:** As a user tapping a Telegram nudge button, I want the PWA to open directly to the target slot editor, and if I need to log in, preserve my destination after login.
- **Acceptance Criteria:**
  - `src/middleware.ts` inspects target URL and search params (e.g. `?day=2&slotId=...`).
  - If user session is unauthenticated: stores redirect path in secure cookie `auth_redirect` and redirects to `/login`.
  - Upon successful auth callback/login, user is redirected directly to the preserved target URL.
  - `/menu` page reads URL search parameters on mount; if `slotId` or `day` is present, automatically opens Feature 2.2 Component Editor for that slot.
- **Technical Dependencies & Data Flow:**
  - Next.js Middleware, Supabase SSR cookies, Client state URL sync.
- **Effort Estimation:**
  - FE: 4h | BE: 2h | INT: 1h | TEST: 2h | **Total: 9h (1.3 Dev Days)**

---

## Phase 4: Testing, Performance & Production Rollout

### Objective
Implement comprehensive automated tests, validate offline PWA resilience, optimize web performance, and execute production deployment on Vercel and Supabase.

---

### Feature 4.1: Automated Test Suite Setup
- **User Story:** As an engineering team, we need an automated test runner configured in `package.json`, so that tests run on every commit and pull request.
- **Acceptance Criteria:**
  - Install Vitest `^3.x`, `@testing-library/react`, `@testing-library/jest-dom`, and `msw` (Mock Service Worker).
  - Add `vitest.config.ts` configuring React 19 test environment and path aliases (`@/*`).
  - Add scripts to `package.json`:
    - `"test": "vitest run"`
    - `"test:watch": "vitest"`
    - `"test:coverage": "vitest run --coverage"`
  - Verify `pnpm test` executes cleanly.
- **Technical Dependencies & Data Flow:**
  - Vitest test runner.
- **Effort Estimation:**
  - FE: 2h | BE: 1h | INT: 2h | TEST: 2h | **Total: 7h (1.0 Dev Day)**

---

### Feature 4.2: Domain Unit & Integration Tests
- **User Story:** As a developer, I want unit and integration tests covering the core domain logic (RLS policies, meal cloning, dish CRUD, Telegram webhook), so that regressions are prevented.
- **Acceptance Criteria:**
  - Unit tests for:
    - Warm-start cloning logic (duplicating slots and components while preserving positions).
    - Sunday/Monday boundary date calculations.
    - Seed dish data validation.
  - Component tests for:
    - `MealSlot` component rendering and quantity updates.
    - `DishCard` rendering and type badge formatting.
    - `EmptyState` and `NavigationBar` navigation.
  - Integration tests for Telegram webhook command parsing and secret token validation.
  - Code coverage reaches **>80%** on business domain logic.
- **Technical Dependencies & Data Flow:**
  - Vitest, Mock Service Worker.
- **Effort Estimation:**
  - FE: 4h | BE: 4h | INT: 2h | TEST: 6h | **Total: 16h (2.3 Dev Days)**

---

### Feature 4.3: End-to-End User Flow Tests (Playwright)
- **User Story:** As a QA engineer, I want automated E2E tests validating critical user journeys, so that production releases are verified against real browser behaviors.
- **Acceptance Criteria:**
  - Setup Playwright with mobile viewport configuration (Pixel 7 / Android mobile).
  - Test Case 1 (Cold Start): New user registers $\to$ chooses 10 dishes from seed picker $\to$ views populated dishes list $\to$ assigns dishes to Monday lunch.
  - Test Case 2 (Warm Start): Saturday cron trigger simulation $\to$ verifies cloned plan $\to$ swaps Tuesday dinner component.
  - Test Case 3 (Deep Link): Unauthenticated access to `?day=3` $\to$ logs in $\to$ lands with Wednesday slot editor open.
- **Technical Dependencies & Data Flow:**
  - Playwright mobile runner.
- **Effort Estimation:**
  - FE: 2h | BE: 2h | INT: 2h | TEST: 8h | **Total: 14h (2.0 Dev Days)**

---

### Feature 4.4: PWA Offline Hardening & Performance Optimization
- **User Story:** As a mobile user in a low-connectivity kitchen environment, I want the PWA to load instantly and work offline, so that I can check our meal plan even without active internet.
- **Acceptance Criteria:**
  - Serwist service worker configured with stale-while-revalidate strategy for `/menu` and `/dishes`.
  - Cache static icon assets and Quicksand web fonts.
  - Verify Lighthouse PWA audit score $\ge 90$ and Core Web Vitals (LCP $< 2.0s$, INP $< 200ms$).
  - Offline fallback screen (`/offline`) verified when network is disconnected.
- **Technical Dependencies & Data Flow:**
  - Serwist `@serwist/next`, Next.js Cache-Control.
- **Effort Estimation:**
  - FE: 5h | BE: 1h | INT: 2h | TEST: 2h | **Total: 10h (1.4 Dev Days)**

---

### Feature 4.5: Production Deployment & Live Verification
- **User Story:** As a product owner, I want Khaana V2 deployed to production on Vercel and Supabase, so that live households can begin using the meal autopilot.
- **Acceptance Criteria:**
  - Supabase production migrations applied cleanly.
  - Vercel production project configured with environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, `CRON_SECRET`).
  - Vercel Cron jobs scheduled and verified in Vercel dashboard.
  - Live Telegram bot webhook registered with `setWebhook` API.
  - End-to-end smoke test passed on live production URL.
- **Technical Dependencies & Data Flow:**
  - Vercel CLI, Supabase CLI, Telegram Bot API.
- **Effort Estimation:**
  - FE: 1h | BE: 2h | INT: 4h | TEST: 3h | **Total: 10h (1.4 Dev Days)**

---

## 3. Comprehensive Work Estimation Summary Matrix

| Phase | Feature Name | FE (h) | BE (h) | INT (h) | TEST (h) | Total (h) | Dev Days |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Phase 0** | **Chassis Cleanup, Hardening & Lint Cleanliness** | | | | | | |
| 0.1 | Build & Config Hardening (ESLint, Next.js RCE patch, dead packages) | 2 | 1 | 2 | 2 | 7 | 1.0 |
| 0.2 | Dead Code & Asset Deletion (Scripts, migrations, package-lock) | 1 | 1 | 1 | 1 | 4 | 0.6 |
| 0.3 | React 19 Lint & Hook Refactor (ui1, lists, auth entities) | 6 | 0 | 0 | 2 | 8 | 1.1 |
| *Subtotal Phase 0* | | *9* | *2* | *3* | *5* | *19* | *2.7* |
| **Phase 1** | **Database Schema Completion & Seed Data** | | | | | | |
| 1.1 | Invites Schema & RPC Migration (Unbreak partner invites) | 3 | 4 | 1 | 2 | 10 | 1.4 |
| 1.2 | Lists Domain Resolution (Create V2 checklists migration) | 2 | 3 | 1 | 2 | 8 | 1.1 |
| 1.3 | Curated Indian Dish Catalog Seed (~80–100 dishes by type) | 3 | 3 | 0 | 2 | 8 | 1.1 |
| 1.4 | Database Types Generation & Alignment (V2 types.ts) | 2 | 2 | 0 | 1 | 5 | 0.7 |
| *Subtotal Phase 1* | | *10* | *12* | *2* | *7* | *31* | *4.4* |
| **Phase 2** | **PWA Core Screen Rebuild (The Core Experience)** | | | | | | |
| 2.1 | Dishes Pool Management & CRUD (List, filter chips, Tiptap, image) | 10 | 3 | 2 | 3 | 18 | 2.6 |
| 2.2 | Meal Slot Component Editor (Bottom sheet, drag reorder, quantity) | 12 | 4 | 1 | 3 | 20 | 2.9 |
| 2.3 | Inline Dish Creation inside Slot Editor (Instant search & assign) | 6 | 2 | 1 | 2 | 11 | 1.6 |
| 2.4 | Mon–Sat Weekly Plan Views (Filled & empty, copy last week CTA) | 12 | 4 | 1 | 3 | 20 | 2.9 |
| 2.5 | Cold-Start Seed Dish Picker Onboarding (Bootstrap flow) | 6 | 2 | 1 | 2 | 11 | 1.6 |
| 2.6 | Profile & Household Management Screen (Telegram card, invites) | 6 | 2 | 2 | 2 | 12 | 1.7 |
| *Subtotal Phase 2* | | *52* | *17* | *8* | *15* | *92* | *13.1* |
| **Phase 3** | **Telegram Bot & Scheduled Nudges** | | | | | | |
| 3.1 | Telegram Bot Registration & Webhook API (/api/telegram/webhook) | 0 | 4 | 3 | 2 | 9 | 1.3 |
| 3.2 | /start <token> Handshake & Household Group Pairing | 3 | 4 | 3 | 2 | 12 | 1.7 |
| 3.3 | Saturday Warm-Start Plan Cloning Cron & Push Nudge | 1 | 6 | 4 | 3 | 14 | 2.0 |
| 3.4 | Nightly Meal Push Nudge & Deep Linking | 1 | 5 | 3 | 3 | 12 | 1.7 |
| 3.5 | PWA Deep Linking & Auth Preservation Middleware | 4 | 2 | 1 | 2 | 9 | 1.3 |
| *Subtotal Phase 3* | | *9* | *21* | *14* | *12* | *56* | *8.0* |
| **Phase 4** | **Testing, Performance & Production Rollout** | | | | | | |
| 4.1 | Automated Test Suite Setup (Vitest + React Testing Library) | 2 | 1 | 2 | 2 | 7 | 1.0 |
| 4.2 | Domain Unit & Integration Tests (>80% domain coverage) | 4 | 4 | 2 | 6 | 16 | 2.3 |
| 4.3 | End-to-End User Flow Tests (Playwright mobile flows) | 2 | 2 | 2 | 8 | 14 | 2.0 |
| 4.4 | PWA Offline Hardening & Performance Optimization (Serwist, CWV) | 5 | 1 | 2 | 2 | 10 | 1.4 |
| 4.5 | Production Deployment & Live Verification (Vercel + Supabase) | 1 | 2 | 4 | 3 | 10 | 1.4 |
| *Subtotal Phase 4* | | *14* | *10* | *12* | *21* | *57* | *8.1* |
| **TOTAL** | **Khaana V2 Complete Implementation** | **94h** | **62h** | **39h** | **60h** | **255h** | **36.4 Dev Days** |

### Rollup Breakdown:
- **Frontend (FE):** 94 Hours (36.9%)
- **Backend / Database (BE):** 62 Hours (24.3%)
- **Integration & DevOps (INT):** 39 Hours (15.3%)
- **Testing & QA (TEST):** 60 Hours (23.5%)
- **Total Project Effort:** **255 Hours (~36.4 Developer Days / ~7.3 Engineering Weeks)**

---

## 4. Comprehensive Risk Register & Mitigation Strategy

| Risk ID | Category | Risk Description | Prob. | Impact | Mitigation Strategy | Contingency Plan |
|---|---|---|:---:|:---:|---|---|
| **R-01** | Technical / Security | Next.js 16.1.4 contains 2 critical unauthenticated Remote Code Execution CVEs. | **High** | **Critical** | Upgrade Next.js to `>=16.4.3` in Phase 0 before writing application code. Run `pnpm audit` in CI to guard dependencies. | If upgrade introduces breaking changes with SVGR, eliminate `@svgr/webpack` since all icons are already inlined in `icons.tsx`. |
| **R-02** | Architecture / Schema | Attempting to regenerate `types.ts` breaks compilation because legacy screens (`recipes`, `menu`) still query V1 tables. | **High** | **High** | Maintain `types.ts` shim during Phase 0 and Phase 1. Regenerate `types.ts` from V2 schema only as Phase 2 replaces each feature module with V2 data queries. | Keep dual type namespaces (`DatabaseV2` vs `DatabaseLegacy`) temporarily during Phase 2 development. |
| **R-03** | Reliability / Integration | Vercel Cron jobs might exceed maximum function timeout on free/hobby tier during bulk notifications. | **Medium** | **High** | Keep cron payloads lightweight: perform batched cloning in Supabase Postgres stored procedure (`SECURITY DEFINER`), then push Telegram messages asynchronously. | Switch cron orchestration to Supabase `pg_cron` invoking Supabase Edge Functions with direct database access. |
| **R-04** | User Experience / Flow | Telegram bot added to group without administrative rights or `/start` fails to capture `chat_id`. | **Medium** | **Medium** | Provide explicit visual guide on `/profile` screen with clear illustrations on how to add bot and trigger `/start`. Return descriptive errors in Telegram chat. | Add a "Send Test Notification" button on the PWA Profile screen to verify binding immediately after setup. |
| **R-05** | Product Scope | Lists feature (household checklists) is an open question; investing time if it gets cut later creates waste. | **Low** | **Medium** | Migration for Lists (Feature 1.2) is lightweight (~8 hours). It reuses existing V1 UI components (`ListCard`, `ListItem`). | If PM decides to cut Lists, simply delete `src/features/lists` and remove the tab from `NavigationBar`. |
| **R-06** | Data Integrity | Concurrency conflicts when both partners edit the same weekly meal slot simultaneously. | **Medium** | **Low** | Design `meal_components` mutations at the individual row level (`id` primary key) rather than overwriting the entire slot as an array. Use React Query optimistic updates with automatic rollback. | Implement Supabase Realtime channel subscriptions on active slots if concurrent multi-user editing becomes common. |
| **R-07** | Platform / PWA | Android Chrome updates or memory constraints clear Serwist offline cache. | **Low** | **Medium** | Serwist cache configured with `CacheFirst` for static assets and `StaleWhileRevalidate` for plan data. Service worker registers periodic background sync where supported. | Graceful fallback to `/offline` screen with clear network retry indicator. |

---

## 5. Execution Sequence & Transition Recommendations

To restart development with maximum momentum and zero risk of regressions:
1. **Immediately Execute Phase 0 (Milestone 3 in current run):**
   - Clean up `package-lock.json`, `components.json`, obsolete test scripts (`verify-phase1.ts`, `verify-migration.ts`), and unused Next.js SVGs.
   - Update `eslint.config.mjs` to ignore `public/**` and `scripts/**`.
   - Fix in-source React 19 compiler errors in `EmptyState`, `NavigationBar`, and auth pages to achieve a **100% clean build, typecheck, and lint status**.
2. **Execute Phase 1 in the very next sprint:**
   - Add migrations for `invites`, `lists`, and the curated Indian dish catalog seed.
   - Establish a working end-to-end invite and seed data layer.
3. **Progress to Phase 2 (PWA Screen Rebuild):**
   - Implement the `dishes` pool CRUD and `meal_slots` / `meal_components` editor.
   - Replace legacy `features/recipes` and `features/menu`.
4. **Deploy Phase 3 Telegram Integration & Phase 4 Testing:**
   - Connect the proactive Telegram push loops to validate the core "Meal Autopilot" value proposition.
