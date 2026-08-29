# Khaana V2 — Execution Plan

> **Version:** 1.0 (Aug 2026) · **Status:** Draft — pre-discovery
> **Depends on:** `Khaana_Context.md` (product decisions), `Khaana_System_Architecture.md` (system shape)

This is a **phase skeleton**, not final Antigravity prompts. Exact file names, function names, and migration diffs require an Antigravity discovery pass against the live repo first, per our standard workflow. This doc will be updated with concrete detail once discovery returns.

---

## Guiding Constraints (from Khaana_Context.md)

- Delete the ingredient/macro apparatus **first**, before building V2 forward — avoids anchoring on V1 thinking.
- New wireframes are being designed separately; PWA screen work waits on those.
- Reuse: auth, RLS, infra, `ui1` components, Tiptap, image storage. Nothing here rebuilds those.

---

## Phase 0 — Chassis Cleanup (code only)

> **Updated Aug 2026:** the previous Supabase project was destroyed — there's no live database to migrate or delete from. Phase 0 is pure application-code cleanup; Phase 1 provisions schema fresh on a new project rather than altering existing tables.

**Goal:** Land on a clean domain-free chassis: auth + `ui1` + infra, with all ingredient/macro application code removed.

- Delete `calculate-macros.ts` and any macro-display UI (`MacrosBar` usage tied to computed values).
- Delete ingredient-specific screens/components: ingredients list/table, ingredient add/edit sheet, `IngredientRow`, `IngredientTable`.
- Delete any client code referencing `ingredients` / `recipe_ingredients` / macro columns (types, hooks, queries).
- Confirm `shadcn ui/` folder removal (already slated, independent of this pivot).
- Treat the old schema documented in `Auth_System_Migration_Summary.md` and any migration files in git history as a **shape reference only** — nothing to alter live.

**Exit criteria:** app builds and deploys with zero references to ingredients/macros in application code.

---

## Phase 1 — Domain Model (fresh Supabase project)

**Prerequisite (manual, ~5 min):** create a new Supabase project — name, org, and region are a one-time human decision, not delegated to the autonomous run. Set the new URL, anon key, and service role key in `.env.local` and Vercel before this phase starts.

**Goal:** Ship the V2 schema on the new project: dishes, meal composition, Telegram binding, auth.

- Fresh `CREATE TABLE` migrations (not `ALTER` — there's no existing data to preserve): `households`, `users`, `dishes` (name, optional `type`, `description` Tiptap HTML, `image_url`), `weekly_plans`, `meal_slots`, `meal_components` (`dish_id` FK, `quantity_text` free text, `position`), household↔Telegram `chat_id` binding.
- Reuse the RLS policy *pattern* documented in `Auth_System_Migration_Summary.md` (household-scoped access), applied fresh to the new tables.
- No data-preservation step needed — this is a clean schema pass on an empty database.
- Since there's no production data at stake, these migrations can be applied directly to the new project during an autonomous run — no write-only/manual-apply boundary required here.

**Exit criteria:** schema matches the conceptual ERD in `Khaana_System_Architecture.md`; migrations are still written with UP/DOWN blocks (good practice, not a safety requirement here) and committed to `/supabase/migrations/`.

---

## Phase 2 — PWA CRUD Rebuild

**Goal:** New screens for dish + meal + weekly-plan management, built from new wireframes (pending) using retained `ui1` components.

- Dish CRUD: name + optional type + optional description + optional image. No ingredient picker.
- Meal composition editor: add/remove/reorder components per slot; each component = dish picker + free-text quantity field.
- Weekly plan view: Mon–Sat, lunch/dinner, matches V1's non-Sunday convention.
- Cold-start flow: seed-list picker when household has no dish history.

**Exit criteria:** a household with zero data can create dishes and build a first week end-to-end inside the PWA alone (no Telegram dependency yet).

**Blocked on:** new wireframes (owner-side deliverable, separate from this plan).

---

## Phase 3 — Telegram Bot + Nudges

**Goal:** Saturday and nightly nudges, deep-linking into the PWA.

- Bot registration via BotFather; webhook endpoint on Vercel.
- `/start` handshake flow → binds group chat_id to household.
- Scheduling mechanism: Vercel Cron vs Supabase `pg_cron` — decided in system design on ease-of-maintenance grounds (see `Khaana_System_Architecture.md`).
- Saturday job: warm-start proposal (copy last week) or cold-start prompt; posts to group with deep link.
- Nightly job: tomorrow's meal summary, keep/swap deep link.

**Exit criteria:** both nudges fire reliably on schedule and land in the shared group; tapping either opens the correct PWA screen.

---

## Phase 4 — QA & Rollout

- Manual pass: cold start → first week → Saturday rotation → nightly nudge → swap → repeat for week 2.
- Confirm dead-code removal (Phase 0 deletions didn't leave orphaned imports/routes).
- Confirm nudge delivery reliability over a real week of usage (not just a manual trigger).
- Retire old batch-spec-driven screens/routes if any remain unreferenced.

---

## Explicitly Not in This Plan (deferred)

- Smart/history-ranked rotation.
- Rough macro-signal bands.
- Grocery list generation.
- Any ingredient-level intelligence.

These return only after v0 has real usage data — see `Khaana_Context.md` §7.

---

## Next Step

Draft the **Antigravity discovery prompt** for Phase 0 + Phase 1, targeting the current repo state. Requires confirmation on whether the repo has changed since the last known state (Batch 1/2 reskin, Feb 2026) before the prompt is written.
