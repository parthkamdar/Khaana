# UI & Design — Khaana

> **NOTE (April 2026): A second UI reskin is in progress.** The `ui1/` system documented below is being replaced. See [`/docs/redesign-spec.md`](/docs/redesign-spec.md) for the new design system specification and [`/docs/decisions/2026-04-26-ui-reskin.md`](/docs/decisions/2026-04-26-ui-reskin.md) for implementation scope and phase plan. Once the reskin ships, this file will be rewritten to reflect the new system.

> **Redesign-ready handoff doc, not a spec archive.** What exists in code today, what worked, what to carry forward, what to drop. Per-screen pixel specs and exact tokens live in Figma — not here.

---

## Current state

A first UI pass shipped in Feb 2026 — a custom design system called `ui1/`, MD3-inspired, built on Tailwind v4. All four feature areas (Menu, Dishes, Ingredients, Lists) plus auth flows use it. Zero shadcn or lucide imports remain in active feature screens.

A **second redesign** is now in progress. New Figma exists. This doc is the bridge.

---

## Component inventory (`ui1/`)

24 components, structured atoms → molecules → organisms. Located at `src/components/ui1/`.

### Atoms (7)
- `Chip` — pill filter/tab. Variants: active, inactive, inactive-with-dot
- `IconButton` — touch target with icon
- `Button` — primary, outline, danger, disabled × large/small
- `Checkbox` — checked / unchecked
- `SearchInput` — search bar with optional filter button
- `TextInput` — outlined input with floating label
- `Dropdown` — native HTML select replacement (no Radix)

### Molecules (8)
- `MacrosBar` — nutrition values, big (5 items) and small (4 items) variants
- `DishCard` — meal-plan and dish-list variants
- `ListCard` — list summary with count badge
- `ListItem` — checkbox row with inline editing
- `IngredientRow` — view and edit modes
- `IngredientTable` — sticky first column, horizontal scroll
- `BottomSheet` — portal-based drawer with slide animation
- `SortMenu` — anchored dropdown menu

### Organisms (8)
- `NavigationBar` — fixed bottom nav, 5 icons
- `PageHeader` — title + optional Add button
- `WeekNavigator` — week arrows + day chips
- `MealSection` — section title + macros + cards + add button
- `EmptyState` — illustration + text inside meal section
- `FormFooter` — sticky Cancel / Save bar
- `DetailHeader` — back arrow + title
- `BottomActionBar` — fixed Delete + Edit bar on detail pages

Plus a reusable `ConfirmDialog` for destructive actions.

---

## Architectural patterns — keep these

These are the patterns that worked. Carry them into the redesign unless there's a strong reason not to.

### CSS variables as single source of truth
All design tokens live in `src/app/globals.css` as CSS variables. Tailwind v4 `@theme inline` references them. This dual approach means:
- Tokens are framework-independent (work even without Tailwind)
- Changes propagate everywhere by editing one file
- Components can use either CSS variables directly or Tailwind utility classes

**For the redesign:** keep this pattern. Update the variable values in `globals.css` and `@theme inline`; do not introduce a parallel token system.

### Component variants via class-variance-authority (CVA)
Variants like `Button.variant`, `Chip.active` are managed through CVA. Clean, type-safe, predictable.

**Gotcha:** boolean variants conflict with manual className logic. Width handling for `Button.fullWidth` had to be moved outside CVA. Rule of thumb — if the variant is a self-contained style change, CVA. If it's layout/sizing logic that interacts with the parent, handle outside CVA.

### Icons via SVGR
Icons are imported as React components from `@material-symbols/svg-400` via SVGR. Barrel exports live in `src/components/ui1/icons.ts`.

**Critical:** all icon SVGs must use `fill="currentColor"` for CSS color inheritance. Hardcoded fill attributes break theming.

**Build constraint:** SVGR is incompatible with Turbopack. Dev script must use `pnpm dev --webpack`.

### Quicksand font via `next/font/google`
Single load via Next.js font optimization. Do NOT re-import via `<link>` tags or CSS `@import` — that bypasses the optimization.

