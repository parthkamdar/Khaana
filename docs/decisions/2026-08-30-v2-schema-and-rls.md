# V2 schema + RLS (Phase 1)

**Status:** shipped
**Decision date:** 2026-08-30
**Owner:** Parth

> The fresh V2 database: 7 tables on a new Supabase project, household-scoped RLS, no
> nutrition data. This doc captures the decisions and the gotchas found while applying it.
> Live status is in `docs/status/2026-09-08_phase-0-1.md`.

---

## Problem

The V1 Supabase project was destroyed. V2 needs a clean schema for the "meal autopilot"
domain — dishes as compositions of independently-varying components — with no ingredient or
macro modelling (explicitly deferred, see `Khaana_Context.md` §7).

## Goal

A fresh `CREATE`-only schema matching the conceptual ERD in `Khaana_System_Architecture.md`,
RLS on every table, applied to the new project, migrations committed.

## Decisions

### Tables (7)

`households`, `users`, `dishes`, `weekly_plans`, `meal_slots`, `meal_components`,
`telegram_bindings`. Column shapes per the ERD. Notable choices:

- **`dishes.type`** — nullable `text` with `CHECK (type IN ('curry','dal','bread','rice','other'))`.
  Optional; only exists to make component rotation meaningful. No `tags` table (V1 had one) —
  the single `type` field replaces it.
- **`meal_components.quantity_text`** — free `text`, nullable. Never parsed. `position smallint
  DEFAULT 1 CHECK (position >= 1)`, `UNIQUE (meal_slot_id, position)`. (Matches V1's
  `position >= 1` convention and the existing `use-menu.ts` insert logic.)
- **`meal_slots.day`** — `smallint CHECK (day BETWEEN 0 AND 5)` — 0 = Mon … 5 = Sat, **no Sunday**.
- **`telegram_bindings`** — `household_id UNIQUE` (one shared group chat per household, not
  per-user). `chat_id` is `text` (Telegram group ids are negative). No anon/public RLS policy —
  the nudge worker reads it with the service-role key.
- **`households.created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid()`** — NOT in the
  illustrative ERD, added because it is required for signup to work (see gotcha #3).

### RLS pattern

Household-scoped, recovered from `.antigravity/skills/supabase-patterns/SKILL.md` +
`src/lib/supabase/migrations/20260126_init_schema.sql` (the doc `CLAUDE.md` points to,
`Auth_System_Migration_Summary.md`, does not exist in the repo).

- **Direct** (`households`, `dishes`, `weekly_plans`, `telegram_bindings`):
  `household_id IN (SELECT household_id FROM users WHERE id = auth.uid())`.
- **Via parent** (`meal_slots` → `weekly_plans`, `meal_components` → `meal_slots` + `weekly_plans`):
  nested `IN (SELECT … WHERE household_id IN (…))`.
- **`users`**: self-access only (`id = auth.uid()`) — see gotcha #2.

### Down migrations

Kept as `--` comments, not runnable SQL — see gotcha #1.

### Deferrals

- **`invites` table** — not created. Retained signup wizard / `/invite/[token]` need it; the
  signup code tolerates its absence (logs, does not fail). Author a proper migration later.
- **`types.ts` regeneration** — deferred to Phase 2. The V2 schema drops `recipes`/`meal_dishes`/
  `tags`/`lists`/`items` which the current feature code still references.
- **Storage bucket** `recipe-images` — not recreated. Phase 2.

## Gotchas (all cost a failed `db push`)

1. **`supabase db push` executes the entire migration file** — no `-- UP` / `-- DOWN`
   awareness. Runnable `DROP TABLE` in a DOWN block runs right after the CREATEs and fails on
   dependencies, rolling back the whole migration. → DOWN blocks are comments only. The
   `AGENTS.md` migration example (runnable DOWN) is wrong for this toolchain.
2. **Recursive RLS.** A `users` SELECT policy that sub-queries `users`
   (`household_id IN (SELECT household_id FROM users WHERE id = auth.uid())`) is infinite
   recursion at query time. Dropped it — self-select (`id = auth.uid()`) is all the other
   tables' policies need.
3. **`INSERT … RETURNING` must satisfy the SELECT policy.** `supabase-js` `.insert().select()`
   becomes `INSERT … RETURNING`; Postgres requires the new row to be visible via a SELECT
   policy or it raises `42501 new row violates row-level security policy`. During signup the
   creator's `users` row does not exist yet, so a membership-only `households_select` fails. →
   `households.created_by DEFAULT auth.uid()` + `households_select`/`_insert`/`_update` allow
   `created_by = auth.uid()`. Fixed in `20260830000005`; `20260830000001` updated in place for
   fresh installs.
4. **Policy statement ordering.** `CREATE POLICY` validates table references immediately —
   `households` policies referencing `users` must come after `CREATE TABLE users`. Create all
   tables first, then all policies.
5. **Email confirmation.** New Supabase projects default `mailer_autoconfirm = false`. With
   confirmation on, `auth.signUp()` returns no session and signup cannot do authenticated
   writes at all. V1 ran with it off. Dashboard-only toggle.

## Risks

- Nested RLS on `meal_components` (2 levels of `IN` sub-queries) — fine at 2 users, watch if
  scale ever changes.
- `created_by` briefly lets the creator see an empty household before their `users` row exists
  — acceptable (name only, sub-second window, locked down once step 4 runs).

---

## Shipped: 2026-08-30 → 2026-09-08

### What we built

All 7 tables + RLS live on project `alczcnvtcvuynrmmjhgy`, migrations `20260830000001`–`5` in
`/supabase/migrations/`, synced (Local == Remote). App builds clean.

### Deviations from scope

- Added: `households.created_by` (required for signup RLS).
- Cut: nothing from the ERD.

### Lessons

See gotchas above — 1 (whole-file push), 2 (recursive RLS), 3 (RETURNING vs SELECT policy) are
reusable and worth carrying into any future migration work.
