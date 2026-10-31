# Status — V2 Pivot, Phase 2 (Moon UI rebuild)

**As of:** 2026-09-11 · **Branch:** `v2-pivot` · **Author:** Claude Code

> Read this first when resuming Phase 2 work. Pairs with
> `docs/decisions/2026-09-11-moon-design-system.md` (why Moon, what shipped) and
> `docs/Khaana_Design_Context.md` (living design reference).

---

## TL;DR

Phase 2's wireframe blocker (`docs/status/2026-09-08_phase-0-1.md`) is cleared. Menu, Dishes, and
Profile screens are built on the Moon design system and match the "Khaana V2 Wireframes"
project's round-2 mocks. `pnpm typecheck` and `pnpm build` are both clean (15 routes), **and**
the full flow (signup → create a dish → add it to a meal slot → week summary → deep-link back →
profile) was manually clicked through against the live project and works end to end. Auth is
entirely untouched (still on the 4 remaining `ui1` files).

**Two bugs found only by actually running it** (typecheck/build didn't catch either — see the
"Lessons" section of the decision doc for the layering one):
- `moon-preflight.css`'s `* { border: 0 solid }` reset was unlayered CSS, which unconditionally
  beats *any* layered CSS (Tailwind's utilities included) regardless of specificity — it was
  silently eating `ui1`'s `.border` class and colliding by name with Tailwind's own `.text-sm`
  etc. Fixed by importing it (and `tokens/utilities.css`, `tokens/typography.css`) with explicit
  `layer(base)` / `layer(utilities)` in `globals.css`.
- Live signup was still blocked on the Phase 0/1 handoff's open item #0 (email confirmation
  required → no session → household insert fails RLS). Fixed by adding `[auth.email]
  enable_confirmations = false` to `supabase/config.toml` and running `supabase config push`
  (done with Parth's explicit go-ahead). Note: `config push` applies the *entire* resolved auth
  config, not a single field — it also reset a few unrelated defaults (MFA TOTP enrollment,
  `additional_redirect_urls`, OTP length/frequency) to the CLI's stock values. Low-risk on this
  brand-new, not-yet-deployed project, but worth knowing before running `config push` again once
  the project has real settings worth preserving.

---

## What shipped

- **Moon design system vendored** (`src/styles/moon/`) and wired into `globals.css`; font swapped
  Quicksand → DM Sans. `ui1`'s own tokens were restored alongside (auth still needs them) — see
  the decision doc for why they don't collide.
- **`recipes` feature → `dishes`**: renamed, dropped tags/favoriting (no such tables in V2),
  category chips map the existing `dishes.type` CHECK values onto the wireframe's 5 labels.
  `dishes.description` (already Tiptap HTML, V1 precedent) is reused as the wireframe's single
  "Recipe" rich-text field — no schema change.
- **`menu` feature fixed and rebuilt**: it was querying `meal_dishes`/`recipes` — tables that
  don't exist on the live V2 DB at all (real names: `meal_components`/`dishes`) — this was
  silently broken before Phase 2 touched it. Now: always-open week arrows, inline per-slot edit,
  a categorized dish picker that flags dishes already used that week, no-cold-start weeks
  (opening an empty week copies the previous week's plan forward), and a new `/menu/summary`
  route.
- **`lists` feature deleted** (route + feature folder) — no `lists`/`items` tables in V2, no Lists
  tab in the wireframes.
- **New `profile` feature**: Telegram connect flow against the already-live `telegram_bindings`
  table (poll while disconnected, "Change" to disconnect).
- **Nav rebuilt**: 3 tabs (Menu/Dishes/Profile), Profile is a routed page now, not a popover.
- **`ui1` trimmed** to 4 files (Button/TextInput/IconButton/icons — auth only). Everything else
  deleted. `@material-symbols/svg-400` removed from `package.json` (no runtime import existed).
- **Schema**: added `supabase/migrations/20260911000001_v2_invites.sql` (the `invites` table,
  deferred from Phase 1 — needed because regenerating `types.ts` would otherwise type-error
  auth's existing `.from('invites')` calls) and created the `dish-images` public storage bucket
  (the old `recipe-images` bucket doesn't exist on the new project).
- **`src/lib/supabase/types.ts` regenerated** — this was the last Phase 1 open item
  (`docs/status/2026-09-08_phase-0-1.md` #1), done now because Phase 2 genuinely needs accurate
  types against the live schema.

Commits on `v2-pivot`: token/font vendoring, Moon Button/Input/Chip/Tag wrappers, the
dishes+menu+lists+types.ts migration, nav+profile+ui1 retirement, this doc.

---

## Open items

| # | Item | Notes |
|---|---|---|
| 1 | **Auth is untouched and still on `ui1`.** No wireframes exist for login/signup/forgot-password/reset-password/invite. | Needs its own wireframes + a future Moon pass before `ui1/` can be deleted entirely. |
| 2 | **`telegram_bindings` has no group-name column** — Profile's connected state shows generic copy, not the actual Telegram group name. | Would need the nudge worker / Bot API, out of scope here. |
| 3 | **No drag-to-reorder** in meal slots — UI renders, not wired up. | Small follow-up if wanted. |
| 4 | **"Update this week's menu" banner is a heuristic** (future week + has content), not a tracked flag. | Would need a schema column to do properly. |
| 5 | **Telegram bot itself** (the `/start` handshake, nightly/Saturday nudges) is a separate backend component, not touched by this PWA work at all. | Per `Khaana_System_Architecture.md`'s deployment diagram — a different system, not this repo's frontend. |
| 6 | **Vercel deploy / env vars for the new project** — still unverified per the Phase 0/1 handoff. | Carried over, not re-checked this session. |
