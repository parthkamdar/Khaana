# Changelog

Newest first. A few lines per entry.

## 2026-11-14 — Subagent delegation

- Five subagents in `.claude/agents/`, each pinned to a model: `scout`, `verifier`, `scribe`
  (haiku) and `packager`, `diagnoser` (sonnet).
- CLAUDE.md now makes delegation mandatory. The master Opus thread only decides and dispatches.

## 2026-11-14 — Orchestrator/executor workflow (Claude + opencode)

- Executor moved from Antigravity to opencode with a free model. Claude orchestrates and
  verifies. See `CLAUDE.md`, `AGENTS.md`, `opencode.json`.
- `verify.sh` gates each thread mechanically. `wp.sh` runs the package lifecycle.
  `repo-index.sh` and `.githooks/` keep a gitignored structural index at HEAD.
- `docs/STATE.md` is the handoff file new threads resume from. `docs/conventions.md` is shared
  by both sides.
- WP-000: Vitest + Testing Library test stack. Dry-ran the gate with a throwaway package
  (7 impl cases and 2 tests cases all behaved). The dry run's commits were discarded.

## 2026-11-14 — V3 clean slate

- Archived earlier work as tags `archive/v1`, `archive/v2-pivot`, `archive/ui-v2` and
  `archive/update-login-flow`. Deleted those branches.
- Kept the Supabase migrations, schema types and clients, the auth logic and screens, the PWA
  shell, and the Vercel deploy.
- Removed all V2 product code (dishes, menu, profile, Moon wrappers, Tiptap editor), the old
  docs, the wireframes, the scripts and the `.antigravity` skills.
- Added a placeholder home page with sign-out, and rewrote CLAUDE.md, AGENTS.md and README for
  V3.
