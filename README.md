# Khaana

A PWA for Indian households with a cook. It's being rebuilt from a clean slate (V3, Nov 2026).

What works today: sign up, log in, password reset, household invites, and a placeholder home
page.

## Setup

```bash
pnpm install
pnpm dev   # needs .env.local with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Checks: `pnpm typecheck && pnpm lint && pnpm build`.

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind v4 · Supabase · Serwist (PWA) · Vercel.

Conventions are in [AGENTS.md](AGENTS.md). The working model is in [CLAUDE.md](CLAUDE.md).
Earlier versions are archived as git tags `archive/v1` and `archive/v2-pivot`.
