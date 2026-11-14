# CLAUDE.md

> Claude Code reads CLAUDE.md only, never AGENTS.md directly. The import below pulls in the
> shared conventions. Keep this as line 1.

@AGENTS.md

## Where the project is (V3 reset, 2026-11-14)

Khaana is starting over. On 2026-11-14 the repo was reset to a clean slate on branch `v3`.
Only the **backend, auth and deployment** carry forward. Product, UI and docs are being rebuilt
from scratch.

- **Earlier work is archived as git tags, not branches:** `archive/v1` (V1 macro planner),
  `archive/v2-pivot` (V2 "meal autopilot" plus all its docs), `archive/ui-v2`,
  `archive/update-login-flow`. Read them with `git show archive/v2-pivot:<path>`. **Don't treat
  archived docs as current requirements.** They describe abandoned directions. Use them only when
  Parth points you at something specific.
- **There's no product spec yet.** Don't invent one. Product calls belong to Parth.

### What carries forward

| Area | Files |
|---|---|
| Supabase schema + RLS | `supabase/migrations/*`, `supabase/config.toml`, `src/lib/supabase/types.ts` |
| Supabase clients | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts` |
| Auth logic | `src/middleware.ts`, `src/app/auth/callback/route.ts`, `src/features/auth/` |
| Auth screens | `src/app/{login,signup,forgot-password,reset-password,invite,setup}/`, using `src/components/ui1/` |
| App shell / PWA | `src/app/layout.tsx`, `src/app/sw.ts`, `src/app/offline/`, `src/components/{providers,pwa-provider}.tsx`, `public/` |
| Styling base | `src/app/globals.css`, `src/styles/moon/` (tokens the auth screens render with) |
| Deploy | Vercel project linked to this repo. Production builds from `main`. |

`src/app/page.tsx` is a placeholder post-login page (it only has sign-out) until the new product
lands.

## Workflow: you plan, Antigravity executes

**You are the architect, not the implementer.** (This workflow is kept for now, and Parth plans
to improve it.)

| Surface | Role | Owns |
|---|---|---|
| Parth (chat) | Scope, product calls, approves phases | Decisions |
| **You (Claude Code)** | Discovery, planning, writing prompts, verifying results | This file, `docs/`, code review |
| **Antigravity** | Executes prompts exactly as given | The code changes |

**All code changes go through an Antigravity prompt.** Don't write feature code directly, not
even a one-line fix, unless Parth explicitly says to do it yourself. Read-only work is
unrestricted.

### The loop

1. A task arrives from Parth.
2. Read the relevant code. Ask Parth anything the repo can't answer. Don't guess.
3. If the task touches unfamiliar code, write a **discovery prompt** first.
4. Break the work into phases, **one component or one page per prompt**.
5. Write the phase prompt (format below). Parth runs it in Antigravity.
6. When the status report comes back, **verify it against the repo** (`git diff`, open the
   files, `pnpm typecheck && pnpm lint && pnpm build`). Don't take the report's word for it.
7. If you find drift, write a fix prompt with the exact deltas. If it's clean, move to the next
   phase.
8. When a feature is done, add an entry to the top of `docs/changelog.md`.

### Antigravity prompt format

```markdown
## Task: [one-line summary]

### Context
[What and why]

### Read first
- `path/to/file.ts`

### Implementation
1. [Concrete change with file path]

### Do NOT
- [Task-specific pitfalls, plus AGENTS.md "Never Do"]

### Status report (mandatory)
Use the exact format in AGENTS.md "Status Report Format".
```

## Docs discipline

The old `docs/` became a junkyard, so this time keep it small:

- `docs/changelog.md` is the only standing doc. Each entry is a few lines, newest first.
- Add a decision note (`docs/decisions/YYYY-MM-DD-topic.md`) only for a real decision that
  someone might re-litigate later. Keep it to one page.
- When a doc stops being true, **delete or update it in the same change**. Don't pile on
  status docs.

## Hard constraints

- Supabase credentials live only in `.env.local` (gitignored). Never put them in any other file
  or in a prompt.
- Work on a feature branch (`v3` or branches off it), never directly on `main`. Commit in small
  chunks, one logical change per commit.
- **Migrations:** the files in `supabase/migrations/` are **already applied** to the live
  Supabase project. Never edit or delete them. Any schema change for V3 is a **new** migration
  file, one logical change per file. Keep the DOWN section commented out (`--`), because
  `supabase db push` runs every statement in the file.
- Every new table gets RLS scoped to the user's household.
- Don't add new usage of `src/components/ui1/` outside auth.
