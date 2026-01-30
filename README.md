# 🍜 Khaana - Weekly Meal Planner

A PWA meal planning app for Indian households. Plan macro-conscious weekly meals, manage recipes, and organize grocery lists.

## Features

- **🥗 Ingredients** — Pre-seeded database of 83 Indian cooking ingredients with macro info (protein, carbs, fats, fibre per 100g)
- **🍛 Recipes** — Store recipes with photos, ingredients, rich text descriptions, and auto-calculated macros
- **📅 Weekly Menu** — Plan lunch & dinner for Mon-Sat with cumulative macro tracking
- **📝 Lists** — General purpose checklists with auto-delete for checked items after 24 hours
- **📱 PWA** — Installable on mobile, works offline with cached data

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| State | React Query + Zustand |
| Backend | Supabase (Auth, DB, Storage) |
| Rich Text | Tiptap |
| PWA | Serwist |
| Hosting | Vercel |

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- Supabase account (free tier works)

### Installation
```bash
# Clone the repo
git clone https://github.com/your-username/khaana.git
cd khaana

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
```

### Environment Variables

Create `.env.local` with:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Database Setup

1. Create a new Supabase project
2. Run the SQL migrations in `supabase/migrations/` (or set up via Supabase dashboard)
3. Create a storage bucket called `recipe-images` (public)
4. Configure auth:
   - Enable Email provider with Magic Links
   - Set Site URL to your domain
   - Add redirect URLs for `/auth/callback`

### Development
```bash
# Start dev server
pnpm dev

# Type check
pnpm typecheck

# Lint
pnpm lint

# Build for production
pnpm build

# Start production server
pnpm start
```

### Regenerate Types

After schema changes, regenerate Supabase types:
```bash
supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/types.ts
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (dashboard)/        # Protected routes with bottom nav
│   │   ├── menu/           # Weekly meal planner
│   │   ├── lists/          # Checklists
│   │   ├── recipes/        # Recipe CRUD
│   │   └── ingredients/    # Ingredients list
│   ├── login/              # Auth page
│   ├── setup/              # Household creation
│   └── offline/            # PWA offline fallback
├── components/
│   ├── ui/                 # shadcn/ui components
│   └── ...                 # Shared components
├── features/               # Feature modules
│   ├── auth/
│   ├── ingredients/
│   ├── recipes/
│   ├── menu/
│   └── lists/
└── lib/
    ├── supabase/           # Supabase clients + types
    └── utils.ts
```

## Deployment

### Vercel

1. Connect your GitHub repo to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy

### Supabase Configuration
Update these in Supabase Dashboard → Authentication → URL Configuration:

- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `https://your-app.vercel.app/auth/callback`

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — Technical architecture and database schema
- [AGENTS.md](AGENTS.md) — Development conventions
- [CHANGELOG.md](CHANGELOG.md) — Version history

## License
MIT
