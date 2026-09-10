# CLAUDE.md

> Claude Code reads CLAUDE.md only, never AGENTS.md directly. The import below pulls in the existing AGENTS.md conventions so nothing has to be duplicated — keep this as line 1.

@AGENTS.md

# V2 Pivot Context (Aug 2026)

This repo is mid-pivot from V1 (precise-macro recipe/ingredient planner, abandoned after 1 week — friction, not a good product) to V2 ("meal autopilot"). Before touching code, read in full:

- `/docs/Khaana_Context.md` — product context, JTBD, V1 failure analysis, V2 decisions. **Read this first.**
- `/docs/Khaana_Execution_Plan.md` — phased build plan (Phase 0–4).
- `/docs/Khaana_System_Architecture.md` — mermaid diagrams: product flow, data model, deployment.
- `/docs/Khaana_Design_Context.md` — retained `ui1` component reuse status.

## Current session scope

Working ONLY on **Phase 0** (application-code cleanup) and **Phase 1** (fresh schema on a new Supabase project) from `Khaana_Execution_Plan.md`.

**Do NOT attempt Phase 2 (PWA screens).** No wireframes exist yet for the new domain — building screens now produces work that gets thrown away. Stop at the Phase 1 exit criteria and report status.

### Resuming? Read the latest status first

`docs/status/` holds the current handoff. Latest: `docs/status/2026-09-08_phase-0-1.md` —
Phase 0 & 1 are **done and verified** (schema live on project `alczcnvtcvuynrmmjhgy`). It lists
what is left (email-confirmation toggle, `invites` table, `types.ts` regen) and the gotchas.
Also see `docs/decisions/2026-08-30-v2-schema-and-rls.md`.

## Hard constraints

- The previous Supabase project was **destroyed**. This is a fresh, empty project — there is no live data to preserve. Every migration is `CREATE`, never `ALTER` or data-preserving.
- Supabase credentials live in `.env.local` — never ask me to paste them into a prompt, and never write them into any file that isn't `.env.local` (which must stay gitignored).
- Work on a feature branch, never directly on `main`. Commit in small, reviewable chunks — one logical change per commit.
- **No `ingredients`, `recipe_ingredients`, or macro columns/tables anywhere in V2.** If you find yourself modeling nutrition data, stop — that's explicitly deferred (see `Khaana_Context.md` §7 "Explicitly out of scope").
- Reuse, don't rebuild: the auth system, RLS policy patterns, the entire `ui1` component library, the Tiptap editor, and image upload/storage are all retained from V1 as-is. Don't recreate any of these from scratch.
- Migrations live in `/supabase/migrations/`, one logical change per file. Keep an UP section
  and a DOWN section — but **the DOWN must be commented out** (`--`), not runnable SQL:
  `supabase db push` executes every statement in the file, so a runnable `DROP` in a DOWN block
  runs right after the CREATEs and fails. (The `AGENTS.md` example showing a runnable DOWN is
  wrong for this toolchain.) More migration gotchas in `docs/decisions/2026-08-30-v2-schema-and-rls.md`.