# Changelog

## [0.1.0] - 2026-01-30

### Added
- **Auth**: Magic link authentication with Supabase
- **Household**: Setup flow for new users
- **Ingredients**: CRUD with 83 preseeded Indian ingredients, swipe-to-reveal actions
- **Recipes**: CRUD with image upload, tags, ingredients, rich text description
- **Menu**: Weekly meal planning (Mon-Sat), day tabs, lunch/dinner sections
- **Lists**: General purpose lists with checkbox items, 24h auto-delete for checked items
- **PWA**: Installable app with offline support

### Technical
- Next.js 16 with App Router
- Supabase for auth, database, storage
- React Query for server state
- Tailwind + shadcn/ui for styling
- Tiptap for rich text editing
- Serwist for PWA/service worker
