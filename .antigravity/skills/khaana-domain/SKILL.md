# Khaana Domain Skill

## Description
Use this skill when working on Khaana-specific business logic: macro calculations, meal planning, ingredient management, or grocery list generation.

---

## Core Concepts

### Household
- A household is the primary data boundary
- A couple shares one household
- All data (recipes, menus, lists) belongs to a household
- Users authenticate individually but share household data

### Menu Structure
- One menu = 1 week (Monday to Sunday)
- Each day has 2 slots: Lunch and Dinner
- 14 total meal slots per week
- A slot can be empty or contain one recipe

### Macros
- Four tracked macros: Protein, Carbs, Fat, Fiber
- Stored per 100g on ingredients
- Calculated dynamically for recipes based on ingredient quantities
- Aggregated at daily and weekly levels

### PWA Structure
- Manifest: `public/manifest.json`
- Service Worker: `src/app/sw.ts` (Serwist)
- Offline Page: `src/app/offline/page.tsx`
- Icons: `public/icons/`

---

## Data Types

```typescript
// features/shared/types.ts

export interface Macros {
  protein: number  // grams
  carbs: number    // grams
  fat: number      // grams
  fiber: number    // grams
}

export type MealType = 'lunch' | 'dinner'

export interface Ingredient {
  id: string
  name: string
  protein_per_100g: number
  carbs_per_100g: number
  fats_per_100g: number
  fibre_per_100g: number
  is_preseeded: boolean
}

export interface Tag {
  id: string
  name: string
  emoji: string | null
  sort_order: number | null
}

export interface RecipeTag {
  recipe_id: string
  tag_id: string
  tag: Tag // joined
}

export interface RecipeIngredient {
  ingredient: Ingredient
  quantity_grams: number
}

export interface Recipe {
  id: string
  name: string
  image_url: string | null
  description: string | null
  instructions: string | null
  prep_time_mins: number | null
  times_made: number
  last_made_at: string | null
}

export interface RecipeWithIngredients extends Recipe {
  ingredients: RecipeIngredient[]
  tags: Tag[]
  macros: Macros  // computed
}

export interface MenuItem {
  id: string
  menu_date: string  // ISO date string
  meal_type: MealType
  recipe: Recipe | null
}

export interface DayMenu {
  date: Date
  lunch: MenuItem | null
  dinner: MenuItem | null
  macros: Macros  // computed from lunch + dinner
}

export interface WeekMenu {
  startDate: Date  // Monday
  endDate: Date    // Sunday
  days: DayMenu[]
  macros: Macros   // computed sum of all days
}

export interface List {
  id: string
  title: string
  description: string | null
}

export interface ListItem {
  id: string
  list_id: string
  text: string
  is_checked: boolean
  checked_at: string | null // ISO timestamp
  position: number
}
```

---

## Macro Calculation Functions

```typescript
// lib/utils/macros.ts

import { type Macros, type RecipeIngredient } from '@/features/shared/types'

/**
 * Calculate macros for a recipe based on its ingredients
 */
export function calculateRecipeMacros(ingredients: RecipeIngredient[]): Macros {
  return ingredients.reduce(
    (acc, { ingredient, quantity_grams }) => ({
      protein: acc.protein + (ingredient.protein_per_100g * quantity_grams) / 100,
      carbs: acc.carbs + (ingredient.carbs_per_100g * quantity_grams) / 100,
      fat: acc.fat + (ingredient.fats_per_100g * quantity_grams) / 100,
      fiber: acc.fiber + (ingredient.fibre_per_100g * quantity_grams) / 100,
    }),
    { protein: 0, carbs: 0, fat: 0, fiber: 0 }
  )
}

/**
 * Sum multiple macro objects
 */
export function sumMacros(...macrosList: (Macros | null | undefined)[]): Macros {
  return macrosList.reduce(
    (acc, macros) => {
      if (!macros) return acc
      return {
        protein: acc.protein + macros.protein,
        carbs: acc.carbs + macros.carbs,
        fat: acc.fat + macros.fat,
        fiber: acc.fiber + macros.fiber,
      }
    },
    { protein: 0, carbs: 0, fat: 0, fiber: 0 }
  )
}

/**
 * Format macros for display (1 decimal place)
 */
export function formatMacros(macros: Macros): Macros {
  return {
    protein: Math.round(macros.protein * 10) / 10,
    carbs: Math.round(macros.carbs * 10) / 10,
    fat: Math.round(macros.fat * 10) / 10,
    fiber: Math.round(macros.fiber * 10) / 10,
  }
}

/**
 * Calculate total calories from macros
 * Protein: 4 cal/g, Carbs: 4 cal/g, Fat: 9 cal/g, Fiber: 0 cal/g
 */
export function calculateCalories(macros: Macros): number {
  return Math.round(
    macros.protein * 4 + macros.carbs * 4 + macros.fat * 9
  )
}
```

