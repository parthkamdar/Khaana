# CLAUDE.md

> Claude Code reads CLAUDE.md only, never AGENTS.md directly. The import below pulls in the existing AGENTS.md conventions so nothing has to be duplicated — keep this as line 1.

@AGENTS.md

# V2 Pivot Context (Aug 2026)

This repo is mid-pivot from V1 (precise-macro recipe/ingredient planner, abandoned after 1 week — friction, not a good product) to V2 ("meal autopilot"). Before touching code, read in full:

- `/docs/Khaana_Context.md` — product context, JTBD, V1 failure analysis, V2 decisions. **Read this first.**
- `/docs/Khaana_Execution_Plan.md` — phased build plan (Phase 0–4).
- `/docs/Khaana_System_Architecture.md` — mermaid diagrams: product flow, data model, deployment.
- `/docs/Khaana_Design_Context.md` — Moon design system adoption + what's left of `ui1`.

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