# Khaana Reskin — Design Spec

> Source: Paper.design file "Khaana - Meal prep application", page "UI V2"
> Reviewed: 14 screens + 1 full style guide (1440×5453px)
> Spec author: Claude Code (Architect), April 2026

---

## 1. Summary

The new design is crisp, utilitarian, and editorially confident. It pairs a warm off-white canvas (`#FAFAF7`) with a pistachio accent palette and a three-font system (Inter Tight for display headings, Inter for body/UI, JetBrains Mono for all numeric data and labels). The headline aesthetic departure from `ui1/` is the shift from Material Design 3's filled, rounded vocabulary toward a flat, type-driven Swiss editorial feel — large Inter Tight headings with `.` punctuation ("Monday.", "Dishes.", "Pantry."), JetBrains Mono for all macro numbers and metadata labels, and stroke icons (1.5px, round caps) replacing the current filled Material Symbol set.

Beyond the aesthetic, there are three structural changes that are **not** pure token swaps: (1) the nav shrinks from 5 to 4 tabs, (2) the Lists feature is absent from all screens and the design's own inventory, and (3) an entirely new "Generate via AI" flow exists in the Pantry/ingredient area. These are flagged in Sections 4–6 and require product decisions before implementation begins.

---

## 2. Design Tokens

### Colors

**Neutrals**

| Token name | New value | ui1 equivalent | Usage |
|---|---|---|---|
| `--color-canvas` | `#FAFAF7` | `--background` (currently white) | App background, page base |
| `--color-surface` | `#F1EFE8` | `--card` / surface | Card backgrounds, input fills, chip inactive |
| `--color-border` | `#E6E3DA` | `--border` | Dividers, input outlines |
| `--color-placeholder` | `#C6C3BB` | `--muted-foreground` (lighter) | Input placeholder text |
| `--color-muted` | `#8A8883` | `--muted-foreground` | Secondary text, inactive nav labels |
| `--color-secondary` | `#5C5A55` | `--secondary-foreground` | Caption text, metadata |
| `--color-ink` | `#141412` | `--foreground` | Primary text (warm near-black, not pure) |

**Pistachio Accent**

| Token name | New value | ui1 equivalent | Usage |
|---|---|---|---|
| `--color-tint` | `#DCE6CE` | none | Active chip/nav background, AI hint card bg |
| `--color-edge` | `#B8C9A6` | none | Avatar backgrounds (mid-green items) |
| `--color-mid` | `#5A7A4A` | none | — (available in palette) |
| `--color-olive` | `#3F6B48` | `--primary` (was purple-ish MD3) | Primary button fill, active icon |
| `--color-deep-olive` | `#2F4A38` | none | Primary button hover/pressed state |

**Semantic & Support**

| Token name | New value | ui1 equivalent | Usage |
|---|---|---|---|
| `--color-danger` | `#C54B3C` | `--destructive` | Delete button text, delete icon, danger label |
| `--color-danger-tint` | `#F4D9D4` | `--destructive` (lighter) | Delete button background, danger icon bg |
| `--color-sand` | `#E8DCC2` | none | Avatar background (warm grain items) |
| `--color-rose` | `#E6D4D4` | none | Avatar background (dairy/protein items) |

> **No gradients** are used in the new design. The nav active state is a flat tinted square, not the gradient used in `ui1/`.

---

### Typography

**Font families**

The new design replaces `Quicksand` with a three-font system. All three are Google Fonts and available on the user's machine (confirmed via `get_font_family_info`).

| Role | Family | Weights used | Notes |
|---|---|---|---|
| Display / Heading | **Inter Tight** | 600 (SemiBold) | Tight tracking, compressed letterforms. For large headings. |
| Body / UI | **Inter** | 400, 500, 600 | Normal tracking. All body text, labels, UI strings. |
| Data / Labels | **JetBrains Mono** | 500 | Monospaced. All macro numbers, section headers, status badges, metadata. |

**Type scale**

| Token name | Family | Size | Line-height | Letter-spacing | Weight | Usage |
|---|---|---|---|---|---|---|
| `DISPLAY/40` | Inter Tight | 40px | 44px | -0.02em | 600 | Day name ("Monday."), page headings |
| `HEADING/32` | Inter Tight | 32px | 38px | -0.02em | 600 | Sheet headings ("Add to Lunch.") |
| `TITLE/20` | Inter Tight | 20px | 24px | 0 | 600 | Dish card name, section titles |
| `SUBHEAD/16` | Inter Tight | 16px | 22px | 0 | 600 | Meal section headers ("Lunch") |
| `BODY/14` | Inter | 14px | 21px | 0 | 400 | Descriptions, body copy |
| `CAPTION/12` | Inter | 12px | 18px | 0 | 400 | Dish quantity, secondary info |
| `LABEL/10` | JetBrains Mono | 10px | 12px | 0.1em | 500 | UPPERCASE section labels, "NOT PLANNED", "PER 100G", "STEP 01 · BATTER" |
| `DATA/22` | JetBrains Mono | 22px | 24px | 0 | 500 | Macro numbers ("84", "1,940"), tabular numbers |

> The font change from Quicksand is a **breaking change** for the Next.js `next/font/google` import. The current single load in `layout.tsx` must be replaced with three imports (Inter Tight, Inter, JetBrains Mono). The `Quicksand` import can be fully removed.

