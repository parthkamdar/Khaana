# Code conventions

Loaded by both sides: Claude (via CLAUDE.md) and opencode (via `opencode.json` → `instructions`).
Keep it short. Every line here is paid for in every session.

## Stack

Next.js 16 App Router (webpack) · React 19 + TypeScript strict · Tailwind v4 · TanStack Query ·
Supabase (Postgres + household-scoped RLS, `@supabase/ssr`) · Serwist PWA · Vitest + Testing
Library (jsdom) · pnpm · Vercel (production = `main`). **Free tier only. No paid services.**

## Layout

```
src/app/            routes (page.tsx / layout.tsx / route.ts)
src/components/     app-wide components; ui1/ = auth-screen primitives only
src/features/<f>/   components/, hooks/, types.ts, index.ts (public surface)
src/lib/supabase/   client.ts, server.ts, types.ts (generated — never hand-edit)
supabase/migrations the only place migrations live
```

Cross-feature imports go through the feature's `index.ts`. No circular dependencies.

## TypeScript / React

- No `any`, `@ts-ignore`, `@ts-expect-error` or `eslint-disable`. The gate rejects them.
- Named exports. Default exports only where Next.js requires them (`page`, `layout`, `route`).
- The props interface lives in the same file, and props are destructured in the signature.
  Tailwind classes only, no inline styles.
- React 19 compiler rules: never read `ref.current` during render; never declare components
  inside components; keep memo dependency arrays exact; escape `'` and `"` in JSX.
- Every async UI has loading and error states. Use `e.stopPropagation()` on nested clickables.
- Files are kebab-case and components PascalCase. Hooks are `use-x.ts` exporting `useX`.

## Supabase

- Take column names from `src/lib/supabase/types.ts`, not from memory or docs.
- Check every call: `const { data, error } = await …; if (error) throw error`.
- Query keys are a const object per feature. Mutations invalidate what they change.
- New tables need RLS scoped to the user's `household_id`.
- Migrations: only **new** files, named `YYYYMMDDHHMMSS_name.sql`. Existing ones are applied
  to the live project and immutable. Keep the DOWN section commented out (`--`), because
  `supabase db push` runs every statement.
- Nobody but Parth runs `supabase db push` or regenerates `types.ts` against the live project.

## Tests

- Vitest + Testing Library. Tests sit next to the code as `*.test.ts(x)`.
- Test behaviour through the public interface. Mock Supabase at the `createClient` boundary.
- Commands: `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm build`.
