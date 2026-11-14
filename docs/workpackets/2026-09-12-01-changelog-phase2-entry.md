# WP-2026-09-12-01: Add the Phase 2 (Moon UI rebuild) entry to docs/changelog.md

**Status:** done
**Created:** 2026-09-12
**Completed:** 2026-09-12 — verified against the repo: `git diff docs/changelog.md` matches the
entry below verbatim, correctly placed before the Phase 1 entry, nothing else touched;
`pnpm typecheck` clean on independent re-run.

---

## Task: Add the Phase 2 (Moon UI rebuild) entry to docs/changelog.md

### Context
Khaana is mid-pivot from V1 to V2 ("meal autopilot"). Phase 2 — rebuilding the Menu, Dishes, and
Profile screens on the Moon design system — shipped and was verified in a previous session
(6 commits on `v2-pivot`, ending at `fbc0792`). Per CLAUDE.md's workflow loop, a finished feature
gets a changelog entry. See `docs/decisions/2026-09-11-moon-design-system.md` (full decision
record) and `docs/status/2026-09-11_phase-2-progress.md` (handoff) for the source material — this
task is a transcription into changelog format, not new investigation.

### Read first
- `docs/changelog.md` — insert the new entry at the top, directly under the header/intro block
  (before the `## Aug 30 – Sep 8, 2026 — V2 Pivot: Phase 1` entry), matching that entry's exact
  structure and heading style (`## <date> — <title>`, then a one-line summary with doc links,
  then `**Shipped:**` / `**Gotchas:**` / `**Still open:**` bullet lists, then a `---` divider).
- `docs/decisions/2026-09-11-moon-design-system.md`
- `docs/status/2026-09-11_phase-2-progress.md`

### Implementation

1. In `docs/changelog.md`, insert this entry immediately after the file's intro blockquote and
   its `---` divider, before the Phase 1 entry — reverse-chronological order, so this goes first:

```markdown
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

```

2. Do not modify any other part of `docs/changelog.md` — no rewording of existing entries, no
   reordering below the insertion point.

### Do NOT
- Do not touch any file other than `docs/changelog.md`.
- Do not "improve" or summarize the entry text — insert it verbatim as given above.
- Do not run `pnpm build`/`pnpm typecheck` as a gate for this — it's a markdown-only change, but
  still run them per AGENTS.md's "Always Do" list and report the result.
- Do not commit — leave the change unstaged for review.

### Status report (mandatory)
Use the exact format in AGENTS.md's "Status Report Format" section.
