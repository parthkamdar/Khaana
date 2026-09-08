# Khaana V2 — Product Requirements Document (Design Input)

> **Version:** 1.0 (Aug 2026) · **Purpose:** Input to wireframing. Everything a designer needs to produce V2 screens without re-deriving product decisions from scratch.
> **Companion docs:** `Khaana_Context.md` (why), `Khaana_Execution_Plan.md` (build phases), `Khaana_System_Architecture.md` (system-level diagrams), `Khaana_Design_Context.md` (retained `ui1` components + reuse status).
> **Schema status:** Phase 0 + Phase 1 are built and verified live on the new Supabase project. Table/column names in this doc are the *actual* schema, not conceptual — build wireframes against them directly.

---

## 1. Product Summary

Khaana V2 is a **meal autopilot**, not a meal planner. It hands a household a pre-filled week to edit in seconds, instead of asking them to author one from scratch.

**Core insight:** the household repeats the same dishes, shuffling them across weeks. Planning is arrangement, not authoring.

**Primary job:** effortlessly plan the week's meals so the household stops carrying the mental load of impromptu decisions.

**The two loops:**
- **Weekly (Saturday evening):** system proposes next week (copy of last week, or a cold-start prompt), household reviews/edits in the PWA.
- **Daily (nightly):** system shows tomorrow's meal, household keeps or swaps.

**Channel:** one shared household Telegram group receives both nudges and deep-links into the PWA. The PWA is the only place CRUD happens.

---

## 2. Design Principles (apply to every screen)

- **Editing, not authoring.** Every screen should feel like adjusting something that already exists, not filling a blank form. Defaults and pre-fills over empty inputs wherever data exists.
- **Nothing is required except a dish's name.** Type, description, image, and quantity are all optional everywhere. Never gate progress on them.
- **Confirming an unchanged proposal should be near-zero effort.** If the Saturday plan needs no edits, finishing it should be close to one tap.
- **No macro or ingredient UI, anywhere.** If a screen implies "how much protein is in this" or "do we have this ingredient," it's out of scope — flag it rather than design it.
- **Mobile-first, Android, one-handed use.** This gets used while talking to the cook or standing in a kitchen.

---

## 3. Scope for This Design Pass

