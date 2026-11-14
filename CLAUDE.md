# CLAUDE.md — Khaana

@.harness/ORCHESTRATOR.md
@docs/STATE.md
@docs/conventions.md

<!-- The generic workflow (personas, mandatory delegation, lifecycle, verdicts) is in
     .harness/ORCHESTRATOR.md, managed by ~/Projects/agent-harness: don't edit it here.
     Settings (trunk, commands, protected and immutable paths) are in harness.config.
     This file holds only what's specific to Khaana. "The user" in the harness docs is Parth. -->

## Project ground rules

- **V3 clean slate (2026-11-14).** Only backend (Supabase schema/RLS), auth, the PWA shell and
  the Vercel deploy carry forward. Earlier work lives in the tags `archive/v1` and
  `archive/v2-pivot`. They are **not requirements** unless Parth points at something.
- Branches: `v3` is the trunk and packages live on `wp/WP-NNN`. Never commit to `main`. Parth
  merges `v3` into `main`, which deploys production on Vercel.
- **Schema work is three steps:** a package adds a **new** migration file → Parth applies it
  (`supabase db push`) and regenerates `src/lib/supabase/types.ts` → the next package uses the
  new types. Existing migrations are applied to the live project and immutable, which the gate
  enforces.
- Credentials live only in `.env.local`. Never read them into any context or put them in a
  prompt.
- `src/components/ui1/` is for the auth screens only. The V3 product UI picks its own component
  layer.
- Docs stay small: `docs/STATE.md` (now), `docs/changelog.md` (history), `docs/decisions/`
  (rare one-pagers). Delete stale docs in the same change.
