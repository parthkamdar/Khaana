# Khaana V2 — Design Context

> **Version:** 2.0 (Sep 2026) · **Supersedes:** v1.0 of this doc (the `ui1`-retention version)
> **Status:** Moon design system is the UI library for Phase 2+. See
> `docs/decisions/2026-09-11-moon-design-system.md` for the full decision record — this doc is
> the living reference; that one is the historical why.

---

## 1. What's in use

**Moon design system** (github.com/moondesignsystem/ui, v3.7.2), vendored as static CSS —
Moon ships tokens + a component class layer, not a React library, so there's no npm package to
install. The token/component CSS lives in `src/styles/moon/`, imported by `src/app/globals.css`.
Thin React wrappers around Moon's CSS classes live in `src/components/moon/`, built on demand
(only the primitives actually used by a screen) rather than all 33 upfront — see that folder's
`index.ts` for what currently exists.

**Font:** DM Sans, loaded via `next/font/google` in `src/app/layout.tsx`, wired as Moon's
`--font-default` so every Moon component picks up the self-hosted build.

## 2. Design tokens (Moon)

Full token reference: `src/styles/moon/tokens/` (`primitives.css`, `colors.css`,
`components.css`, `dark.css`, `typography.css`, `utilities.css`) — these are vendored verbatim
from upstream, don't hand-edit them; re-sync from the source Claude Design project instead if
Moon updates. Highlights:

- **Brand color:** Mystic Indigo, `--color-background-brand` / `--color-text-brand` etc.
  (`rgb(41 75 255)` / `#294BFF`).
- **Type scale:** `--style-text-{2xs..9xl}-*`, interface default is `md` (14/20).
- **Spacing:** `--spacing-space-{0..72}`, a 2/4/6/8-based scale.
- **Radii:** 4px small controls, 8px everything else, 9999px pills.
- **Borders:** drawn as inset box-shadows (`box-shadow: inset 0 0 0 1px var(--color-border-primary)`), not the `border` property — a variant change never shifts layout.
- **Dark mode:** `src/styles/moon/tokens/dark.css` under `.dark-theme`/`[data-theme="dark"]` —
  not currently toggled anywhere in the app, but present if needed.

## 3. Screens built (Phase 2, Sep 2026)

Against the "Khaana V2 Wireframes.dc.html" Claude Design project (round 2, comments applied):

| Screen | Route | Wireframe ref |
|---|---|---|
| Menu (week switcher, day tabs, slot edit) | `/menu` | 1a, 1b, 1d |
| Week summary | `/menu/summary` | 1c |
| Dishes (categorized list, detail, form) | `/dishes`, `/dishes/[id]`, `/dishes/new`, `/dishes/[id]/edit` | 1e |
| Profile (Telegram connect flow) | `/profile` | 1f |

Nav is 3 tabs — Menu / Dishes / Profile. No Lists tab; V2 has no `lists`/`items` tables at all.

Wireframe 1g (Telegram nudge message copy) is bot-service content, not a PWA screen — no
frontend work corresponds to it.

## 4. `ui1/` — retired except for auth

`src/components/ui1/` is down to 4 files: `button.tsx`, `text-input.tsx`, `icon-button.tsx`,
`icons.tsx`. Kept **only** because auth (`login`, `signup`, `forgot-password`,
`reset-password`, `invite/[token]`) is explicitly out of scope for the Moon migration and still
imports them — CLAUDE.md's "retained from V1 as-is" instruction still applies to those specific
screens. Their supporting CSS tokens/utility classes (`--color-dark`, `.text-heading-*`, etc.)
were restored in `globals.css` alongside Moon's — the two namespaces don't collide, so both
coexist without a shim.

**Do not add new `ui1` usage anywhere else.** If auth ever gets its own wireframes and a Moon
rebuild, delete the rest of `ui1/` and this section at the same time.

## 5. Known gaps

- **`telegram_bindings` has no group-name column.** The Profile screen's connected state shows
  generic "Connected" copy rather than the wireframe's actual group name ("Ghar ka khaana") —
  that name would need to come from the Telegram Bot API via the nudge worker (a separate,
  out-of-scope backend component), not be fabricated in the PWA.
- **No drag-to-reorder** within a meal slot yet — the grip-handle UI renders (matching the
  wireframe) but isn't wired to a reorder mutation.
- **The "update this week's menu" banner is a heuristic**, not a tracked flag: it shows whenever
  a future week already has content, since no schema column records that a week was auto-copied
  forward from the previous one.

## 6. Retired source documents

`docs/redesign-spec.md` and `docs/decisions/2026-04-26-ui-reskin.md` (the Inter/Lucide reskin
of `ui1`) are superseded by this decision — that direction was never finished and is not being
revived. Left in place as history, not deleted.