---

### Spacing

Strict **8px grid**. All spacing values are multiples of 4 (4 is the minimum).

| Value | Token name | Usage |
|---|---|---|
| 4px | `--space-1` | Hairline, icon-to-label micro gap |
| 8px | `--space-2` | Base unit, chip-to-chip, inline gap |
| 16px | `--space-4` | Card internal padding, row gap |
| 24px | `--space-6` | Screen gutter (horizontal safe edge) |
| 32px | `--space-8` | Section separator |
| 48px | `--space-12` | Touch target height, CTA height |
| 64px | `--space-16` | Major break, page-level gap |

The current `ui1/` uses an ad-hoc mix of Tailwind spacing. This design codifies it into 7 named steps. The 24px screen gutter is the most important to enforce consistently — it governs all content insets.

---

### Border Radii

| Value | Token name | Usage |
|---|---|---|
| 4px | `--radius-xs` | Chip inner, small badge |
| 8px | `--radius-md` | Default — inputs, cards, buttons, icon buttons, nav active state |
| 12px | `--radius-lg` | Cards in component library (dish cards, macro profile card) |
| 9999px | `--radius-full` | Avatars only |

> Current `ui1/` uses `rounded-full` for chips and `rounded-lg` (12px) for cards. The new design uses 8px as the default for most things, 4px for chips specifically. This is a downward shift in roundness — less bubbly, more rectilinear.

---

### Shadows / Elevation

Three levels. All use `rgba(20, 20, 18, ...)` — matching `--color-ink` at low opacity.

| Level | Token name | CSS value | Usage |
|---|---|---|---|
| Flat | `--shadow-flat` | none — tonal only | On-surface cards (use `--color-surface` background to create depth without shadow) |
| Raised | `--shadow-raised` | `0 4px 12px rgba(20,20,18,0.04)` | Sheets, floating cards |
| Float | `--shadow-float` | `0 12px 32px rgba(20,20,18,0.08)` | Modals, bottom sheets, confirm dialogs |

> Current `ui1/` uses heavier Tailwind `shadow-md` / `shadow-lg` values. The new shadows are more subtle — very low opacity tonal shadows consistent with the minimal palette.

---

### Iconography

**Style:** Stroke icons, 1.5px stroke weight, round line caps.

This is a **breaking change from the current stack.** The current `ui1/` uses `@material-symbols/svg-400` which is a filled, Material Design icon set. The new design uses a completely different visual style — thin stroke, outline icons similar to Lucide or Phosphor.

Icons confirmed in designs:
`Add (+)`, `Close (×)`, `Back (<)`, `Search (magnifier)`, `Favorite (heart outline/filled)`, `Sort (lines)`, `Filter (lines)`, `Delete (trash)`, `Edit (pencil)`, `Check (✓)`, `Chevron (›)`, `Upload (arrow-up-box)`, `Calendar`, `Utensils (fork+knife)`, `Pantry (bag)`, `Person (user)`, `Clock`, `More (...)`

The nav icons specifically: Calendar (Menu), Utensils/fork (Dishes), Shopping bag (Pantry), Hamburger/lines (You).

**Recommendation:** See Section 6 (Open Questions) for the icon library decision. The SVGR pipeline in `ui1/icons.ts` stays; only the source SVG files change.

---

### Motion / Transitions

No motion tokens are documented in the style guide. The bottom sheet drag-handle and slide animations are implied by the component but no specific durations or easings are specified.

No changes documented. Carry forward existing `BottomSheet` animation values unless otherwise specified.

---

## 3. Component-by-Component Changes

### Components with token-only changes

These components look correct once color, font, radius, and shadow tokens are swapped — no structural HTML/JSX changes needed.

- **`Dropdown`** — Same structure. Token swap: background → `--color-surface`, border → `--color-border`, text → `--color-ink`.
- **`Checkbox`** — Not visible in any screen but presumably token-only. Active fill → `--color-olive`.
- **`DetailHeader`** — Back `<` icon button structure unchanged. Right-side heart + `...` buttons on dish detail are new additions but fit the existing `DetailHeader` right-slot pattern.

---

### Components with structural changes

**`Button`**

Current: MD3-style, rounded-full or rounded-lg variants, gradient on primary.
New variants needed:

