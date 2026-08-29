# Khaana V2 — System Architecture

> **Version:** 1.0 (Aug 2026) · **Format:** Mermaid — standard for all future Khaana diagrams (portable, git-diffable, renders natively in Notion/GitHub)
> **Status:** Conceptual — table/field names are illustrative pending Antigravity discovery against the live repo. Structure and flow are decided; exact schema will be confirmed in `Khaana_Execution_Plan.md` Phase 1.

---

## 1. Product Flow — Weekly + Daily Loops

The full lifecycle: cold start vs. warm start on Saturday, then the nightly review loop.

```mermaid
flowchart TD
    Sat[Saturday evening: cron fires] --> Check{Dish history exists for household?}

    Check -->|Yes - warm start| Propose[Bot posts to group chat:<br/>proposed week = last week's plan]
    Check -->|No - cold start| Seed[Bot posts to group chat:<br/>pick dishes from seed list]

    Propose --> Open1[User taps deep link into PWA]
    Seed --> Open1

    Open1 --> Edit[User edits meal components per slot<br/>add / remove / swap / reorder]
    Edit --> Confirm[Weekly plan set for Mon-Sat, lunch + dinner]

    Confirm --> Night[Nightly: cron fires]
    Night --> Show[Bot posts tomorrow's meal components to group chat]
    Show --> Decision{Keep or swap?}

    Decision -->|Keep| Pantry[User manually checks pantry / orders groceries]
    Decision -->|Swap| Open2[User taps deep link, edits that component in PWA]
    Open2 --> Pantry

    Pantry --> Eat[Meal happens next day]
    Eat -.->|loops until Saturday| Night
```

**Notes:**
- The system never inspects ingredients or pantry state — "Pantry" is a manual, human step by design (see `Khaana_Context.md` §6.1).
- Both loops post to the **same shared household group chat**, not per-user.
- "Warm start" vs "cold start" is the only branch in the weekly loop — there is no smart ranking in v0, just "was there a prior week or not."

---

## 2. Conceptual Data Model

Illustrative ERD — confirms structure and relationships, not final column types. To be validated against the actual schema during discovery.

```mermaid
erDiagram
    HOUSEHOLDS ||--o{ USERS : has
    HOUSEHOLDS ||--o{ DISHES : owns
    HOUSEHOLDS ||--o{ WEEKLY_PLANS : owns
    HOUSEHOLDS ||--|| TELEGRAM_BINDING : has
    WEEKLY_PLANS ||--o{ MEAL_SLOTS : contains
    MEAL_SLOTS ||--o{ MEAL_COMPONENTS : contains
    MEAL_COMPONENTS }o--|| DISHES : references

    HOUSEHOLDS {
        uuid id PK
        text name
    }
    USERS {
        uuid id PK
        uuid household_id FK
        text name
    }
    DISHES {
        uuid id PK
        uuid household_id FK
        text name
        text type "curry / dal / bread / rice / other - optional"
        text description "Tiptap HTML - optional"
        text image_url "optional"
    }
    WEEKLY_PLANS {
        uuid id PK
        uuid household_id FK
        date week_start "Monday"
    }
    MEAL_SLOTS {
        uuid id PK
        uuid weekly_plan_id FK
        smallint day "0=Mon .. 5=Sat, no Sunday"
        text meal_type "lunch / dinner"
    }
    MEAL_COMPONENTS {
        uuid id PK
        uuid meal_slot_id FK
        uuid dish_id FK
        text quantity_text "free text, optional - e.g. '5 rotis'"
        smallint position
    }
    TELEGRAM_BINDING {
        uuid id PK
        uuid household_id FK
        text chat_id "shared group chat"
    }
```

**Key departures from V1 schema:**
- No `ingredients`, no `recipe_ingredients`, no macro columns anywhere.
- `recipe_tags` / `tags` do not appear — tagging is replaced by the single `type` field on `DISHES`, used only for component-level rotation logic (e.g. "swap the dal").
- `MEAL_COMPONENTS` (was `meal_dishes`) gains `quantity_text` — dumb text, never parsed.
- `MEAL_SLOTS` and `WEEKLY_PLANS` are structurally unchanged from V1.

---

## 3. Deployment / Infra Architecture

How the pieces run and talk to each other in production.

```mermaid
flowchart LR
    subgraph Client
        U[User - Android]
    end

    subgraph Vercel
        PWA[PWA - Next.js]
        CRON[Scheduled trigger<br/>Sat evening + nightly]
    end

    subgraph Supabase
        DB[(Postgres + RLS)]
        AUTH[Auth]
    end

    subgraph Telegram
        BOT[Bot API]
        CHAT[Shared household group chat]
    end

    U -->|opens app| PWA
    PWA -->|CRUD| DB
    PWA -->|session| AUTH
    CRON -->|reads plan / dish history| DB
    CRON -->|sends nudge| BOT
    BOT --> CHAT
    CHAT -->|deep link tap| PWA
    U -->|one-time /start| CHAT
```

**Open implementation decision (deferred to build time):** the scheduled trigger can be either a **Vercel Cron job hitting a Next.js API route** or **Supabase `pg_cron` + an Edge Function**, keeping scheduling out of the PWA's deploy path entirely. Selection criterion: ease of configuration and maintenance, not performance — both are trivial at this scale (2 users, 2 messages/day). This diagram shows the logical flow; the box labelled "Scheduled trigger" is implementation-agnostic until that decision is made.

---

## 4. What This Doc Does Not Cover Yet

- Exact table/column types and constraints (pending discovery).
- API route structure, Telegram webhook payload handling.
- Error/retry behaviour if a nudge fails to send.
- RLS policy specifics for the new tables (pattern is established in `Auth_System_Migration_Summary.md`, just needs applying to `DISHES` / `WEEKLY_PLANS` / `TELEGRAM_BINDING`).

These get filled in as part of `Khaana_Execution_Plan.md` Phase 1, once Claude Code has run discovery against the live repo.
