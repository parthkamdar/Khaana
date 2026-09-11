# Moon design system replaces ui1 (Phase 2)

**Status:** shipped
**Decision date:** 2026-09-11
**Owner:** Parth

> Phase 2 PWA screens (Menu, Dishes, Profile) are built on the Moon design system
> (github.com/moondesignsystem/ui), not the retained `ui1/` component library. This
> supersedes CLAUDE.md's earlier "reuse ui1 as-is" instruction for everything except auth.

---

## Problem

Phase 2 was blocked on wireframes (`docs/status/2026-09-08_phase-0-1.md`: "Do not start Phase 2
— no wireframes exist"). Wireframes landed as a Claude Design project ("Khaana V2 Design
Review", `7545dde4-91aa-49e8-8765-4e389de9cae6` → `Khaana V2 Wireframes.dc.html`, "round 2,
comments applied"), built directly against a vendored Moon design system bundle
(`_ds/moon-design-system-617ca31e-.../`) rather than against `ui1`. This meant implementing the
wireframes as given would require either (a) porting them back into `ui1`, contradicting how
they were actually designed, or (b) adopting Moon and retiring `ui1`.

There was also a second, already-flagged open item at the same layer: `docs/redesign-spec.md` /
`docs/decisions/2026-04-26-ui-reskin.md` proposed a third direction (Inter/Lucide/4-tab reskin
of `ui1`) that was never finished — `package.json` had both `@material-symbols/svg-400` and
`lucide-react` installed as evidence. That direction is superseded by this decision, not revived.

## Decision

Adopt Moon for Phase 2. Verified before committing: Parth cloned `moondesignsystem/ui` to
`~/Projects/moon-ui` and diffed it against the vendored Claude Design project bundle — same
upstream version (3.7.2), same class-generation logic (`Button.jsx` matches Moon's own
`getClasses.ts`), and the vendored `moon-components.css` was actually *more* complete than the
repo's own committed `dist/` (had Tooltip position rules the dist build was missing). Component
source (`components/*.jsx` + `.d.ts`) was pulled from the separate "Moon Design System" Claude
Design project (`617ca31e-3c7e-42df-ac8e-2eca03d8ba58`), not `@moondesignsystem/ui` on npm —
Moon ships CSS only, not a React library, so there's no npm package to install for the component
layer either way.

## Scope — in

- [x] Vendor Moon's token CSS + component class layer into `src/styles/moon/`
- [x] Swap `globals.css`'s token layer + font (Quicksand → DM Sans) to Moon
- [x] Thin React wrappers for the Moon primitives actually used (`Button`, `Input`, `Chip`,
      `Tag`, `BottomSheet`) in `src/components/moon/`, built on demand rather than all 33 upfront
- [x] Rebuild Menu, Dishes, Profile screens and the 3-tab nav against Moon + the wireframes
- [x] Retire every `ui1/` component with no remaining consumer

## Scope — out

- **Auth is not touched.** `login`/`signup`/`forgot-password`/`reset-password`/`invite/[token]`
  still use `ui1`'s `Button`/`TextInput`/`IconButton`/`icons.tsx` — no wireframes exist for
  those screens and CLAUDE.md's "retained from V1 as-is" instruction still applies to them
  specifically. `ui1`'s CSS tokens/utility classes were restored in `globals.css` (namespaced
  distinctly from Moon's, no collisions) purely to keep those screens rendering correctly.
- Full drag-to-reorder within a meal slot — grip handles render (matching the wireframe) but
  aren't wired to anything yet.
- A tracked "this week was auto-copied" flag — the Sunday-update banner is a heuristic (viewing
  a future week that already has content), not a real column, since no wireframe-driven schema
  change covers it.

## Constraints

- Free tier only, no new paid dependencies — Moon is open source (MIT-style), vendored as static
  CSS + hand-written wrapper components, no runtime npm dependency added.
- Mobile-first, matching the wireframes' 340×700 mock frame.

---

## Shipped: 2026-09-11

### What we built

`src/styles/moon/` (vendored tokens + component CSS), `src/components/moon/` (Button, Input,
Chip, Tag, BottomSheet wrappers), a rebuilt `dishes` feature (renamed from `recipes`, dropped
`tags`/`recipe_tags`/favoriting — no such tables in V2), a rebuilt `menu` feature (fixed queries
that referenced tables that don't exist on the live DB at all — `meal_dishes` → `meal_components`
— independent of this decision but discovered while rebuilding it), a new `profile` feature
(Telegram connect flow against the already-live `telegram_bindings` table), a 3-tab nav
(Menu/Dishes/Profile — Lists dropped, no `lists`/`items` tables in V2 either), and a trimmed
`ui1/` (4 files left, auth-only).

### Decisions made during implementation

- **`dishes.description` is the wireframe's "Recipe" field, not a new column.** The V1 precedent
  (`recipes.description` = Tiptap HTML) already matches the wireframe's single rich-text field —
  confirmed by the add-form mock only exposing one rich-text input, not two. No migration needed.
- **Category chip labels are a display-only mapping**, not a schema change: the existing
  `dishes.type` CHECK constraint (`curry`/`dal`/`bread`/`rice`/`other`) maps 1:1 onto the
  wireframe's 5 labels (Mains/Dals/Rice/Breads/Side dishes).
- Added `supabase/migrations/20260911000001_v2_invites.sql` — unrelated to Moon directly, but
  regenerating `types.ts` for this work required it (see that migration's own WHY comment).

### Deviations from scope

- Cut: nothing from the original wireframes.
- Added: the `invites` table (see above) and the `dish-images` storage bucket, both prerequisites
  surfaced by this work rather than Moon-specific additions.

### Lessons / gotchas

- Moon's component tokens (`--component-*`, `--context-*`) and CSS class layer are namespaced
  completely differently from `ui1`'s (`--color-dark`, `.text-heading-*`, etc.) — they can
  coexist in the same `globals.css` with zero collisions, which is what made keeping auth on
  `ui1` while moving everything else to Moon possible without a shim layer.
- A CSS comment containing a literal `*/` substring (e.g. writing out `--color-background-*` next
  to `*/` in prose) closes the comment early and breaks the whole stylesheet — write globs as
  "the `--color-background-` variables" in comments, not with a trailing `*`.
- **Found only by actually loading the app in a browser, not by `typecheck`/`build`:** importing
  `moon-preflight.css` as a plain `@import` (no `layer()`) made it *unlayered* CSS, which always
  wins over *any* layered CSS regardless of specificity — Tailwind's own utilities are layered
  (`@import "tailwindcss"` declares `@layer theme, base, components, utilities`). Its `* { border:
  0 solid }` reset was silently eating `ui1`'s `.border` class on every input, and
  `tokens/utilities.css`'s `.text-sm`/`.text-lg`/etc. collide by name with Tailwind's own
  font-size utilities. Fixed with explicit `layer(base)` / `layer(utilities)` on those two
  imports (`moon-components.css` already self-wraps in `@layer components`, so it didn't need
  the same fix). Lesson: a clean `pnpm build` proves the CSS is syntactically valid, not that the
  cascade does what you think — load the actual page.
- Separately, `cn()`'s tailwind-merge silently drops `ui1`'s custom `.text-label`/`.text-body`/
  etc. classes whenever combined with a real Tailwind color utility sharing the `text-` prefix
  (e.g. `cn('text-label text-subtle-dark')` keeps only `text-subtle-dark`) — tailwind-merge
  pattern-matches by prefix, not by whether the class is a real Tailwind utility. Pre-existing in
  `ui1/text-input.tsx`, not introduced by this work; left alone since it's in the untouched,
  out-of-scope auth code and none of the new Moon wrappers use colliding class-name patterns.
