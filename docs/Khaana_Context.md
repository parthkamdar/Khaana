# Khaana — Product Context

> **Version:** 2.0 (fresh rewrite, Aug 2026) · **Supersedes:** all prior project-context and product-idea docs
> **Read this first.** This is the single source of truth for what Khaana is, why it exists in its current form, and what V2 does differently from V1.

---

## 1. What is Khaana?

Khaana is a PWA for weekly meal planning, built for a working Indian household (2 users) with a cook. It removes the mental load of deciding "what's for lunch/dinner" by turning weekly planning into a 30-second edit instead of a from-scratch decision.

**One-line thesis:** Khaana is a *meal autopilot*, not a meal planner. It hands you a pre-filled week to edit — it never asks you to author one.

---

## 2. V1 — What Was Built, and Why It Failed

V1 was a fully-featured recipe and macro-tracking app: ingredient database, per-dish nutritional computation, 2-column recipe cards, weekly meal-plan builder. It shipped, was used for about a week, then abandoned.

**Failure was product/UX, not engineering.** The mistakes:

| # | Mistake | Consequence |
|---|---------|-------------|
| 1 | Deferred value — ingredients → dishes → plan, three layers before any usable output | Empty database = useless app on day one |
| 2 | Forced a new behaviour (religious weekly ritual) instead of fitting an existing one | The app expected the user to change; the user quit instead |
| 3 | No reliable trigger to re-open the app | Even a low-friction task gets zero usage without a hook |
| 4 | Precise macros required structured ingredients + gram quantities per dish | The single most expensive subsystem existed to serve a job that didn't need precision |
| 5 | Polished UI on top of a heavier process | Aesthetics can't compensate for a taxing core loop |

**Root cause:** V1 optimised the *appearance* of planning. V2 optimises the *absence* of planning effort.

---

## 3. Core Insight

> **We repeat the same dishes, shuffling them across weeks. Nothing majorly changes.**

Planning is not authoring — it's arrangement. V2 is built entirely around this: the system remembers what you eat and hands it back; every week is an edit, not a blank page.

---

## 4. Jobs To Be Done

**Primary job (the spine):**
> Effortlessly plan the week's meals so I stop carrying the mental load of impromptu decisions and stop defaulting to whatever's easy (rarely nutritious).

**Supporting jobs (served only as by-products, never at the cost of the primary):**
- Eat more consciously — meals are pre-decided, not chosen hungry.
- Plan groceries ahead, avoid last-minute Blinkit/junk-food orders.
- Keep recurring dishes in one place.

**Explicitly demoted from V1:** precise macro tracking and full recipe management. Deferred to Stage 2, and even then only as a rough signal (light/heavy/high-protein band), never a computed number.

---

## 5. Product Principles

- **Effortless above all.** Every feature is judged by "does this reduce planning effort?" If it adds a step, it must remove two.
- **Usable on an empty database, day one.**
- **Never force a behaviour change.** The nudge brings the task to the user; the task takes seconds.
- **Ship fast, low cost.** Free-tier only. New domain on the existing chassis — not a new foundation.
- **The system does nothing clever it doesn't need to.** No ingredient intelligence, no auto-grocery, no computed macros in v0.

---

## 6. V2 Product Structure

### 6.1 Two loops, one channel, hybrid surfaces

- **Channel:** Telegram bot — free, reliable delivery even on aggressive Indian-OEM battery killers (Xiaomi/Oppo/Vivo/Realme kill background PWA push; Telegram is user-whitelisted and survives). One-time `/start` handshake.
- **Binding:** ONE shared household Telegram group (not per-user) — both partners are members, nudges post to the group.
- **Surfaces:** PWA = all CRUD (dishes, meals, weekly plan). Telegram = nudges only, deep-linking into the PWA for edits.
- **Platform:** Android-only. No iOS requirement.

**Weekly loop — Saturday evening:**
- *Warm start* (history exists): bot proposes next week = last week's plan, verbatim → user opens PWA to review/edit.
- *Cold start* (no dishes yet): bot prompts user to add dishes from a pre-seeded list (~50–100 common Indian dishes, no web scraping).

**Daily loop — every night:**
- Bot shows tomorrow's meal → user keeps or swaps.
- User manually checks the pantry and handles groceries. **The system does not track ingredients or detect what's missing** — this is intentional, not a gap.

### 6.2 The meal model (the critical domain decision)

Real household data shows meals are **compositions of independently-varying components**, not single dishes and not fixed staple templates:
- Component count swings 2–4 per meal.
- Staples don't reliably persist — rice appears some meals, not others; roti↔paratha↔dosa substitute.
- Critically: *"sabzi + roti + rice stay the same, dal varies"* is real behaviour — components must be individually swappable, not bundled.

**Decision: components rotate and edit independently** (not fixed meal templates, not whole-bundle rotation).