---

## Menu Date Utilities

```typescript
// lib/utils/dates.ts

import { startOfWeek, endOfWeek, eachDayOfInterval, format, addWeeks, subWeeks } from 'date-fns'

/**
 * Get Monday-Sunday range for a given date
 */
export function getWeekRange(date: Date): { start: Date; end: Date } {
  return {
    start: startOfWeek(date, { weekStartsOn: 1 }), // Monday
    end: endOfWeek(date, { weekStartsOn: 1 }),     // Sunday
  }
}

/**
 * Get array of dates for the week
 */
export function getWeekDays(date: Date): Date[] {
  const { start, end } = getWeekRange(date)
  return eachDayOfInterval({ start, end })
}

/**
 * Format date for Supabase query (YYYY-MM-DD)
 */
export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

/**
 * Navigate weeks
 */
export function nextWeek(date: Date): Date {
  return addWeeks(date, 1)
}

export function previousWeek(date: Date): Date {
  return subWeeks(date, 1)
}
```

---

## Grocery List Generation

```typescript
// features/lists/utils/generate-grocery-list.ts

import { type RecipeWithIngredients } from '@/features/shared/types'

interface GroceryItem {
  ingredient_id: string
  name: string
  total_grams: number
}

/**
 * Aggregate ingredients from multiple recipes into a grocery list
 */
export function generateGroceryList(recipes: RecipeWithIngredients[]): GroceryItem[] {
  const ingredientMap = new Map<string, GroceryItem>()

  for (const recipe of recipes) {
    for (const { ingredient, quantity_grams } of recipe.ingredients) {
      const existing = ingredientMap.get(ingredient.id)
      
      if (existing) {
        existing.total_grams += quantity_grams
      } else {
        ingredientMap.set(ingredient.id, {
          ingredient_id: ingredient.id,
          name: ingredient.name,
          total_grams: quantity_grams,
        })
      }
    }
  }

  // Sort alphabetically by name
  return Array.from(ingredientMap.values()).sort((a, b) => 
    a.name.localeCompare(b.name)
  )
}

/**
 * Format quantity for display
 * < 1000g: show grams
 * >= 1000g: show kg
 */
export function formatQuantity(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(1)} kg`
  }
  return `${Math.round(grams)} g`
}
```

---

## Pre-seeded Ingredient Data

Common Indian cooking ingredients to seed on app initialization:

```typescript
// lib/data/preset-ingredients.ts

