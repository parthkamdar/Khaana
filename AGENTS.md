# AGENTS.md — Khaana conventions

Khaana is a PWA for Indian households with a cook. The project was reset to a clean slate on
2026-11-14 (V3). Only backend, auth and deployment carry forward, and the product is being
rebuilt. Don't use archived git tags (`archive/*`) as requirements.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router (`next dev --webpack`, `next build --webpack`) |
| Language | TypeScript (strict) + React 19 (React Compiler rules) |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`) + CSS custom properties |
| Server state | `@tanstack/react-query` |
| Backend & auth | Supabase (Postgres + household-scoped RLS, `@supabase/ssr`) |
| PWA | Serwist (`src/app/sw.ts` → `public/sw.js`) |
| Hosting | Vercel (production = `main`) |
| Package manager | pnpm (`pnpm-lock.yaml` only) |

Constraint: **free tier only.** No paid services or dependencies.

## Layout

```
src/
├── app/              # routes (auth screens + placeholder home today)
├── components/       # app-wide components; ui1/ = auth-screen primitives only
├── features/<name>/  # self-contained feature: components/, hooks/, types.ts, index.ts
├── lib/supabase/     # client.ts, server.ts, types.ts (generated)
└── styles/           # design tokens
supabase/migrations/  # the only place migrations live
```

- Cross-feature imports go through the feature's `index.ts`.
- No circular dependencies between features.

## Code rules

- **No `any`.** Use interfaces, generics, or `unknown` with type guards. No `@ts-ignore`. If a
  suppression is unavoidable, use `@ts-expect-error` with a reason.
- **Named exports** everywhere, except where Next.js requires a default (`page.tsx`,
  `layout.tsx`, `route.ts`).
- Props interface goes in the same file. Destructure props in the signature.
- Tailwind classes only. No inline styles.
- **React 19 compiler rules:**
  1. Never read `ref.current` during render. Read it only in effects and handlers.
  2. Never declare components inside other components.
  3. Keep `useMemo` and `useCallback` dependency arrays aligned with what is used.
  4. Escape `'` and `"` in JSX (`&apos;`, `&quot;`).
- Declare every `useRef` before using `.current`.
- Nested click handlers inside clickable containers call `e.stopPropagation()`.

## Supabase rules

- Check `src/lib/supabase/types.ts` for real column names before writing a query.
- Handle every Supabase error: `const { data, error } = await …; if (error) throw error`.
- React Query keys are const objects per feature. Mutations invalidate the queries they affect.
- New tables: RLS enabled, access scoped to the user's `household_id`.
- Migrations: add new files only, named `YYYYMMDDHHMMSS_name.sql` in `supabase/migrations/`.
  Never edit an existing migration. Comment out the DOWN section.
- Regenerate types after a schema change:
  `pnpm supabase gen types typescript --project-id <id> > src/lib/supabase/types.ts`

## Agent Instructions

### Always Do
- Run `pnpm typecheck`, `pnpm lint` and `pnpm build`. All three must pass with 0 errors.
- Add loading and error states to anything async.
- Test touch and click interactions before reporting done.
- End every task with the status report below.

### Never Do
- Install paid dependencies.
- Use `any` or `@ts-ignore`.
- Skip RLS on a new table.
- Edit or delete an existing migration file.
- Put credentials anywhere except `.env.local`.
- Use `src/components/ui1/` outside the auth screens.
- Change files outside the scope of the prompt you were given.

### Status Report Format
```
## Status Report
**Task:** [what was requested]
**Changes:**
- [file]: [what changed]
**Verification:** [typecheck / lint / build results]
**Tests needed:** [manual verification steps]
**Risks:** [anything to watch out for]
```

## Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm typecheck` | TypeScript |
| `pnpm lint` | ESLint |
| `pnpm build` | Production build |
