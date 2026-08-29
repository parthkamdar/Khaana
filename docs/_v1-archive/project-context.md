# Project Context — Khaana

> **What Khaana is, who it's for, and where it stands.** For data model, see `schema.md`. For technical patterns, see `architecture.md`. For shipped work, see `changelog.md`.

---

## What is Khaana?

A mobile-first PWA for weekly meal planning, built for Indian households with cooks. Helps couples plan macro-conscious meals, manage recipes, and organize grocery shopping.

## The problem

Working couple in Bangalore with a cook who prepares meals:
- Hard to plan macro-conscious weekly menus consistently
- Last-minute meal decisions lead to unhealthy choices
- Unplanned menus cause impulse Blinkit orders that bloat the budget
- No single place to track favourite recipes with their nutritional value

## Target users

- **Primary:** Parth and partner. 2 users, ~100 recipes expected.
- **Secondary:** Cook receives verbal instructions daily — no app access needed.
- **Scale:** Personal use. Multi-tenancy schema in place but not exercised.

## Core jobs to be done

1. Store favourite recipes with ingredient-level macro info (protein, carbs, fats, fibre)
2. Plan weekly lunch & dinner collaboratively, seeing macro totals
3. Maintain a manual grocery checklist for in-store shopping
4. Track dish history to avoid repetition

---

## Design principles

- **Mobile-first.** Phone is the primary device — used while talking to the cook or shopping.
- **Free tier only.** No paid services. Drives constraints (image compression, payload size, no email service).
- **Material Design 3 inspired.** Custom `ui1/` system, not a framework.
- **Offline-capable.** PWA caches data for read access when offline.

---

## Current status

**MVP: complete and deployed.** All core features shipped:
- Auth (email/password, multi-step signup, member invites, password reset)
- Ingredients (83 preseeded + custom)
- Recipes with tags, ingredients, macros, images
- Weekly menu planning
- General-purpose lists
- PWA with offline support

**UI redesign (first pass): complete.** All four batches migrated to `ui1/` design system. Zero shadcn/lucide imports in active feature screens. See `changelog.md` for details.

**On the horizon:** Second UI redesign — pure aesthetic, no UX/structural changes. 
Designs built in paper.design (Claude Code has MCP access). Awaiting design 
review spec from Claude Code before implementation planning.

**Deployed to:** Vercel.

---

## Roadmap

Roughly priority-ordered. Items move to `changelog.md` once shipped.

### High priority
- **Second UI redesign** — Figma in progress, will replace current `ui1/` skin
- **Automated invite emails** — Resend or SendGrid integration so invite links send automatically
- **Profile / settings page** — view profile, change password while logged in, manage household members
- **Last-made tracking** — auto-update `recipes.last_made_at` when a dish is added to a meal slot
- **Grocery list from menu** — auto-generate ingredient list from a weekly meal plan

### Medium priority
- **Macro goals** — daily/weekly targets with progress tracking
- **Week history** — view and copy from previous weeks
- **4-week retention** — cron job to delete old weekly plans
- **Email verification** — enable Supabase email confirmation
- **Separate dev/prod Supabase** — avoid email URL conflicts

### Low priority
- **User attribution** — track who added/modified items
- **Soft delete** — archive instead of permanent delete
- **Recipe versioning** — track changes over time
- **Invite management UI** — view pending invites, cancel/resend

---

## Workflow

Three surfaces, one repo as source of truth.

| Surface | Role |
|---|---|
| **Claude.ai chat** (PM) | Brainstorm, scope features, debate tradeoffs, write decision docs |
| **Claude Code** (Architect) | Read codebase, plan implementation, write Antigravity prompts, verify status reports |
| **Antigravity** (Developer) | Execute prompts as given, return status reports |

### The loop per feature

1. Brainstorm in chat → decision doc lands in `/docs/decisions/`
2. Claude Code reads doc + relevant code, asks clarifying questions
3. Claude Code writes discovery prompt for Antigravity (if needed)
4. Antigravity returns discovery → Parth pastes back to Claude Code
5. Claude Code breaks work into phases, writes Phase 1 prompt
6. Parth runs prompt in Antigravity → status report comes back
7. Claude Code verifies report against the repo (`git diff`, typecheck, file inspection)
8. Drift found → fix prompt. Clean → next phase.
9. Feature shipped → update `/docs/changelog.md`, stamp decision doc as shipped

### Hard rules

- **One component or one page per Antigravity prompt.** Bigger scopes = more hallucinations.
- **Every prompt ends with a status report request** in the documented format (see `CLAUDE.md`).
- **Verify status reports against the actual repo.** Don't trust Antigravity's word.
- **Never carry status reports forward in chat context.** Summarize and move on.
- **Long chats (8+ exchanges) should restart fresh** with the relevant decision doc as primer.

---

## Repo layout — where docs live

```
/docs/
├── decisions/        # Decision docs from chat brainstorms (YYYY-MM-DD-slug.md)
├── status/           # Antigravity status reports (per phase)
├── schema.md         # Database — source of truth
├── architecture.md   # Tech stack, patterns, gotchas
├── project-context.md  # This file
├── ui-design.md      # Design system + redesign handoff
└── changelog.md      # Shipped work timeline
CLAUDE.md             # Architect operating manual (auto-loaded by Claude Code)
```

---

## Working principles

These come from past project lessons. Worth re-reading periodically.

- **Batch-based migration discipline.** Complex refactors break into small, scoped phases with explicit completion criteria. Zero-tolerance rules where they matter (e.g., zero shadcn imports in migrated files).
- **Documentation-first continuity.** Update changelogs and decision docs at the end of each major phase. Enables cold-start resumption in new sessions.
- **QA as a distinct phase.** Manual QA runs after batch completion, in a dedicated session. Bugs get logged and fixed in a separate chat to preserve context.
- **Pixel-perfect standard.** Layout and color issues caught through careful visual review. Specific color codes and design specs win over vague feedback.
- **Figma audit before implementation.** Cross-reference design specs against actual Figma before writing code. Catches discrepancies early.
- **Context window management.** Break large migrations into named batches (1–2 screens per session max). Status reports and changelogs enable clean handoffs.

---

## Contact

**Project owner:** Parth Kamdar
**Architect:** Claude Code (this repo)
**PM / brainstorming:** Claude.ai chat
**Developer:** Antigravity