### In scope (new wireframes needed)
- Weekly Plan view (the core screen) — filled and empty states
- Meal slot / component editor
- Dishes list, dish detail, dish add/edit form
- Cold-start seed picker
- Telegram connection setup (new — didn't exist in V1)
- Updated navigation shell (Ingredients tab removed)

### Out of scope for this pass
- **Auth screens** (login, signup, invite, password reset) — unchanged from V1, already built, do not redesign.
- **Lists feature** (general household checklists) — untouched by the V2 pivot; it never referenced ingredients or macros. Existing implementation and component specs (`ListCard`, `ListItem`) remain valid as-is. **Flag to confirm:** nothing in our V2 discussion decided to keep or cut this feature — it's carrying over by default because nothing said to remove it. Confirm before wireframing time gets spent elsewhere assuming it's gone.
- **Any ingredient, macro, or nutrition UI** — deleted domain, not coming back in v0.
- **Smart rotation UI** — v0 rotation is dumb (copy last week); no ranking/suggestion UI needed yet.

---

## 4. Information Architecture

**Bottom navigation (proposed — down from 5 tabs to 4):**

| Old (V1) | New (V2) | Notes |
|---|---|---|
| Menu | Menu | Weekly Plan view |
| Dishes | Dishes | Same tab, new content model |
| Ingredients | *(removed)* | Domain deleted |
| Lists | Lists | Carries over unchanged — pending confirmation above |
| Profile | Profile | Was a WIP placeholder in V1; now needs to be real — this is where Telegram connection status lives |

```mermaid
flowchart LR
    Nav[Bottom Navigation] --> Menu[Menu<br/>Weekly Plan]
    Nav --> Dishes[Dishes<br/>Pool browse/manage]
    Nav --> Lists[Lists<br/>unchanged, tbc]
    Nav --> Profile[Profile<br/>Telegram + logout]
```

---

## 5. Screen Inventory

| # | Screen | Purpose | New or adapted | Phase |
|---|---|---|---|---|
| 1 | Weekly Plan — filled | View/edit the current week's Mon–Sat lunch+dinner | Adapted (structure holds, content model changes) | 2 |
| 2 | Weekly Plan — empty | No plan exists yet for this week | Adapted | 2 |
| 3 | Meal slot / component editor | Add/remove/reorder components in one slot | New interaction | 2 |
| 4 | Dishes list | Browse/search the dish pool | Adapted (drop macros row) | 2 |
| 5 | Dish detail | View one dish's name/type/description/image | Adapted (drop ingredients table) | 2 |
| 6 | Dish add/edit form | Create or edit a dish | Adapted (drop ingredient picker) | 2 |
| 7 | Cold-start seed picker | First-time dish pool bootstrap | New | 2 |
| 8 | Telegram connection setup | Bind household to a group chat | New | 2 (setup UI) / 3 (backend) |

---

## 6. User Flows

### 6.1 Cold start — household has zero dishes

```mermaid
flowchart TD
    A[Household has zero dishes] --> B["Saturday nudge: 'Let's build your dish list'"]
    B --> C[User opens PWA via deep link]
    C --> D[Seed picker: ~50-100 curated dishes, grouped by type]
    D --> E[Multi-select dishes to add]
    E --> F[Selected dishes created in household pool]
    F --> G[Weekly Plan view: Mon-Sat, all slots empty]
    G --> H[User adds components to slots manually]
    H --> I[First week confirmed]
```

**Data needed:** seed list (static, not from `dishes` — a fixed curated set shipped with the app), then writes to `dishes` (one row per selection).
**Outcome:** a household starting from nothing has a usable first week without ever seeing a blank ingredient/macro form. Success = time from first open to a confirmed week, measured in minutes not sessions.

### 6.2 Saturday warm start — plan exists

```mermaid
flowchart TD
    A[Prior week's plan exists] --> B[System copies last week's meal_slots + meal_components into new weekly_plans row]
    B --> C[Bot posts nudge to group chat, deep link attached]
    C --> D[User taps deep link]
    D --> E[Weekly Plan view opens, pre-filled with copied plan]
    E --> F{Changes needed?}
    F -->|No| G[Confirm as-is]
    F -->|Yes| H[Edit one or more slots]
    H --> G
    G --> I[Week finalized, Mon-Sat]
```

**Data needed:** most recent `weekly_plans` row for the household, its `meal_slots` + `meal_components` (joined to `dishes`), copied into a new `weekly_plans` row for the new `week_start`.
**Outcome:** confirming an unchanged week should require close to one tap. This is the single most important interaction in the product — it's where the "effortless" thesis is proven or broken.

### 6.3 Add or edit a dish

```mermaid
flowchart TD
    A[Entry point] -->|From Dishes list| B[Tap + Add]
    A -->|From component search, no match found| C["Tap 'Create new dish'"]
    B --> D[Dish form: name - required]
    C --> D
    D --> E[Optional: type, description, image]
    E --> F[Save]
    F -->|From Dishes list| G[Return to Dishes list]
    F -->|From meal editor| H[New dish auto-selected into the component being added]
```

**Data needed:** writes to `dishes` (household_id, name, type, description, image_url — all but name nullable).
**Outcome:** creating a dish inline while planning a meal should never feel like leaving the planning flow — it's a sub-step, not a context switch.

### 6.4 Edit a meal slot's components

```mermaid
flowchart TD
    A[Weekly Plan: tap a meal slot] --> B[Slot editor: current components listed]
    B --> C{Action}
    C -->|Add| D[Search dish pool, or create new - see 6.3]
    D --> E[Optional: enter free-text quantity]
    E --> F[Component added]
    C -->|Remove| G[Component removed]
    C -->|Reorder| H[Drag/reposition]
    F --> I[Slot saved, return to Weekly Plan]
    G --> I
    H --> I
```

**Data needed:** `meal_components` for the slot (`meal_slot_id`, `dish_id`, `quantity_text`, `position`) — full CRUD.
**Outcome:** this is where the "sabzi + roti + rice stay the same, dal varies" behavior has to feel natural — swapping one component must not require touching the others.

### 6.5 Nightly keep/swap

```mermaid
flowchart TD
    A[Nightly cron fires] --> B[Bot posts tomorrow's meal components to group chat]
    B --> C{User decision}
    C -->|Keep| D["No action taken - proposed default, confirm with design"]
    C -->|Swap| E["Tap 'Edit in app' deep link"]
    E --> F[Opens directly to that day/slot in the component editor - see 6.4]
    F --> G[Swap a component]
    D --> H[Household manually checks pantry / orders groceries]
    G --> H
```

**Data needed:** read-only — tomorrow's `meal_slots` + `meal_components` for the nudge content; write path reuses 6.4.
**Open design question:** does "keep" require an explicit tap/reaction in Telegram, or is silence treated as keep? Flagged in §9 — this changes both the Telegram message design and whether any PWA screen is needed for a pure "keep."
**Outcome:** the system never touches ingredients or pantry state — that step is 100% human, by design. The nudge's only job is surfacing the decision at the right moment.

### 6.6 Telegram connection setup

```mermaid
flowchart TD
    A[First-time household setup] --> B["Profile screen: 'Connect Telegram'"]
    B --> C[Instructions: add the bot to your household group]
    C --> D[User adds bot, sends /start in the group]
    D --> E[Bot captures chat_id, confirms back to app]
    E --> F[telegram_bindings row created]
    F --> G["Profile screen shows: 'Connected to [Group Name]'"]
```

**Data needed:** writes one `telegram_bindings` row (`household_id`, `chat_id`). Read on Profile screen to show connection status.
**Outcome:** setup is a one-time, few-minute action; failure state (bot not added correctly) needs a clear retry path, not a dead end.

---

## 7. Per-Screen Data Requirements

### Weekly Plan (filled + empty)
| Data | Source |
|---|---|
| Current week's date range | Computed from `weekly_plans.week_start` |
| Day tabs, Mon–Sat only | Computed, no Sunday |
| Meal slots for selected day (lunch, dinner) | `meal_slots` where `weekly_plan_id` = current plan |
| Components per slot, ordered | `meal_components` ordered by `position`, joined to `dishes` for name/type/image |
| Empty-state trigger | No `weekly_plans` row for current `week_start`, or a slot has zero components |

### Meal slot / component editor
| Data | Source |
|---|---|
| Existing components in this slot | `meal_components` where `meal_slot_id` = this slot |
| Dish search results | `dishes` where `household_id` matches, filtered by name/type |
| Quantity field | Free text, written straight to `meal_components.quantity_text` — never parsed |

### Dishes list
| Data | Source |
|---|---|
| All dishes | `dishes` where `household_id` matches |
| Search/filter | Client or query filter on `name`, `type` |
| Type filter chips | Fixed set: curry / dal / bread / rice / other |

### Dish detail
| Data | Source |
|---|---|
| Name, type, description, image | Single `dishes` row |
| Description rendering | Tiptap HTML → rendered rich text |

### Dish add/edit form
| Data | Source |
|---|---|
| Name (required) | `dishes.name` |
| Type (optional) | `dishes.type` — dropdown/chip select from the 5 fixed values |
| Description (optional) | `dishes.description` — Tiptap editor |
| Image (optional) | `dishes.image_url` — existing upload/compression flow, same storage pattern as V1 |

### Cold-start seed picker
| Data | Source |
|---|---|
| Seed list | Static, ships with the app — not a database table |
| Selections | On confirm, bulk-insert into `dishes` |

### Telegram connection setup
| Data | Source |
|---|---|
| Connection status | `telegram_bindings` where `household_id` matches — exists or not |
| Group name (if available via Bot API) | Fetched from Telegram, not stored locally unless needed for display |

---

## 8. Cross-Product Interactions

- **PWA ↔ Supabase:** all CRUD, standard read/write. No new pattern beyond what V1 already established (RLS, React Query).
- **Supabase/Cron ↔ Telegram:** one-way trigger. Scheduled job reads `weekly_plans`/`meal_slots`/`meal_components`, posts to the bot, bot sends to the group's `chat_id`.
- **Telegram ↔ PWA:** one-way deep link. A message button opens a specific PWA route (e.g., a specific day's slot), not a generic app-open.
- **Dish creation while editing a meal:** creating a new dish from within the component picker must both (a) insert into `dishes` and (b) immediately create the `meal_components` row referencing it — a single flow, not two separate saves.
- **Warm-start copy:** copying last week's plan creates *new* `meal_slots`/`meal_components` rows for the new week — it never mutates the prior week's historical rows. Each week is an independent, editable snapshot.

---

## 9. Telegram Message Design (Phase 3 input)

Not a wireframe, but a content/interaction spec the designer should still own:

- **Saturday nudge (warm start):** summary of the proposed week (or a compressed view — full 12-slot dump may be too much for a chat message) + one deep-link button into the Weekly Plan view.
- **Saturday nudge (cold start):** short prompt + deep-link button into the seed picker.
- **Nightly nudge:** tomorrow's meal components (lunch or dinner, whichever is next) + one deep-link button ("Edit in app").
- **Open question:** should the nightly nudge have inline Telegram buttons (Keep / Swap) that resolve without opening the app at all, or should every interaction route through the PWA? This is a real scope decision — inline Telegram actions are more "effortless" but mean building bot-side logic beyond just sending messages and deep links.

---

## 10. Open Questions — Resolve Before or During Wireframing

1. **Lists feature:** confirmed carrying over as-is, or should it be cut/reconsidered for V2? (See §3.)
2. **Nightly "keep" interaction:** silent default, explicit Telegram tap, or inline bot button? (See §6.5, §9.)
3. **Saturday nudge content depth:** full week summary in the Telegram message, or just "your plan is ready, tap to review"?
4. **Profile/Settings screen scope:** Telegram connection status is confirmed in-scope — does this screen need anything else for v0 (e.g., household member list), or stay minimal?
5. **Seed list source:** noted in `Khaana_Context.md` as "handled separately" — needs to exist before the cold-start flow can be wireframed with real content rather than placeholders.

---

## 11. Live Schema Reference (verified, Aug 2026)

```
households        (id, name, created_at)
users              (id, household_id, name, created_at)
dishes             (id, household_id, name, type, description, image_url, created_at)
weekly_plans       (id, household_id, week_start, created_at)
meal_slots         (id, weekly_plan_id, day, meal_type)
meal_components    (id, meal_slot_id, dish_id, quantity_text, position)
telegram_bindings  (id, household_id, chat_id, created_at)
```

RLS enabled, household-scoped, on all tables. `type` on `dishes` is one of: `curry`, `dal`, `bread`, `rice`, `other` (or null). This supersedes the conceptual ERD in `Khaana_System_Architecture.md` — build against these exact names.

---

## 12. Screens-to-Design Checklist

- [ ] Weekly Plan — filled state
- [ ] Weekly Plan — empty state
- [ ] Meal slot / component editor (add / remove / reorder / quantity text)
- [ ] Dishes list (search + type filter)
- [ ] Dish detail
- [ ] Dish add/edit form
- [ ] Cold-start seed picker
- [ ] Telegram connection setup (Profile screen)
- [ ] Updated bottom navigation (4 tabs)
- [ ] Telegram message templates (Saturday warm start, Saturday cold start, nightly) — content spec, not visual wireframe
