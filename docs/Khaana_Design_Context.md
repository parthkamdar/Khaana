# Khaana V2 — Design Context

> **Version:** 1.0 (Aug 2026) · **Supersedes:** `design-tokens.md`, `shared-components-spec.md`, and all `batch-*-spec.md` files
> **Status:** The design *system* (tokens + component library) is retained wholesale. The design *screens* are not — new wireframes for V2 are being built separately and are not yet reflected here.

---

## 1. What Carries Over

The `ui1/` component library (24 components, atoms → molecules → organisms, MD3-inspired, built Feb 2026) is the retained design chassis for V2. It was never the source of V1's failure — the failure was product flow and data model, not visual system. V2 screens will be built *from* these components, not from scratch.

**Font:** Quicksand, used throughout. Import: `https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap`

---

## 2. Design Tokens (unchanged, still canonical)

### Colors

| Variable | Hex | Usage |
|---|---|---|
| `--color-base` | `#FFFFFF` | Page background |
| `--color-layer-1` | `#F8F9FA` | Card backgrounds, bottom sheet bg |
| `--color-layer-2` | `#E9ECEF` | SearchInput background |
| `--color-border` | `#DEE2E6` | Borders, dividers |
| `--color-subtle-dark` | `#495057` | Secondary text, button fills, checked checkbox |
| `--color-dark` | `#212529` | Primary text, headings |
| `--color-danger` | `#E57373` | Swipe-to-delete background |
| `--color-error` | `#B3261E` | Delete button icon/text |
| `--color-error-container` | `#F9DEDC` | Delete button background |
| `--color-favourite` | `#309A50` | Filled heart, day-chip dot |
| `--color-checkbox-border` | `#49454F` | Unchecked checkbox border |

**Gradient:** `linear-gradient(136.15deg, #309A50 0%, #237D3D 33%, #1D6432 66%, #174C27 100%)` — used only on the active NavigationBar icon. Nowhere else.

### Typography

| Token | Weight | Size/Line-height | Usage |
|---|---|---|---|
| `heading-1` | 400 | 36/44 | Page titles, detail-page headers |
| `heading-3` / `body-l` | 400 | 22/28 | Section headers |
| `body` | 500 | 16/24 | Card titles, form labels, buttons |
| `body-s` | 500 | 14/20 | Descriptions, macro values (legacy), chip text |
| `action` / `action-s` | 600 | 16/24 · 14/20 | Button/chip text |
| `label` | 500 | 12/auto | Small labels, table headers |
| `label-xs` | 600 | 8/auto | Micro-labels |

### Spacing, Radii, Icons

- Spacing scale: 4 / 8 / 16 / 24 / 36 / 48px (`--space-xs` → `--space-2xl`).
- Radii: 4 / 8 / 16 / 24px, and 100px (full/pill) for buttons and search input.
- Icons: 24×24 nav bar, 20×20 inside 42×43 touch targets, via `@material-symbols/svg-400` + SVGR, barrel-exported from `ui1/icons.ts`.

Full token file content is preserved above in condensed form; nothing here has changed from the original spec.

---

## 3. Component Reuse Status

Every component in the `ui1/` library, with its V2 fate. "Reuse as-is" means no code change needed. "Reuse, needs adapting" means the component survives but its data/props shift with the new domain. "Retire" means it was built for a domain V2 deletes.

### Atoms — all reuse as-is
Chip (incl. `onDelete`), IconButton, Button (primary/outline/danger/disabled), Checkbox, SearchInput, TextInput, Dropdown.

### Molecules

| Component | Status | Note |
|---|---|---|
| `MacrosBar` | **Retire (v0)** | Built for computed macros, which V2 deletes entirely. Revisit only if Stage 2 rough macro-signal bands ship. |
| `DishCard` | **Reuse, needs adapting** | `meal-plan` and `dish-list` variants both currently render a macros row — that row is removed/replaced. Image, name, and (new) component-list summary stay. |
| `ListCard` | Reuse as-is | Unaffected by the pivot. |
| `ListItem` | Reuse as-is | Unaffected. |
| `IngredientRow` | **Retire** | Tied to the deleted ingredients domain. |
| `IngredientTable` | **Retire** | Same. |
| `BottomSheet` | Reuse as-is | Still the pattern for dish/meal add-edit and Telegram-adjacent confirmations. |
| `SortMenu` | Reuse as-is | Sort options change (no "Protein High-Low" without macros), structure doesn't. |

### Organisms

| Component | Status | Note |
|---|---|---|
| `NavigationBar` | **Reuse, needs adapting** | Ingredients tab goes away (no ingredients section in V2); nav becomes Menu / Dishes / Lists / Profile, or repurposed 4th slot. Confirm final IA when new wireframes land. |
| `PageHeader` | Reuse as-is | |
| `WeekNavigator` | Reuse as-is | Mon–Sat, backward-only nav — unchanged in V2. |
| `MealSection` | **Reuse, needs adapting** | Structure (title + card container + add button) holds; content becomes the component list instead of dish cards with macros. |
| `EmptyState` | Reuse as-is | |
| `FormFooter` | Reuse as-is | |
| `DetailHeader` | Reuse as-is | |
| `BottomActionBar` | Reuse as-is | |
| `ConfirmDialog` | Reuse as-is | |

---

## 4. What's Explicitly Not Here Yet

- **New V2 screen wireframes** — being designed separately (owner-side), not paper.design. This doc will be updated once they exist; until then, treat §3 above as the component *inventory*, not a screen spec.
- **Meal-composition editor UI** — the new core interaction (adding/reordering independent components per slot) has no prior V1 equivalent and needs original design work, not adaptation.
- **Ingredients/macros screens** — permanently removed, not reflected here at all.

---

## 5. Retired Source Documents

The following are fully superseded by this doc and safe to remove from the project: `design-tokens.md`, `shared-components-spec.md`, `batch-1-menu-spec.md`, `batch-2-dishes-spec.md`, `batch-3-4-ingredients-lists-spec.md`. Their still-relevant content (tokens, reusable component specs) is captured above; their screen-level detail (tied to the deleted ingredients/macros domain) is not carried forward.