| Variant | Background | Text | Notes |
|---|---|---|---|
| Primary | `--color-olive` (#3F6B48) | White | 48px height, `--radius-md`, full-width capable |
| Secondary | `--color-surface` border | `--color-ink` | Outline style |
| Cancel | transparent | `--color-ink` | Text-only, no background |
| Delete | `--color-danger-tint` | `--color-danger` | Used in BottomActionBar |
| Plan CTA | `--color-tint` (pistachio) | `--color-olive` | Full-width row button with left label + right monospace text + chevron. **New variant.** |
| Inline Add | transparent | `--color-olive` | "+ Add dish" inline text CTA, no button chrome |

No gradient anywhere. Remove the gradient from the current primary button.

---

**`Chip`**

Current: Rounded-full pill, MD3 active/inactive/inactive-with-dot.

New:
- Shape: `--radius-xs` (4px) for tag/filter chips
- Active: background `--color-tint` (#DCE6CE), text `--color-olive`, border none
- Inactive: background `--color-surface`, text `--color-ink`, border `--color-border`
- Font: Inter 500, 16px (SUBHEAD style, but smaller chips use 12px — check per context)
- The "WK 16" week badge is a new chip variant: `--color-ink` background, white text, JetBrains Mono, `--radius-xs`

---

**`WeekNavigator`**

Current: Week arrows + day chip row with dot indicator.

New structure:
- Top bar: `[WK 16 badge] [Apr '26 text] [< chevron] [> chevron]` — horizontal row, all on same line
- Day strip below: stacked letter (LABEL/10, muted) + number (TITLE/20 or 24px JetBrains Mono)
- Active day: `--color-tint` rounded square (`--radius-md`) background on the number
- No explicit dot indicator visible — active day background replaces the dot

---

**`NavigationBar`**

**Structural change.** 5 tabs → 4 tabs.

| Tab | Icon style | Label |
|---|---|---|
| Menu | Calendar (stroke) | Menu |
| Dishes | Utensils / fork (stroke) | Dishes |
| Pantry | Shopping bag (stroke) | Pantry |
| You | Hamburger / lines (stroke) | You *(see Open Questions — all screens show "Menu" placeholder)* |

Active state: `--color-tint` rounded square (`--radius-md`) behind icon only (not label). Icon color → `--color-olive`. Label → `--color-ink`.
Inactive state: icon + label both `--color-muted`.
Background: `--color-surface` with top border `--color-border`.

> **Risk:** The current `NavigationBar` component has a regex in `navigation-bar.tsx` that hides the nav on detail/form pages. This regex references 5 route groups. With the nav restructure and possible route renames (`/ingredients` → `/pantry`), this regex must be updated.

---

**`SearchInput`**

Current: combined search + optional filter button.

New: Search bar (full-width minus gutter) + separate square filter icon button (44×44) to the right. Both are separate elements, not combined into one component. The filter icon is a standalone `IconButton`.

- Background: `--color-surface`
- Border: `--color-border` (1px)
- Radius: `--radius-md` (8px)
- Placeholder: BODY/14, `--color-placeholder`
- Search icon: stroke, left-aligned inside

---

**`TextInput`**

Current: Outlined input with floating label (MD3-style).

New: **Label-above pattern.** Label sits above the input, uppercase, LABEL/10 (JetBrains Mono). Input is a flat Surface rectangle, no floating animation.

- Label: JetBrains Mono 10px, 0.1em tracking, uppercase, `--color-secondary`
- Input area: `--color-surface` background, `--color-border` border, `--radius-md`
- Active text: `--color-ink`, BODY/14 or TITLE/20 depending on context

This is a significant behavioral change — no floating label animation. The `TextInput` component's floating label logic can be removed.

---

**`MacrosBar`**

Current: MD3-style row of 4–5 macro pills.

New: Two variants:

*Menu day totals (compact, top of menu):*
- 4 columns: PROTEIN | CARBS | FAT | KCAL
- Label: LABEL/10 JetBrains Mono uppercase
- Value: DATA/22 JetBrains Mono + small "g" in Inter
- No dividers, horizontal layout

*Dish detail (full-width card, Tint background):*
- 4 columns with vertical dividers (1px `--color-border`)
- MACRO PROFILE label top-left, PER 100 G top-right (both LABEL/10)
- Values: DATA/22 JetBrains Mono (e.g., "21g")
- Labels below each value: LABEL/10 (PROTEIN, CARBS, FAT, FIBRE)
- Energy row below: ENERGY label + horizontal rule + "571 kcal" right-aligned

---

**`DishCard`**

Current: Two variants (meal-plan card with image, dish-list card 2-col grid).

New variants needed:

*Menu meal card (remains image-based):*
- 72×72 rounded square image thumbnail (`--radius-md`)
- Name: TITLE/20 Inter Tight
- Quantity: CAPTION/12 Inter, `--color-secondary`
- Protein value right-aligned: DATA/22 JetBrains Mono + "g"
- No explicit favorite icon on menu cards

*Dish list row (new style):*
- 72×72 `InitialAvatar` (letter badge, colored bg) — see New Components
- "LAST MADE · FEB 02" in LABEL/10 above the name
- Name: TITLE/20 Inter Tight
- Macros: "13P  33C  7F  7 FIB" in LABEL/10 JetBrains Mono, `--color-secondary`
- Heart icon right-aligned (outline = not favorited, filled red = favorited)
- No disclosure chevron

*Dish picker row (in bottom sheet):*
- 64×64 `InitialAvatar`
- Name: SUBHEAD/16
- Macros: "28P  65C  9F  460 KCAL" in LABEL/10
- `+` icon button right-aligned (`--radius-md` rounded square, `--color-tint` bg)

---

**`MealSection`**

Current: Section title + macros + cards + add button.

New structure:
- Header row: "Lunch" (SUBHEAD/16, Inter Tight) + "12:30" (CAPTION/12, muted) left, "29P · 90C · 11F" (LABEL/10 monospace) right
- When planned: dish cards stacked, then "+ Add dish" inline text CTA below
- When empty ("NOT PLANNED" state): shows "not planned" in LABEL/10 right-aligned, then the Plan CTA row below
- Plan CTA row: pistachio-tinted full-width row — `+` icon + "Plan dinner" (SUBHEAD/16 Inter Tight) left, "PICK FROM DISHES" (LABEL/10 JetBrains Mono uppercase) + `›` chevron right

---

**`EmptyState`**

Current: Emoji (🍲 / 🍝) + text, inside `MealSection`.

New: SVG illustration (simple fork + circle/plate shape, stroke style, muted color) + "No dishes yet" BODY/14 text. The illustration is a bespoke SVG asset, not an icon from the set. This component is used inside the empty meal section card.

---

**`BottomSheet`**

Current: Portal-based drawer with slide animation.

New: Same portal + slide pattern. Visual changes:
- Drag handle: short pill, `--color-border`, centered at top
- Background: white (`#FFFFFF`, not `--color-surface` — creates contrast from canvas)
- `--shadow-float` applied

Sheet header in dish picker: Close `×` icon top-left, date badge top-right, then HEADING/32 title + LABEL/10 subtitle.

---

**`SortMenu`**

Current: Anchored dropdown popover.

New: **Replaced by a full BottomSheet.** The sort UI is a bottom sheet with:
- LABEL/10 "SORT BY" label
- HEADING/32 "How should we order?"
- Radio row list: each row has `IconButton` + label (SUBHEAD/16) + subtitle (LABEL/10 uppercase) + radio/check indicator
- Primary button "Apply sort" at bottom

`SortMenu` as a component can be deprecated. Logic moves into the `BottomSheet` + new `RadioRow` component.

---

**`FormFooter`**

Current: Sticky Cancel / Save bar.

New: Two equal-width buttons side by side at screen bottom, separated by gap:
- Cancel: transparent/text style, SUBHEAD/16
- Save: Primary button (`--color-olive`), SUBHEAD/16

The `disabled` prop on save button carries forward.

---

**`BottomActionBar`**

Current: Fixed Delete + Edit bar on detail pages.

New: Two equal-width buttons side by side, NOT fixed overlay (appears to be inline at page bottom):
- Delete: `--color-danger-tint` background, `--color-danger` text, trash icon
- Edit: `--color-olive` background, white text, pencil icon

---

**`ConfirmDialog`**

Current: Basic confirm with title + description + destructive button.

New: Richer card dialog:
- Warning icon in `--color-danger-tint` circle at top
- "DELETE DISH" in LABEL/10 `--color-danger` (JetBrains Mono uppercase)
- Title: HEADING/32 Inter Tight ("Remove 2 Protein Pancakes?")
- Body: BODY/14 description
- "USED IN" metadata row: "2 MENUS · 3 SLOTS" + pill chips for specific slots ("Mon lunch", "Wed lunch", "Sat dinner")
- "Delete dish" full-width Primary Danger button
- "Cancel" text-only button below

The slot chips and "used in" data need to be passed as props. This requires a query for menu usage — note this data isn't currently fetched when opening the dialog.

---

**`PageHeader`**

Current: Title + optional Add button.

New: Two-row structure:
- Row 1: Section count / metadata in LABEL/10 JetBrains Mono (e.g., "24 DISHES", "83 INGREDIENTS · 4 CATEGORIES")
- Row 2: DISPLAY/40 Inter Tight page title with `.` suffix ("Dishes.", "Pantry.")
- Right side: `+ New` pill button (`--color-olive` bg, white text, `--radius-full`)

---

**`IngredientRow`** and **`IngredientTable`**

The horizontal-scroll `IngredientTable` is **deprecated** in the new design.

New ingredient list row (Pantry screen):
- Left: 44×44 `InitialAvatar` (2-letter abbreviation, warm-tinted background)
- Middle: Name (SUBHEAD/16) + "PER 100G" (LABEL/10 muted)
- Right: three monospace numbers in columns: P / C / F (LABEL/10 headers, DATA numbers)

New ingredient detail view (see New Components — `IngredientDetailPage`).

---

### Components to deprecate

| Component | Reason |
|---|---|
| `IngredientTable` | Replaced by plain `IngredientRow` list — no horizontal scroll table |
| `SortMenu` (anchored dropdown) | Replaced by a `SortBottomSheet` pattern |
| Quicksand font | Replaced by Inter Tight + Inter + JetBrains Mono |
| `src/components/ui/` folder | Already dead, delete in this pass (per `ui-design.md` recommendation) |

---

### New components needed

**`InitialAvatar`**
Letter-badge avatar. Takes a name string, derives 1–2 uppercase initials, assigns a background color from a seeded palette (warm sand, rose, edge, tint — based on name hash or category). Sizes: 72×72 (dish list), 64×64 (dish picker), 44×44 (pantry row), 56×56 (detail page), 36×36 (confirm dialog slot).

**`SortBottomSheet`**
Bottom sheet variant with radio row list and "Apply" CTA. Contains `RadioRow` items. Replaces `SortMenu`.

**`RadioRow`**
Row with: icon slot + label (SUBHEAD/16) + subtitle (LABEL/10 uppercase) + trailing radio indicator (circle outline / filled check in `--color-olive`). Active row background: `--color-tint`.

**`PlanCta`** (or new `Button` variant)
Full-width pistachio row CTA: `+` icon + meal name left, "PICK FROM DISHES" monospace label + `›` chevron right. Used in empty and partially-planned meal sections.

**`IngredientDetailPage`** (screen, not a component per se)
New page at something like `/pantry/[id]`. Contains: back header with category label + `...` button, `InitialAvatar` (56×56), name (TITLE/20), "USED IN N DISHES" (LABEL/10), `MacroProfileCard` (Tint bg), "Used in" list of dish rows with thumbnail + name + grams.

**`MacroProfileCard`**
The pistachio-background macro display on ingredient detail. 4 columns with dividers + energy row. Distinct from `MacrosBar`.

**`AIGenerateSheet`**
Bottom sheet for AI-assisted ingredient macro generation. Contains: "GENERATE WITH AI" LABEL/10 header, HEADING/32 prompt, description text, `PROMPT` textarea with char count + READY badge, `TRY` suggestion chips, `PREVIEW · PER 100 G` card with `EST.` badge + macro values, Regenerate + "Use these values" buttons. **This implies a backend AI integration — see Section 5.**

**`AccountPage`**
New screen at something like `/you`. Profile avatar (56×56 circle, Tint bg, initial letter) + name + email. Log out row (icon + label + subtitle + `›`). Version footer ("KHAANA · v0.1.0" + "MORE SOON").

---

## 4. Screen-Level Concerns

### Menu

**Layout structure:** Unchanged. Week navigator → day header → macro totals → meal sections → nav.

**Changes:**
- Day header is now DISPLAY/40 ("Monday.") + date in LABEL/10 below — more editorial than current
- Macro totals strip is a 4-col DATA/22 JetBrains Mono row (no chart/bar)
- Empty meal state uses inline `PlanCta` row (pistachio background) instead of a generic add button
- "+ Add dish" in a planned section is inline text, no button chrome

**New states needed:**
- "not planned" label on empty meal section header (already exists conceptually)
- The `PlanCta` row is the primary CTA for empty slots, different from the current `EmptyState`

**No new data requirements** beyond existing `useWeeklyPlan` hook.

---

### Dishes (was Recipes)

**Layout structure:** Changed from 2-col grid to single-column list.

**Changes:**
- `PageHeader` with count ("24 DISHES") + DISPLAY/40 heading ("Dishes.")
- Search + separate filter `IconButton`
- Filter chips: All / Lunch / Dinner / Snack / High protein (same as today)
- Each dish is a full-width row with `InitialAvatar`, LAST MADE date, name, macro summary, heart
- Sort is now a `SortBottomSheet` (4 options: Alphabetical, Protein content, Recently made, Favorites first)

**Dish detail:**
- Full-width hero image with `--radius-lg` and a tag chip overlaid (bottom-left)
- Back `<` + heart + `...` in header (the `...` likely opens an action sheet — not designed)
- HEADING/32 dish name
- "SERVES N · NNG · LAST MADE MMM DD" in LABEL/10 monospace
- 4-col macro strip (no Tint background on this one — flat)
- **Ingredients:** plain rows (Name left, "N g" right) — no table/scrollable column layout
- **Method:** STEP 01 · BATTER label (LABEL/10) + body text. New structured field, not just Tiptap blob.
- `BottomActionBar`: Delete (Danger tint) + Edit details (Olive)

**Method rendering (decided April 26, 2026 — Option A):** Render Tiptap HTML as-is. No schema change. STEP structure is a Tiptap formatting convention — users can apply it manually using Tiptap headings. The app outputs whatever HTML is in `description`.

**New form (New/Edit dish):**
- "New dish." DISPLAY/40 heading + "FILL IN DETAILS" LABEL/10 subtitle
- Full-width photo upload zone at top (dashed border, Upload icon + text)
- NAME / TAGS / INGREDIENTS / DESCRIPTION sections with LABEL/10 uppercase labels
- Tags: pistachio chips with `×` dismiss
- Ingredients: each added ingredient shows as a row with name, grams, `×` remove
- `+ Add ingredient` full-width secondary button
- Description: Tiptap with H1 H2 B I U formatting buttons (unchanged from today)
- Footer: Cancel + "Save dish" buttons

**New states:** "DRAFT" badge in header (top right) while unsaved.

---

### Pantry (was Ingredients)

**Layout structure:** Significantly restructured.

**Categories decision (April 26, 2026 — Option A confirmed, designs updated):** Categories are deferred. No schema migration in this pass. Pantry ships as a flat ingredient list.

**Changes:**
- Renamed route: `/ingredients` → `/pantry`
- `PageHeader` count label: "83 INGREDIENTS" (LABEL/10 JetBrains Mono) above "Pantry." DISPLAY/40 ✅
- No filter chips ✅
- No section headers or category grouping ✅
- Row: `InitialAvatar` (44×44) + name + "PER 100G" label + P / C / F columns

**New ingredient form:**
- NAME input (label-above, LABEL/10)
- MACROS: 4 separate small input boxes side-by-side (PROTEIN / CARBS / FAT / FIBRE), each with value + "g" suffix
- AI hint card (pistachio tint bg): "Looks right? Generated from USDA data. TAP ANY FIELD TO EDIT" — display only in this pass; no AI integration wired up
- COMPUTED ENERGY row (display only, auto-calculated from macro values)
- No CATEGORY field ✅
- "DRAFT" badge in header while unsaved
- Cancel + "Save ingredient" footer buttons

**Screens deferred to Phase 5+:**
- Ingredient detail page (`/pantry/[id]`) — still designed with category breadcrumb; out of scope this pass
- AI generate sheet — still in design file (429-0); deferred

---

### Lists

**Decision (April 26, 2026): Deprecated in this redesign. Do not delete — comment out and hide all Lists code so it can be re-enabled later with minimal effort.**

Implementation approach:
- Comment out the `/lists` route folder in `src/app/(dashboard)/lists/` (add a `// HIDDEN` wrapper or rename to `_lists/` to exclude from Next.js routing)
- Comment out the `lists` feature module exports in `src/features/lists/index.ts`
- Remove the Lists `NavItem` from `NavigationBar` (nav drops to 4 tabs)
- Keep all DB tables (`lists`, `items`), RLS policies, React Query hooks, and types intact — just unexported/unreferenced
- Keep the `ListCard` and `ListItem` components in `ui1/` but comment them out of any barrel exports

---

### Auth

**Not designed.** No auth screens exist in the file. The current auth flow (login, signup wizard, forgot-password, reset-password, invite) should be preserved unchanged until a dedicated auth design is produced.

---

## 5. New Patterns or Concepts

### 1. Three-font system with JetBrains Mono for all data

**What:** Every numeric macro value, every metadata label, every badge uses JetBrains Mono — creating a clear visual distinction between editorial content (Inter Tight, Inter) and data/metadata.

**Feasibility:** High. JetBrains Mono is a Google Font, available via `next/font/google`. Add a second font import to `layout.tsx`. Expose as a CSS variable (`--font-mono`). The font currently in `globals.css` is Quicksand; that load is replaced. The `ui1/` typography utility classes (`.text-heading-1` etc.) need to be redefined to use the new families.

**Stack fit:** Clean. No paid deps, no new infrastructure.

---

### 2. Stroke icon set (1.5px, round caps)

**What:** All icons are stroke-style, not the current filled Material Symbols.

**Decision (April 26, 2026): Use Lucide React.** Closest aesthetic match (stroke, round caps, ~1000 icons, MIT). The existing ban on Lucide in active feature screens is superseded by a new rule: Lucide may be imported **only in `src/components/ui1/icons.ts`** and nowhere else. Feature screens import from `ui1/icons.ts` as before — the ban on direct Lucide imports in feature code remains.

**Migration:**
- `pnpm add lucide-react`
- Remove `@material-symbols/svg-400` and its SVGR config
- Rewrite `ui1/icons.ts` to re-export named Lucide components with the same interface the codebase expects
- Update every component that imports from `ui1/icons.ts` (mechanical — names will change)
- SVGR pipeline can be removed from `next.config.js` and `pnpm dev --webpack` flag may no longer be needed (verify — this was the reason for the webpack requirement)

**Risk:** Switching icon sets touches every component. Do this as a single dedicated Phase 2 prompt to Antigravity with an exhaustive "Files changed" list.

---

### 3. AI-assisted ingredient macro generation

**Decision (April 26, 2026): Deferred. Not in scope for this reskin.**

The Pantry screen will show a simplified add-ingredient form (manual macro entry only). The `AIGenerateSheet` component and any LLM integration are Phase 5+.

---

### 4. Ingredient categories

**Decision (April 26, 2026): Deferred. Not in scope for this reskin.**

The Pantry list will not group by category in this pass. Filter chips with counts are also deferred. The Pantry screen will use the existing flat ingredient list structure, reskinned to the new row layout (InitialAvatar + name + macro numbers). The category dropdown in the add form is also excluded.

---

### 5. Label-above input pattern

**What:** All form inputs use uppercase JetBrains Mono labels above the field, not floating labels.

**Feasibility:** High. Simpler than the current floating label animation. The `TextInput` component becomes stateless from a label perspective — no animation logic, just a label + input stacked vertically.

---

### 6. `InitialAvatar` color seeding

**What:** Dish and ingredient avatars use colored backgrounds derived from the item's name or category. Distinct colors seen: warm sand (grains), rose (dairy), edge-green (pistachio-adjacent items), tint (active/selected).

**Feasibility:** High. A deterministic hash of the first letter or category can map to one of 4–5 background colors from the palette. No external dependency.

---

## 6. Open Questions

All questions resolved April 26, 2026. No open items remain — implementation is unblocked.

| # | Question | Decision |
|---|---|---|
| 1 | What happens to Lists? | **Hidden, not deleted.** Comment out route + feature exports. Keep DB, hooks, components intact. Re-enable later with minimal effort. |
| 2 | Nav 4th tab label? | **"You"** — intentional rename. Shows profile card + logout for now; list can grow later. |
| 3 | Icon library? | **Lucide React** — only imported inside `ui1/icons.ts` barrel, never directly in feature code. Ban on direct Lucide imports in feature screens remains. |
| 4 | Route rename `/ingredients` → `/pantry`? | **Yes.** URL, nav label, and page title all become "pantry". Update middleware public routes and `NavigationBar` regex. |
| 5 | AI ingredient generation in scope? | **Deferred — Phase 5+.** Manual macro entry only in this reskin. |
| 6 | Ingredient categories in scope? | **Deferred — Phase 5+.** No schema migration. Pantry screen uses flat list (confirmed via updated designs April 26, 2026). |
| 7 | Ingredient detail page in scope? | **Deferred — Phase 5+.** |
| 8 | Auth screens? | **Deferred.** Current auth flow unchanged visually. |
| 9 | Method as structured steps? | **Option A — no schema change.** Tiptap HTML rendered as-is. STEP structure is user's responsibility via Tiptap formatting. |
| 10 | Delete confirm "used in" data? | **Deferred.** Simplified confirm dialog only — no slot chips, no usage query in this pass. |
| 11 | Pantry list subtitle text? | **"83 INGREDIENTS"** — confirmed in updated design (April 26, 2026). |
| 12 | CATEGORY dropdown in new ingredient form? | **Removed from design** — confirmed in updated design (April 26, 2026). Form is NAME → MACROS → AI hint → COMPUTED ENERGY. |

---

## 7. Recommended Implementation Approach

### Recommendation: **C — Hybrid, phased**

The design has both token-only changes and structural component changes. Neither pure approach A nor pure approach B works alone.

**Proposed phases:**

---

**Phase 0 — Font + token swap** *(low risk, high visual impact — one Antigravity prompt)*

Scope: `globals.css`, `layout.tsx`, typography utility classes only. No component files.

- Replace Quicksand font import in `layout.tsx` with three `next/font/google` imports: Inter Tight, Inter, JetBrains Mono
- Update all CSS custom properties in `globals.css`: color tokens, radius tokens, shadow tokens
- Update `@theme inline` block to reference new CSS variables
- Redefine typography utility classes (`.text-heading-1` → `.text-display-40` etc.) per new scale
- **QA checkpoint before proceeding:** All existing screens must render. Expect overflow/spacing regressions from the larger Inter Tight headings — fix them as a sweep in this same prompt, not in later phases.

---

**Phase 1 — Icon system migration** *(do as one exhaustive prompt — touches every component)*

Moved before atoms so all subsequent components are built against the final icon system. No stubs, no two-pass work.

- `pnpm add lucide-react`
- Remove `@material-symbols/svg-400` from `package.json`
- Remove SVGR transform from `next.config.js`
- Rewrite `src/components/ui1/icons.ts` to re-export named Lucide components with the same export names the codebase currently expects (e.g. `IconAdd`, `IconClose`, `IconBack`, etc.)
- Fix every import of icons across all `ui1/` components and any feature files that currently import from `ui1/icons.ts`
- **Verify after:** `pnpm typecheck` clean. Test if `pnpm dev` (without `--webpack`) now works — Turbopack may become available once SVGR is removed. If so, update `package.json` dev script and `docs/CLAUDE.md` build section.

---

**Phase 2 — Atom components** *(one component per Antigravity prompt)*

All atoms now use Lucide icons directly from Phase 1's rewritten `ui1/icons.ts`. No stubs needed.

Each of the following is a separate prompt:

- **`Button`** — new variants: primary (olive), danger-tint (for delete), Plan CTA (pistachio row, left label + right monospace + chevron), inline text Add. Remove gradient. Keep existing variant names where possible to minimise call-site changes.
- **`Chip`** — new active (`--color-tint` bg, olive text, 4px radius) / inactive (surface bg, border) styles. New `week-badge` variant (ink bg, white text, JetBrains Mono).
- **`TextInput`** — label-above pattern: LABEL/10 JetBrains Mono uppercase label above input, no floating animation. Surface bg, border, 8px radius.
- **`SearchInput`** — search field (full width minus filter slot) + separate 44×44 square `IconButton` for filter. Not combined.
- **`IconButton`** — rounded-square (8px radius), surface background. Sizes: 32×32, 44×44. Danger variant uses `--color-danger` icon on `--color-danger-tint` bg.

---

**Phase 3A — Building-block molecules/organisms** *(no dependencies on other new components — one prompt each)*

These can be done without any Phase 3B components being ready:

- **`InitialAvatar`** — letter-badge component. Props: `name: string`, `size: 44 | 56 | 64 | 72`. Derives 1–2 uppercase initials; background color seeded deterministically from first character (4 options from palette: sand, rose, edge, tint).
- **`BottomSheet`** — visual update only: drag handle pill (`--color-border`), white background (not surface), `--shadow-float`. Portal + slide animation unchanged.
- **`PageHeader`** — count label row (LABEL/10 JetBrains Mono) above DISPLAY/40 Inter Tight heading. Right slot: `+ New` pill button.
- **`FormFooter`** — two equal-width buttons (Cancel text-style + Save primary). Remove existing sticky bar chrome.
- **`BottomActionBar`** — two equal-width buttons side by side: Delete (danger-tint bg, danger text, trash icon) + Edit (olive bg, white, pencil icon).
- **`ConfirmDialog`** — simplified: warning icon circle (danger-tint bg) + danger-color label + heading + body + primary danger button + cancel text link. No slot chips (deferred).

---

**Phase 3B — Composite molecules** *(depend on `InitialAvatar` and atom updates from Phase 2 — one prompt each)*

- **`MacrosBar`** — two variants. Menu strip: 4-col inline row, LABEL/10 header + DATA/22 value + Inter "g" suffix, no background. Detail card: Tint background, 4 columns with 1px dividers, MACRO PROFILE / PER 100 G headers, energy row below.
- **`WeekNavigator`** — WK badge (ink bg, white, JetBrains Mono) + month text + chevron nav on one row. Day strip: letter (LABEL/10 muted) + number (24px JetBrains Mono) stacked, active day gets `--color-tint` rounded-square background.
- **`DishCard`** — two new variants. List row: `InitialAvatar` (72×72) + LAST MADE label + name (TITLE/20) + macro summary (LABEL/10) + heart icon. Picker row: `InitialAvatar` (64×64) + name + macros + `+` icon button (tint bg).
- **`MealSection`** + **`PlanCta`** — `MealSection` header row: meal name (SUBHEAD/16) + time (CAPTION/12) left, macro summary (LABEL/10) right. Planned: dish cards + inline "+ Add dish" text CTA. Empty: "not planned" label + `PlanCta` row (tint bg, + icon + meal name left, "PICK FROM DISHES" monospace + › right).
- **`EmptyState`** — SVG illustration (fork + plate, stroke style, muted) + "No dishes yet" BODY/14. Replace emoji placeholders.

---

**Phase 3C — Pattern replacements** *(one prompt each)*

- **`SortBottomSheet`** + **`RadioRow`** — New bottom sheet: LABEL/10 "SORT BY" + HEADING/32 question + radio rows (icon + label SUBHEAD/16 + subtitle LABEL/10 + trailing radio indicator, active row tint bg) + "Apply sort" primary button. Retire `SortMenu` anchored dropdown — it is not used after this phase.
- **`NavigationBar`** — restructure to 4 tabs: Menu, Dishes, Pantry, You. Active state: `--color-tint` rounded-square (8px radius) behind icon only. Inactive: muted icon + muted label. Update route regex for new `/pantry` route and removed `/lists` route. Tab label text: Inter 10px or CAPTION/12 (match design).

---

**Phase 4 — Screen-level updates** *(one screen per Antigravity prompt — highest risk)*

Do the infrastructure steps first as a single prompt, then screens individually:

**4-infra (one prompt):**
- Hide Lists: rename `src/app/(dashboard)/lists/` → `src/app/(dashboard)/_lists/` (excluded from Next.js routing); add `// LISTS HIDDEN — re-enable by renaming _lists/ → lists/` comment to `src/features/lists/index.ts` top; comment out `ListCard` and `ListItem` from `ui1/` barrel export
- Route rename: create `src/app/(dashboard)/pantry/` mirroring `src/app/(dashboard)/ingredients/`; update `NavigationBar` href; grep and update all `router.push('/ingredients')` and `href="/ingredients"` references; update `middleware.ts` if `/ingredients` appears there

**4-menu (one prompt):** Menu screen reskin — editorial day header, macro strip, meal sections with new `MealSection` + `PlanCta`

**4-dishes-list (one prompt):** Dishes list — flat single-column rows with `InitialAvatar`, LAST MADE date, macro summary, heart

**4-dish-detail (one prompt):** Dish detail — full-width hero image, label-above macro strip, plain ingredient rows, Tiptap method render, new `BottomActionBar`

**4-dish-form (one prompt):** Dish form — full-width photo upload zone at top, label-above NAME/TAGS/INGREDIENTS/DESCRIPTION, "DRAFT" badge in header

**4-pantry-list (one prompt):** Pantry list — flat `IngredientRow` with `InitialAvatar` (44×44), name + "PER 100G" + P/C/F columns. No category grouping (deferred). Delete `IngredientTable` component.

**4-pantry-form (one prompt):** Pantry add/edit form — label-above inputs, 4 separate macro input boxes (PROTEIN / CARBS / FAT / FIBRE), computed energy display

**4-you (one prompt):** You / Account screen — new page at `/you`; profile avatar (initials, tint bg, 56×56) + name + email; Log out row; version footer

**4-cleanup (one prompt):** Delete `src/components/ui/` folder; delete `SortMenu` component (replaced by `SortBottomSheet`); run `pnpm typecheck` and `pnpm lint` clean

---

**Phase 5 — Net-new features** *(separate workstream after reskin ships — each needs its own decision doc)*

- AI ingredient generation (LLM API route + `AIGenerateSheet` component)
- Ingredient categories (schema migration + backfill 83 preseeded rows + category grouping in Pantry)
- Ingredient detail page (`/pantry/[id]`)
- Lists re-enable (rename `_lists/` → `lists/`, restore barrel exports, add nav tab)

---

**Risks to flag:**

- **Font change breaks layout everywhere.** Inter Tight at 40px for page headings is significantly larger than current Quicksand headings. Expect overflow and spacing regressions across all screens in Phase 0. Budget a full QA sweep before moving to Phase 1.
- **Icon library swap is high-volume.** Every component referencing icons needs touching. Do this as one single focused Antigravity prompt with an exhaustive file list — do not interleave with other component changes.
- **SVGR may no longer be needed after Lucide migration.** Lucide ships pre-built React components; no SVG import pipeline required. If SVGR was the only reason for `pnpm dev --webpack`, Turbopack may become available again. Test explicitly — do not assume.
- **Route rename `/ingredients` → `/pantry` touches middleware.** The middleware public route list does not include `/ingredients` today (it's a protected route), but the `NavigationBar` regex and any hardcoded `router.push('/ingredients')` calls in feature code all need updating. Do a codebase grep for `/ingredients` before writing the Phase 4 prompt.
- **`ConfirmDialog` "used in" slot chips are deferred.** Ship simplified dialog (title + description + delete button) only. Do not build the slot chip query in this pass.

---

*Spec written April 25, 2026. Decisions recorded April 26, 2026. Update this file if designs change before implementation begins.*