- **Meal = an ordered list of 1–N components.**
- **Component = one dish + optional free-text quantity** ("5 rotis", "50gms", or blank). Quantity is dumb text — the system never parses or acts on it.
- **Dish = name + optional type tag** (`curry / dal / bread / rice / other`) **+ optional Tiptap rich-text description + optional image.** The type tag exists only to make rotation/swapping meaningful (e.g. "vary the dal"). All fields except name are optional and never required to plan.

**Retained from V1:** the Tiptap description (method/steps/notes/embedded video) and dish image both carry over. Both are strictly optional — a dish is fully usable as a bare name. This is deliberate: retaining them is useful, but they must never become a gate on planning (that would reintroduce V1's friction).

### 6.3 Rotation intelligence

**v0 = dumb rotation.** Saturday proposes last week's plan verbatim; the user edits in-app. Smart, history-ranked rotation is a fast-follow once real usage data exists — building it blind repeats V1's mistake of guessing at behaviour before shipping.

---

## 7. Scope

### In v0
- Self-building dish pool — anything used in a plan is remembered and reusable.
- Cold-start seed list (~50–100 common Indian dishes).
- Dish CRUD in PWA: name + optional type + optional description + optional image.
- Meal CRUD: add/remove/reorder components; each component = dish + optional free-text quantity.
- Weekly plan: lunch + dinner, Mon–Sat (no Sunday).
- Telegram group binding (chat_id stored per household).
- Saturday nudge (propose last week / cold-start prompt) + nightly nudge (tomorrow's meal, keep/swap), both deep-linking into the PWA.

### Explicitly out of scope (v0)
- Ingredients table, `recipe_ingredients`, structured quantities.
- Computed/precise macros, macro columns, calc triggers.
- Automated ingredient/pantry detection or grocery-list generation.
- Web scraping for the seed list.
- Smart/history-ranked rotation.

### Deferred to Stage 2 (post-adoption)
- Rough macro signals (bands, not numbers).
- Smart rotation.
- Grocery list support.

---

## 8. What Carries Over From V1 (the chassis)

- Next.js/Supabase/Vercel setup + deploy pipeline.
- Full auth system (email/password, households, invites) — unaffected by the pivot. See `Auth_System_Migration_Summary.md`.
- RLS patterns + middleware, React Query setup.
- The entire `ui1` design-system component library. See `Khaana_Design_Context.md`.
- Tiptap rich-text editor + renderer.
- Image upload/compression + Supabase storage bucket.

**Repurposed (not deleted):** `weekly_plans` / `meal_slots` / `meal_dishes` become the meal-composition backbone; `recipes` becomes `dishes` (stripped to name + type + description + image).

**Deleted first, before building V2 forward** (to avoid anchoring on V1 thinking): `ingredients`, `recipe_ingredients`, macro columns/triggers, `calculate-macros.ts`, heavy recipe-detail UI tied to ingredients.

---

## 9. Tech Stack (unchanged from V1)

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript strict |
| Styling | Tailwind v4 + `ui1` custom component system |
| State | React Query (server) + Zustand (UI) |
| Backend | Supabase (Postgres, Auth, Storage) |
| Rich text | Tiptap |
| PWA | Serwist, production-only registration |
| Hosting | Vercel |
| New in V2 | Telegram Bot API (nudges), scheduled trigger (Vercel Cron or Supabase `pg_cron` — TBD in system design) |

---

## 10. Working Relationship & Workflow

**Roles:**
- **Claude.ai chat = PM.** Brainstorming, tradeoffs, feature scoping, decision docs, product strategy.
- **Claude Code = Architect.** Reads the codebase, runs discovery, plans phases, writes Antigravity prompts, verifies status reports.
- **Antigravity = Developer.** Executes prompts exactly as written, returns status reports.

Chat does not write Antigravity prompts directly — that responsibility belongs to Claude Code. The repo is the single source of truth, not chat memory or any individual surface's state.

**Standard flow:** brainstorm → clarify → discovery prompt (for Claude Code) → phased plan → Antigravity prompts per phase with status-report requirement → review.

---

## 11. Governing Documents

This context doc is paired with three others, all fresh as of Aug 2026:
- **`Khaana_Execution_Plan.md`** — phased build plan for V2.
- **`Khaana_System_Architecture.md`** — system diagrams (product flow, data model, deployment).
- **`Khaana_Design_Context.md`** — retained `ui1` design system, reuse status per component.

Also still valid and unaffected by the pivot: `Auth_System_Migration_Summary.md`, `Phase-0-Design-Foundation_Changelog.md`, `Phase-1&2-changelog.md` (historical build record, useful for discovery).

**Retired / superseded — safe to remove from the project:** any prior `Khaana_Project_Context.md`, `Rough_Product_Idea`, `batch-1-menu-spec.md`, `batch-2-dishes-spec.md`, `batch-3-4-ingredients-lists-spec.md`, `design-tokens.md`, `shared-components-spec.md`. Their still-relevant content has been carried into the four fresh docs above.
