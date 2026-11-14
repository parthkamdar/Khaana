# STATE — current handoff

<!-- Rewritten (not appended) by the orchestrator whenever state changes. Keep under ~60 lines.
     History lives in docs/changelog.md. A new thread should be able to continue from this alone. -->

**Updated:** 2026-11-14 · **Trunk:** `v3` · **Production:** `main` (= placeholder home + auth)

## Where we are
- V3 clean slate is done. Only backend (Supabase schema/RLS), auth, the PWA shell and the
  Vercel deploy remain. Old work is archived in tags `archive/v1` and `archive/v2-pivot`.
- The workflow runs on the reusable **agent harness** (`~/Projects/agent-harness`, installed
  into `.harness/`, settings in `harness.config`). The master Claude (Opus) is the architect,
  subagents (scout, packager, verifier, diagnoser, scribe, on Haiku or Sonnet) do the support
  work, and opencode executes. See `.harness/ORCHESTRATOR.md`.
- The test stack is ready: Vitest + Testing Library, two smoke tests (WP-000).

## Open work packages
- None.

## Next steps
1. Parth: install opencode, pick the executor model (recommended: GLM-5.3-Flash Free, fallback
   MiniMax M3.1 Flash Free), and confirm it starts with `opencode.json`.
2. Define the V3 product (problem, users, core flows). Product calls are Parth's. Then write
   `docs/architecture.md` (short) as the design base for packages.
3. Run a small first package end-to-end to calibrate the executor model.

## Open questions for Parth
- What is V3? There's no product spec yet.
- The live DB still has V2 tables (dishes, weekly_plans, meal_slots, meal_components,
  telegram_bindings). Keep, reuse or drop them? Dropping needs a new migration.

## Recent decisions
- 2026-11-14: The workflow was extracted into a reusable harness repo. Khaana keeps only
  `harness.config`, its own CLAUDE.md/AGENTS.md rules and its docs.
- 2026-11-14: Same repo, archive via tags, `v3` trunk (not a new repo).
- 2026-11-14: The master delegates all support work to subagents (mandatory, ORCHESTRATOR.md §2).
  It runs only one-line `wp.sh` lifecycle commands inline.
- 2026-11-14: Executor moved from Antigravity to opencode with a free model. The gate is
  `verify.sh`, and Claude runs it, not the executor.