export const presetIngredients = [
  // Proteins
  { name: 'Chicken Breast', protein_per_100g: 31, carbs_per_100g: 0, fats_per_100g: 3.6, fibre_per_100g: 0 },
  { name: 'Paneer', protein_per_100g: 18, carbs_per_100g: 1.2, fats_per_100g: 25, fibre_per_100g: 0 },
  { name: 'Eggs', protein_per_100g: 13, carbs_per_100g: 1.1, fats_per_100g: 11, fibre_per_100g: 0 },
  { name: 'Tofu', protein_per_100g: 8, carbs_per_100g: 2, fats_per_100g: 4.8, fibre_per_100g: 0.3 },
  
  // Lentils/Dals
  { name: 'Toor Dal', protein_per_100g: 22, carbs_per_100g: 63, fats_per_100g: 1.5, fibre_per_100g: 15 },
  { name: 'Moong Dal', protein_per_100g: 24, carbs_per_100g: 59, fats_per_100g: 1.2, fibre_per_100g: 16 },
  { name: 'Chana Dal', protein_per_100g: 20, carbs_per_100g: 60, fats_per_100g: 5, fibre_per_100g: 18 },
  { name: 'Masoor Dal', protein_per_100g: 25, carbs_per_100g: 60, fats_per_100g: 1, fibre_per_100g: 11 },
  { name: 'Rajma (Kidney Beans)', protein_per_100g: 24, carbs_per_100g: 60, fats_per_100g: 0.8, fibre_per_100g: 25 },
  { name: 'Chole (Chickpeas)', protein_per_100g: 19, carbs_per_100g: 61, fats_per_100g: 6, fibre_per_100g: 17 },
  
  // Grains
  { name: 'Basmati Rice', protein_per_100g: 7, carbs_per_100g: 78, fats_per_100g: 0.6, fibre_per_100g: 0.4 },
  { name: 'Brown Rice', protein_per_100g: 7.5, carbs_per_100g: 76, fats_per_100g: 2.7, fibre_per_100g: 3.5 },
  { name: 'Wheat Flour (Atta)', protein_per_100g: 12, carbs_per_100g: 72, fats_per_100g: 1.7, fibre_per_100g: 11 },
  { name: 'Quinoa', protein_per_100g: 14, carbs_per_100g: 64, fats_per_100g: 6, fibre_per_100g: 7 },
  
  // Vegetables
  { name: 'Potato', protein_per_100g: 2, carbs_per_100g: 17, fats_per_100g: 0.1, fibre_per_100g: 2.2 },
  { name: 'Onion', protein_per_100g: 1.1, carbs_per_100g: 9, fats_per_100g: 0.1, fibre_per_100g: 1.7 },
  { name: 'Tomato', protein_per_100g: 0.9, carbs_per_100g: 3.9, fats_per_100g: 0.2, fibre_per_100g: 1.2 },
  { name: 'Spinach (Palak)', protein_per_100g: 2.9, carbs_per_100g: 3.6, fats_per_100g: 0.4, fibre_per_100g: 2.2 },
  { name: 'Cauliflower', protein_per_100g: 1.9, carbs_per_100g: 5, fats_per_100g: 0.3, fibre_per_100g: 2 },
  { name: 'Capsicum', protein_per_100g: 1, carbs_per_100g: 6, fats_per_100g: 0.3, fibre_per_100g: 2.1 },
  { name: 'Brinjal (Eggplant)', protein_per_100g: 1, carbs_per_100g: 6, fats_per_100g: 0.2, fibre_per_100g: 3 },
  { name: 'Okra (Bhindi)', protein_per_100g: 2, carbs_per_100g: 7, fats_per_100g: 0.1, fibre_per_100g: 3.2 },
  
  // Dairy
  { name: 'Milk (Full Fat)', protein_per_100g: 3.3, carbs_per_100g: 4.8, fats_per_100g: 3.3, fibre_per_100g: 0 },
  { name: 'Curd (Yogurt)', protein_per_100g: 3.5, carbs_per_100g: 4.7, fats_per_100g: 3.3, fibre_per_100g: 0 },
  { name: 'Ghee', protein_per_100g: 0, carbs_per_100g: 0, fats_per_100g: 99.5, fibre_per_100g: 0 },
  
  // Oils
  { name: 'Mustard Oil', protein_per_100g: 0, carbs_per_100g: 0, fats_per_100g: 100, fibre_per_100g: 0 },
  { name: 'Sunflower Oil', protein_per_100g: 0, carbs_per_100g: 0, fats_per_100g: 100, fibre_per_100g: 0 },
  { name: 'Coconut Oil', protein_per_100g: 0, carbs_per_100g: 0, fats_per_100g: 100, fibre_per_100g: 0 },
]
```

---

## Business Rules

### Recipe Frequency
- `times_made` increments when a recipe is added to a past or current date
- `last_made_at` updates to the most recent menu date
- Used to show "frequently made" vs "try again" indicators

### Menu Item Constraints
- One recipe per slot (lunch or dinner per day)
- Recipe can be reused multiple times in same week
- Empty slots allowed (not all 14 must be filled)

### Household Sharing
- Both users see same recipes, menus, lists
- No per-user preferences (shared household goals)
- Concurrent editing allowed (last write wins)

### Image Handling
- Max 500KB after compression
- Stored in Supabase Storage: `recipe-images/{recipe_id}/{timestamp}.jpg`
- Public URLs (no auth required to view)

---

## Validation Rules

```typescript
// Ingredient macros must be non-negative
const ingredientSchema = z.object({
  name: z.string().min(1).max(100),
  protein_per_100g: z.number().min(0).max(100),
  carbs_per_100g: z.number().min(0).max(100),
  fats_per_100g: z.number().min(0).max(100),
  fibre_per_100g: z.number().min(0).max(100),
})

// Recipe must have at least one ingredient
const recipeSchema = z.object({
  name: z.string().min(1).max(200),
  ingredients: z.array(z.object({
    ingredient_id: z.string().uuid(),
    quantity_grams: z.number().positive(),
  })).min(1, 'At least one ingredient required'),
})

// Menu date must be valid
const menuItemSchema = z.object({
  menu_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  meal_type: z.enum(['lunch', 'dinner']),
  recipe_id: z.string().uuid().nullable(),
})
```

---

## UI Copy Guidelines

| Term | Display As |
|------|------------|
| lunch | "Lunch" |
| dinner | "Dinner" |
| protein | "Protein" |
| carbs | "Carbs" |
| fat | "Fat" |
| fiber | "Fiber" |
| times_made | "Made X times" |
| last_made_at | "Last made: [date]" |
| empty slot | "Tap to add" |
