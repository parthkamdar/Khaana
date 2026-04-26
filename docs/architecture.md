# Architecture — Khaana

> **Technical patterns, conventions, and gotchas.** For data model, see `schema.md`. For project status and roadmap, see `project-context.md`.

---

## Tech stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router) | TypeScript strict |
| Styling | Tailwind v4 + custom `ui1/` design system | No shadcn in active screens |
| State | React Query (server) + Zustand (UI) | |
| Backend | Supabase | Postgres + Auth + Storage, free tier |
| Auth | Email/password | Migrated from magic link due to free-tier daily limits |
| Rich text | Tiptap | Recipe descriptions |
| PWA | Serwist | Production-only registration |
| Build | webpack | Turbopack incompatible with SVGR |
| Hosting | Vercel | Free tier |
| Package manager | pnpm | |

**Locked decisions** — do not change without explicit discussion:
- Free tier only. No paid deps without approval.
- Mobile-first. Phone is primary device.
- Webpack, not Turbopack (SVGR breaks under Turbopack).

---

## Folder structure

```
src/
├── app/
│   ├── (dashboard)/          # Routes wrapped in NavigationBar
│   │   ├── layout.tsx
│   │   ├── menu/
│   │   ├── recipes/          # "Dishes" in UI
│   │   ├── ingredients/
│   │   └── lists/
│   ├── login/
│   ├── signup/               # 3-step wizard
│   ├── forgot-password/
│   ├── reset-password/
│   ├── invite/[token]/
│   ├── auth/callback/
│   ├── offline/              # PWA fallback
│   ├── sw.ts                 # Service worker source
│   └── layout.tsx            # Root
├── components/
│   ├── ui/                   # ⚠ Dead — shadcn folder, unused by active screens
│   ├── ui1/                  # ✅ Active design system (24 components)
│   └── providers.tsx
├── features/
│   ├── auth/
│   ├── ingredients/
│   ├── recipes/
│   ├── menu/
│   └── lists/
├── lib/
│   └── supabase/
│       ├── client.ts
│       ├── server.ts
│       └── types.ts          # Generated from DB
└── middleware.ts             # Auth session refresh + route protection
```

---

## Feature module pattern

Every feature follows this shape:

```
src/features/[feature]/
├── components/       # React components
├── hooks/            # React Query hooks
├── utils/            # Optional helpers
├── types.ts          # TypeScript interfaces
└── index.ts          # Public exports only
```

Rule: feature internals are private. Other features only import from `index.ts`.

---

## React Query conventions

### Query key factory
```typescript
export const xxxKeys = {
  all: ['xxx'] as const,
  list: () => [...xxxKeys.all, 'list'] as const,
  detail: (id: string) => [...xxxKeys.all, 'detail', id] as const,
}
```

### Stale times
- Recipes: 5 minutes
- Ingredients: 24 hours (rarely change)
- Lists: 2 minutes (frequently edited)

### Mutation pattern
- Use optimistic updates for toggles (favourite, checkbox) — UI feels instant
- Invalidate the relevant key on `onSuccess`
- Never roll back optimistic updates silently — show an error

---

## Supabase patterns

### Client/server split
- `lib/supabase/client.ts` — browser, used in client components and React Query hooks
- `lib/supabase/server.ts` — server, used in server components and route handlers
- Never mix. Server client uses cookies; browser client uses session storage.

### RLS
- Every table has RLS. No exceptions.
- See `schema.md` for the three RLS patterns (direct, nested, public-by-token).

### Migrations
- Format: `supabase/migrations/YYYYMMDDHHMMSS_description.sql`
- Always include UP and DOWN in comments — even if DOWN is "DROP TABLE x"
- After schema change: `supabase gen types typescript --project-id [ID] > src/lib/supabase/types.ts`
- Postgres does not support `CREATE POLICY IF NOT EXISTS`. Use `DROP POLICY IF EXISTS` first.

### Type safety
`src/lib/supabase/types.ts` is generated. Don't edit it manually. If types feel wrong, regenerate before debugging.

---

## Auth system

### Implementation
- Email/password via Supabase
- 3-step signup wizard (personal info → household → optional invites)
- Custom token-based invite system (`/invite/[token]`, 7-day expiry)
- Password reset via Supabase email + custom reset page

