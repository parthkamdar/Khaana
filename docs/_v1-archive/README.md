# V1 Archive

These docs describe **Khaana V1** (precise-macro recipe/ingredient planner), abandoned Aug 2026.
Kept for historical reference only. They are **superseded** and must not guide V2 work.

| Archived file | Superseded by |
|---|---|
| `project-context.md` | `docs/Khaana_Context.md` |
| `architecture.md` | `docs/Khaana_System_Architecture.md` + root `AGENTS.md` |
| `schema.md` | `docs/Khaana_System_Architecture.md` §2 + `supabase/migrations/` (V2) |
| `ui-design.md` | `docs/Khaana_Design_Context.md` |
| `CLAUDE.md` (docs-level architect manual) | root `CLAUDE.md` (V2 pivot brief) |
| `repo-root/ARCHITECTURE.md` | `docs/Khaana_System_Architecture.md` |
| `repo-root/CHANGELOG.md` | `docs/changelog.md` |
| `repo-root/Migrations/` | `supabase/migrations/` (V2 fresh schema) |
| `repo-root/Project Documentation/` | `docs/Khaana_System_Architecture.md` §2 |
| `repo-root/scratch/` | n/a — transient build/type output, regenerable |

## Still current — NOT archived

- The four `docs/Khaana_*.md` governing docs
- `docs/changelog.md`, `docs/decisions/` (historical record, kept per instruction)
- `docs/redesign-spec.md` — see reconciliation note below

## Reconciliation notes (open items, not resolved by the archive)

1. **`docs/redesign-spec.md` + `docs/decisions/2026-04-26-ui-reskin.md`** describe a "UI V2
   reskin" (Inter Tight/Inter/JetBrains Mono fonts, Lucide icons, 4-tab nav, "Pantry",
   "Generate via AI") marked *in progress* April 2026. The Aug 2026 V2-pivot docs
   (`Khaana_Design_Context.md`) instead describe the **original** `ui1` (Quicksand, Material
   Symbols/SVGR) as retained wholesale, and never mention the reskin. `package.json` has
   **both** `lucide-react` and `@material-symbols/svg-400` installed. Status of the reskin
   vs the V2 pivot is unresolved — left in place pending a call.
2. **Root `AGENTS.md`** (imported by `CLAUDE.md`, loaded every session) still carries V1
   conventions: `features/ingredients/` folder, "Macros stored per 100g on ingredients",
   "Dish macros = Σ(ingredient.macro × quantity / 100)", shadcn/ui. Contradicts the V2
   pivot. Not edited here — it's the active memory file and warrants its own deliberate pass.
3. **`.antigravity/skills/khaana-domain/SKILL.md`** is entirely V1 (macro calc functions,
   preset-ingredient seed data, grocery-list generation). **`supabase-patterns/SKILL.md`**
   uses `dish_ingredients` junction examples and names `src/lib/supabase/migrations/` as the
   canonical migration path (V2 uses `/supabase/migrations/`). Left for a separate pass.
