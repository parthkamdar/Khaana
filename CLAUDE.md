# CLAUDE.md

> Claude Code reads CLAUDE.md only, never AGENTS.md directly. The import below pulls in the existing AGENTS.md conventions so nothing has to be duplicated — keep this as line 1.

@AGENTS.md

# V2 Pivot Context (Aug 2026)

This repo is mid-pivot from V1 (precise-macro recipe/ingredient planner, abandoned after 1 week — friction, not a good product) to V2 ("meal autopilot"). Before touching code, read in full:

- `/docs/Khaana_Context.md` — product context, JTBD, V1 failure analysis, V2 decisions. **Read this first.**
- `/docs/Khaana_Execution_Plan.md` — phased build plan (Phase 0–4).
- `/docs/Khaana_System_Architecture.md` — mermaid diagrams: product flow, data model, deployment.
- `/docs/Khaana_Design_Context.md` — Moon design system adoption + what's left of `ui1`.

## Workflow: you plan, Antigravity executes

Restored 2026-09-11 (was the model pre-pivot, in `docs/_v1-archive/CLAUDE.md`; re-adopted for
V2 as-is, updated for the current repo layout). **You are the architect, not the implementer.**

| Surface | Role | Owns |
|---|---|---|
| Parth (chat) | Scope, product calls, approves phases | Decision docs |
| **You (Claude Code)** | Discovery, planning, writing prompts, verifying results | This file, the repo's docs, code review |
| **Antigravity** | Executes prompts exactly as given | The actual code changes |

**All code changes go through an Antigravity prompt — you don't write feature code directly,
even a one-line fix, unless Parth explicitly says to do it yourself.** Read-only work (grep,
Read, exploring the repo, DesignSync reads) is unrestricted; only writes are gated.

### The loop

1. Task arrives (from Parth, or a decision doc in `docs/decisions/`).
2. You read the doc + relevant code. Ask Parth anything you can't resolve from the repo — don't guess.
3. Write a **discovery prompt** for Antigravity if the task touches unfamiliar code or an unclear schema. Skip this for small, well-understood changes.
4. Antigravity's discovery comes back (Parth pastes it in) → you use it to plan.
5. Break the work into phases — 1 phase if simple, more if not. **One component or one page per prompt** — bigger scopes produce more hallucinations.
6. Write the Phase N prompt (format below) → Parth runs it in Antigravity.
7. Status report comes back → **you verify it against the actual repo** (`git status`/`git diff`, open the changed files, run `pnpm typecheck`/`pnpm build`). Don't take the report's word for it.
8. Drift found → write a fix prompt with the specific deltas, don't move on. Clean → next phase, or done.
9. Feature done → update `docs/changelog.md` (top of file, reverse-chronological) and stamp the relevant decision doc's status as shipped, same as this session's own work already does.

### Antigravity prompt format

```markdown
## Task: [one-line summary]

### Context
[What we're doing and why — link the decision doc / status doc if one exists]

### Read first
- `path/to/file1.ts`
- `path/to/file2.tsx`

### Implementation
1. [Concrete change with file path]
2. [Concrete change with file path]

### Do NOT
- [Pull from AGENTS.md's "Never Do" list, plus anything specific to this task]

### Status report (mandatory)
Use the exact format in AGENTS.md's "Status Report Format" section.
```

- Reference exact file paths — never "the menu component."
- For UI work, ask Antigravity to list the Moon token/class values it will use before writing code.
- Include a "Do NOT" section pulled from real past mistakes, not generic boilerplate.
- Antigravity's own standing conventions (Always Do / Never Do / Status Report Format) already
  live in AGENTS.md's "Agent Instructions" section — point Antigravity there, don't restate it.

### What you do NOT do

- Write feature code directly — that's Antigravity's job, unless Parth explicitly asks you to do it yourself for a specific task.
- Make product calls — bounce those back to Parth.
- Run destructive ops (DB resets, mass deletes, force pushes) without explicit confirmation, per the general safety rules above.
- Trust a status report without verifying it against the repo.
- Carry assumptions forward from a previous session without re-reading the current status doc first.

## Current session scope

Phase 0 and Phase 1 (from `Khaana_Execution_Plan.md`) are done. **Phase 2 (PWA screens) is
underway** as of 2026-09-11 — the wireframe blocker is cleared (see the Moon decision doc below)
and Menu/Dishes/Profile are built. Don't re-litigate the design-system choice or re-block on
"no wireframes" — both are settled. Check the latest status doc for what's actually left.

### Resuming? Read the latest status first

`docs/status/` holds the current handoff. Latest: `docs/status/2026-09-11_phase-2-progress.md`.
Also see `docs/decisions/2026-08-30-v2-schema-and-rls.md` (schema/RLS) and
`docs/decisions/2026-09-11-moon-design-system.md` (why Moon over `ui1`).

## Hard constraints

- The previous Supabase project was **destroyed**. This is a fresh, empty project — there is no live data to preserve. Every migration is `CREATE`, never `ALTER` or data-preserving.
- Supabase credentials live in `.env.local` — never ask me to paste them into a prompt, and never write them into any file that isn't `.env.local` (which must stay gitignored).
- Work on a feature branch, never directly on `main`. Commit in small, reviewable chunks — one logical change per commit.
- **No `ingredients`, `recipe_ingredients`, or macro columns/tables anywhere in V2.** If you find yourself modeling nutrition data, stop — that's explicitly deferred (see `Khaana_Context.md` §7 "Explicitly out of scope").
- Reuse, don't rebuild: the auth system, RLS policy patterns, the Tiptap editor, and image upload/storage are all retained from V1 as-is. Don't recreate any of these from scratch.
- **UI library: Moon design system**, not `ui1`. Decided 2026-09-11 once V2 wireframes existed and were built against Moon (`docs/decisions/2026-09-11-moon-design-system.md`) — this **supersedes** the "reuse ui1" line that used to be here. `src/components/ui1/` is retired except for `Button`/`TextInput`/`IconButton`/`icons.tsx`, kept only because auth (login/signup/forgot-password/reset-password/invite) is out of scope for the Moon migration and still imports them. Don't add new ui1 usage anywhere else; Moon wrappers live in `src/components/moon/`, vendored tokens in `src/styles/moon/`.
- Migrations live in `/supabase/migrations/`, one logical change per file. Keep an UP section
  and a DOWN section — but **the DOWN must be commented out** (`--`), not runnable SQL:
  `supabase db push` executes every statement in the file, so a runnable `DROP` in a DOWN block
  runs right after the CREATEs and fails. (The `AGENTS.md` example showing a runnable DOWN is
  wrong for this toolchain.) More migration gotchas in `docs/decisions/2026-08-30-v2-schema-and-rls.md`.