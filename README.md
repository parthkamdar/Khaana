# 🍜 Khaana — Meal Autopilot

> **"Meal Autopilot" for urban Indian households with a cook.**  
> Eliminating the daily *"Aaj khane mein kya banau?"* friction with low-effort weekly planning, warm-start defaults, and automated Telegram meal nudges.

---

## 📖 Vision & Core Philosophy

In households with a domestic cook, meal planning fails when it demands high cognitive overhead (e.g., measuring macros, tracking ingredient inventories, or building plans from scratch). 

**Khaana V2 pivots away from macro calculation and ingredient tracking to focus exclusively on meal coordination:**
- **Zero-Friction Planning**: A flat dish pool categorized by meal role (`curry`, `dal`, `bread`, `rice`, `other`).
- **Meal Slot Composition**: Monday–Saturday slots for Lunch and Dinner composed of ordered dishes with free-text quantity instructions for the cook (e.g., *"Make 4 rotis, medium spicy"*).
- **Saturday Warm-Start**: Automatic cloning of the prior week's schedule into the upcoming week, reducing planning time from 30 minutes to a 2-minute review.
- **Telegram Bot Automation**: Saturday review nudges and nightly keep/swap meal alerts delivered directly into the household's Telegram group.

---

## 🛠️ Tech Stack

| Layer | Technology | Description |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | Webpack builder enabled for custom asset workflows |
| **Runtime & UI** | React 19 & TypeScript | Strict type checking and React Compiler compatibility |
| **Styling** | Tailwind CSS v4 | CSS variables and custom design tokens |
| **Design System** | Custom `ui1/` System | 23 mobile-first components (BottomSheet, DishCard, Chip, etc.) |
| **PWA & Offline** | Serwist 9.5 | Service worker caching, offline fallback screen |
| **Backend & Auth** | Supabase | Postgres with household-scoped Row-Level Security (RLS) |
| **Rich Text** | Tiptap 3 | Rich HTML dish notes and preparation instructions |
| **Messaging** | Telegram Bot API | Group bindings and scheduled plan notifications |

---

## 🚦 Project State & Roadmap

- [x] **Phase 0 — V1 Cleanup**: Excised legacy ingredient tables, USDA/IFCT nutritional calculation triggers, and macro badges.
- [x] **Phase 1 — V2 Database Foundation**: Added migrations for `households`, `users`, `dishes`, `weekly_plans`, `meal_slots`, `meal_components`, and `telegram_bindings`.
- [ ] **Phase 2 — PWA Screen Rebuild** *(In Roadmap)*:
  - Dishes pool screen with type filter chips (`curry`, `dal`, `bread`, `rice`, `other`) and cold-start seed dish picker.
  - Meal slot interactive composition bottom sheet (add/remove/reorder dishes, specify cook notes).
  - Weekly menu grid with Saturday clone / warm-start action.
  - Partner invite workflow.
- [ ] **Phase 3 — Telegram Bot & Nudges** *(In Roadmap)*:
  - Household pairing via `/start <token>`.
  - Saturday weekly review nudge with deep links.
  - Nightly tomorrow meal preview with one-tap swap actions.

---

## 📁 Project Structure

```text
/
├── docs/                        # Architecture, roadmap, audit & product specifications
│   ├── V2_STATE_AUDIT.md        # Comprehensive codebase state audit
│   ├── V2_ROADMAP_AND_ESTIMATION.md # Prioritized development roadmap and work estimations
│   ├── Khaana_PRD.md            # V2 Product Requirements Document
│   ├── Khaana_Context.md        # V2 product thesis and V1 post-mortem
│   ├── Khaana_System_Architecture.md # ERD, user flows, and webhook architecture
│   └── Khaana_Execution_Plan.md # 5-phase engineering implementation plan
├── public/                      # Static assets, PWA icons, manifest.json, sw.js
├── scripts/                     # Operational and maintenance utility scripts
├── supabase/
│   ├── config.toml              # Local Supabase CLI configuration
│   └── migrations/              # Canonical SQL migrations (V2 schema + RLS policies)
└── src/
    ├── app/                     # Next.js 16 App Router pages and API handlers
    │   ├── (dashboard)/         # Protected dashboard layout with bottom navigation bar
    │   │   ├── menu/            # Weekly meal grid
    │   │   ├── recipes/         # Dishes CRUD and pool management
    │   │   └── lists/           # Household checklists
    │   ├── login/ & signup/     # Supabase email/password authentication
    │   ├── setup/               # Household creation fallback
    │   ├── invite/[token]/      # Partner invite acceptance
    │   ├── offline/             # PWA offline fallback screen
    │   └── sw.ts                # Serwist service worker definition
    ├── components/
    │   ├── ui1/                 # 23 custom design system components
    │   ├── rich-text-editor.tsx # Tiptap dish description editor
    │   └── providers.tsx        # React Query and client state providers
    ├── features/                # Modular domain packages
    │   ├── auth/                # Session hooks and route guards
    │   ├── menu/                # Weekly plan and slot composition state
    │   ├── recipes/             # Dish CRUD and tag state
    │   └── lists/               # Checklist state and mutations
    └── lib/
        ├── supabase/            # Client, server, and browser Supabase instances
        └── utils/               # Styling utilities (cn)
```

---

## ⚡ Available Scripts

In the project directory, run:

```bash
# Start Next.js development server with Webpack
pnpm dev

# Type check codebase with TypeScript compiler
pnpm typecheck

# Run ESLint across codebase
pnpm lint

# Build production bundle and compile service worker
pnpm build

# Start production server
pnpm start
```

---

## 📚 Key Reference Documents

- **Audit Report**: [`docs/V2_STATE_AUDIT.md`](docs/V2_STATE_AUDIT.md) — What is done, left, missing, and redundant.
- **Development Roadmap**: [`docs/V2_ROADMAP_AND_ESTIMATION.md`](docs/V2_ROADMAP_AND_ESTIMATION.md) — Phased task breakdown and effort estimates.
- **Product Requirements**: [`docs/Khaana_PRD.md`](docs/Khaana_PRD.md) — Complete functional requirements and UX specifications.
- **Product Flow & Architecture**: [`docs/Khaana_System_Architecture.md`](docs/Khaana_System_Architecture.md) — System architecture, ERD, and Telegram bot sequence.

---

## 📄 License

MIT