### Portals for overlays
`BottomSheet` and `SortMenu` use React portals. Body scroll lock is handled inside `BottomSheet` so dismissal restores scroll correctly.

---

## What to drop / reconsider in the redesign

### Drop entirely
- **`src/components/ui/`** — the old shadcn folder. Dead. Active screens import nothing from it. **Delete it as part of the redesign** rather than letting it linger.
- **Emoji placeholders for empty states** — `EmptyState` uses 🍲 / 🍝 emoji where real illustrations should be. Need actual assets from designer.
- **Test page at `/test-components`** — was used to validate Phase 0; no longer needed.

### Reconsider during the redesign
- **Naming.** `ui1/` was named to avoid conflict with the dead `ui/` folder. Once `ui/` is deleted, rename `ui1/` → `ui/`. Cleaner imports, no version baggage.
- **MD3 inspiration baseline.** First redesign was MD3-inspired. Second can be anything — don't feel locked in.
- **Gradient on active nav icon.** Currently the only place using a gradient. May or may not survive new aesthetic direction.
- **`shadcn/ui` removal as a dependency.** Once `src/components/ui/` is gone, remove shadcn from `package.json` if nothing else depends on it.

---

## Gotchas — read before any UI work

These cost real debugging time. Add to "Do NOT" sections of Antigravity prompts when relevant.

### Tailwind v4
- **`@theme inline` overrides built-in scales.** Custom spacing definitions conflict with Tailwind's utility classes (e.g., `p-4` may break if `--spacing-4` is redefined). CSS variable usage is unaffected. Be careful when adding new tokens — additive is safe, redefining built-ins is not.

### Build & tooling
- **Turbopack breaks SVGR.** Always `pnpm dev --webpack`.
- **Next.js 16 + `useSearchParams`** requires Suspense boundaries or dynamic rendering exports. Common trap on auth pages.

### React / SSR
- **Tiptap rich text editor** needs `useEditor({ immediatelyRender: false })` to prevent hydration errors. Used on dish detail and dish form.
- **Hydration warnings on Radix components** required `mounted` state checks. Mostly historical now that `ui1` doesn't use Radix, but flag if shadcn components creep back in.

### Component-specific
- **CVA boolean variants + manual width logic** — see CVA section above. The `Button.fullWidth` bug took an hour to find.
- **SVG `fill` attribute hardcoded** — blocks theming. Always `currentColor`.
- **`NavigationBar` regex hides nav on detail/form pages** — `/recipes/[uuid]` and `/recipes/[uuid]/edit` and `/recipes/new`. If new routes are added that should also hide the nav, update the regex in `navigation-bar.tsx`.

---

## Redesign workflow recommendation

When the new Figma is ready, here's how I'd approach it (open to debate):

1. **Token swap first.** Update CSS variables in `globals.css` to new values. See what breaks visually. Many components may "just work" because they reference the variables.
2. **Component-by-component, atoms first.** Update `Chip`, `Button`, `Checkbox` etc. — no screen changes yet. Verify each in isolation.
3. **Molecules and organisms next.** Once atoms are correct, molecules often follow with minimal effort.
4. **Screens last.** If the component layer is solid, screens mostly need spacing/layout tweaks rather than rewrites.
5. **Delete `ui/` folder + rename `ui1/` → `ui/`** as the final cleanup step.

This is the inverse of the first redesign (which went screen-by-screen in batches) — but the first redesign was building the design system from scratch. The second is reskinning an existing system, so the bottom-up approach should be faster.

**Risk to flag:** if the new design changes structural patterns (e.g., adds a top app bar, changes nav from 5 icons to a tab + drawer), then component-first won't work — you'd be reskinning components that no longer fit. In that case we'd need a structural review before touching code.

---

*For per-component prop tables, see the source in `src/components/ui1/`. For the first redesign's batch specs, see commits in February 2026 — they are intentionally not preserved here as they're superseded by the new Figma.*
