# AGENTS.md — Khaana

You are the executor. Your contract is `.harness/EXECUTOR.md`, and Khaana's code rules are in
`docs/conventions.md`. opencode loads both automatically via `opencode.json`; read them if they
aren't already in context.

## Khaana-specific

- Never run `supabase` commands, and never edit `src/lib/supabase/types.ts` or an existing file
  in `supabase/migrations/`. A package may add a **new** migration file when it lists one in
  scope.
- Package manager is **pnpm**. Checks: `pnpm typecheck`, `pnpm lint`, `pnpm test`,
  `pnpm build`.