### Middleware
- Protects all routes by default
- Public routes: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/invite/[token]`
- Excludes static files, service worker files, public assets

### Auth hooks
`src/features/auth/hooks/use-auth.ts` exposes: `useLogin`, `useSignup`, `useLogout`, `useResetPassword`.

### Known limitations (acceptable for current scale)
- Invite emails are NOT sent automatically — invite records created, link must be shared manually. Resend/SendGrid integration is post-MVP.
- Email verification disabled (auto-confirm) — closed beta only.
- No profile/settings page — change password via forgot-password flow.
- Single Supabase project for dev and prod — causes email URL confusion.

---

## Macro calculation

**Pre-calculated in the database.** Do not recompute client-side. See `schema.md` → `calculate_recipe_macros()` function.

Reference formula (only for understanding, not for implementation):
```
calories = round(protein × 4 + carbs × 4 + fats × 9)
```

Performance impact of pre-calculation: recipe-list payload reduced from ~10MB to ~50KB; load time from 5–10s to <1s.

---

## PWA

- Manifest: `public/manifest.json`
- Service worker source: `src/app/sw.ts`
- Caching strategy via Serwist:
  - Supabase API: NetworkFirst, 24h cache
  - Images: CacheFirst, 30 days
  - Fonts: CacheFirst, 1 year
- **Registration is production-only** (`process.env.NODE_ENV === 'production'`). Dev SW conflicts with middleware redirects.
- Offline fallback: `/offline`

---

## Image handling

- Supabase Storage bucket: `recipe-images` (public)
- Client-side compression to <0.5MB before upload (1GB total storage cap)
- Use Next.js `<Image>` for rendering — handles WebP/AVIF, lazy loading, responsive sizes

---

## Gotchas — read every time

These have caused real bugs. Add to "Do NOT" sections of Antigravity prompts when relevant.

### Schema
- See `schema.md` "Naming gotchas" — `fats` not `fat`, `fibre` not `fiber`, `is_preseeded` not `is_preset`, `recipes` not `dishes`, `position >= 1`, no Sunday.

### Build & tooling
- **Turbopack breaks SVGR.** Dev script must use `pnpm dev --webpack`. Build uses webpack by default.
- **Tailwind v4 `@theme inline` overrides built-in scales.** Custom spacing definitions conflict with utility classes; CSS variable usage is unaffected. Document any custom token additions carefully.

### Next.js 16
- **`useSearchParams` requires Suspense boundary.** Affected pages need `<Suspense>` wrapping or a server/client component split. Common trap on auth pages.
- **App Router server components cannot use browser-only APIs.** When in doubt, mark `'use client'`.

### React / SSR
- **Tiptap:** `useEditor({ immediatelyRender: false })` — prevents hydration errors.
- **Radix/shadcn popovers:** Add a `mounted` state check before rendering — prevents hydration warnings. (Mostly historical now that ui1 doesn't use Radix.)

### Auth
- **Auth pages must be excluded from middleware redirect.** Otherwise login/signup themselves redirect to login.
- **Links to auth pages must be outside `<form>` tags.** Otherwise form submit swallows the click.
- **Service worker registration must be production-only.** Dev SW conflicts with middleware.

### Design system (ui1)
- **CVA boolean variants conflict with manual className logic.** Width handling must be outside CVA, not inside. Past bug: `Button fullWidth` didn't work when width was a CVA variant.
- **Lucide icons are stroke-based — no `fill` attribute needed.** Use `color` or CSS `color` inheritance via `currentColor`. Unlike the old Material Symbols, do not set `fill="currentColor"` on Lucide components (they use `stroke`).
- **Three fonts loaded via `next/font/google`** (Inter Tight, Inter, JetBrains Mono). Do not re-import via `<link>` or `@import`. Quicksand has been removed as of the UI V2 reskin.

---

## Code quality rules

- **No `any` type.** Use `unknown` and narrow, or define a proper type.
- **No default exports.** Named exports only — easier to refactor and find references.
- **Feature internals are private.** Cross-feature imports go through `index.ts`.
- **No new components in `src/components/ui/`.** That folder is dead. Add to `ui1/`.
- **No shadcn imports in active feature screens.** Migrate to `ui1/` if needed.
- **No lucide-react imports in active feature screens.** Lucide is the approved icon library but may only be imported inside `src/components/ui1/icons.ts`. All feature code imports icons from `ui1/icons.ts` exclusively — never from `lucide-react` directly.

---

## Commands

```bash
# Dev
pnpm dev                    # Webpack mode (required for SVGR)
pnpm typecheck
pnpm lint

# Production
pnpm build                  # Uses webpack
pnpm start

# Database
supabase gen types typescript --project-id [ID] > src/lib/supabase/types.ts
```

---

## Architectural decisions log

Material decisions worth remembering. Append new ones here when made.

### Pre-calculated macros (Feb 2, 2026)
**Problem:** Client-side macro calculation = ~10MB payloads, 5–10s load times.
**Decision:** Move to DB-level calculation via trigger.
**Result:** 90% perf improvement. Payload now ~50KB, load <1s.

### Email/password over magic link (Feb 7–9, 2026)
**Problem:** Supabase free tier daily OTP send limits blocked development.
**Decision:** Migrate to email/password with custom invite system.
**Trade-off:** Lost passwordless convenience. Gained reliability and control.

### Custom invite system over Supabase built-in (Feb 9, 2026)
**Decision:** Token-based invites with 7-day expiry, manual link sharing.
**Trade-off:** No automatic emails. Acceptable for closed beta; Resend integration is post-MVP.

### Custom `ui1/` over `@material/web` (Feb 2026)
**Problem:** `@material/web` (Lit Web Components) doesn't SSR with Next.js.
**Decision:** Build custom MD3-inspired React components + Tailwind. CVA for variants, SVGR for icons.
**Result:** Full SSR compatibility, design tokens as single source of truth.

### CSS variables as single source of truth (Feb 2026)
**Decision:** All design tokens live in `globals.css` as CSS variables. Tailwind v4 `@theme inline` references them.
**Rationale:** Framework independence — tokens work even if Tailwind is removed later.

### Production-only service worker (Feb 9, 2026)
**Problem:** Dev SW caused middleware redirect errors.
**Decision:** Register SW only when `NODE_ENV === 'production'`.
**Result:** Clean dev console, PWA still works in prod.
