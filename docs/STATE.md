# STATE — current handoff

<!-- Rewritten (not appended) by the orchestrator whenever state changes. Keep under ~60 lines.
     History lives in docs/changelog.md. A new thread should be able to continue from this alone. -->

**Updated:** 2026-12-01 · **Trunk:** `v3` · **Production:** `main` (= placeholder home + auth)

## Where we are
- V3 clean slate is done. Only backend (Supabase schema/RLS), auth, the PWA shell and the
  Vercel deploy remain. Old work is archived in tags `archive/v1` and `archive/v2-pivot`.
- The workflow runs on the reusable **agent harness** (GitHub `parthkamdar/multi-agent-harness`,
  local `~/Projects/agent-harness`, Khaana runs version e658a7e). It is installed into `.harness/`,
  with settings in `harness.config`. The master Claude (Opus) is the architect, subagents (scout,
  packager, verifier, diagnoser, scribe, on Haiku or Sonnet) do the support work, and opencode
  executes. See `.harness/ORCHESTRATOR.md`.
- Claude now dispatches the executor itself: `.harness/wp.sh dispatch WP-NNN tests|impl` runs
  opencode unattended via its CLI (`opencode run --auto`) in the background, logs the transcript to
  `.verify/<WP>/<mode>/opencode.log`, runs the gate, and prints one summary line. Parth no longer
  relays prompts. Runs are saved as opencode sessions titled `WP-NNN · <mode>`.
- `.harness/wp.sh reset WP-NNN <mode>` resets a package branch to the thread baseline.
- Executor model is pinned in `harness.config`: `opencode/deepseek-v4.1-flash-free`
  (fallback `opencode/big-pickle`).
- Proven end to end on a throwaway WP-900 (discarded afterwards): Thread A passed in 30s,
  Thread B passed in 52s with typecheck, lint, test and build all green, and accept worked.
- The test stack is ready: Vitest + Testing Library, two smoke tests (WP-000).

## Open work packages
- None.

## Next steps
1. Parth: define the V3 product (problem, users, core flows). Product calls are Parth's.
   Then write a short `docs/architecture.md` as the design base for packages.
2. Run the first real package via `wp.sh dispatch` to calibrate package size against the free model.

## Open questions for Parth
- What is V3? There's no product spec yet.
- The live DB still has V2 tables (dishes, weekly_plans, meal_slots, meal_components,
  telegram_bindings). Keep, reuse or drop them? Dropping needs a new migration.

## Recent decisions
- 2026-12-01: Claude dispatches opencode itself through the CLI (`--auto` + deny list), instead
  of Parth pasting prompts.
- 2026-11-14: The workflow was extracted into a reusable harness repo. Khaana keeps only
  `harness.config`, its own CLAUDE.md/AGENTS.md rules and its docs.
- 2026-11-14: Same repo, archive via tags, `v3` trunk (not a new repo).
- 2026-11-14: The master delegates all support work to subagents (mandatory, ORCHESTRATOR.md §2).
  It runs only one-line `wp.sh` lifecycle commands inline.
- 2026-11-14: Executor moved from Antigravity to opencode with a free model. The gate is
  `verify.sh`, and Claude runs it, not the executor.
