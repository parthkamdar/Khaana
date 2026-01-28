import { Database } from '@/lib/supabase/types'

export type WeeklyPlan = Database['public']['Tables']['weekly_plans']['Row']
export type MealSlot = Database['public']['Tables']['meal_slots']['Row']
export type MealDish = Database['public']['Tables']['meal_dishes']['Row']

export type MealType = 'lunch' | 'dinner'

export const DAYS = [
    { value: 0, label: 'Mon' },
    { value: 1, label: 'Tue' },
    { value: 2, label: 'Wed' },
    { value: 3, label: 'Thu' },
    { value: 4, label: 'Fri' },
    { value: 5, label: 'Sat' },
] as const

export type DayValue = 0 | 1 | 2 | 3 | 4 | 5

export interface MealSlotWithDishes extends MealSlot {
    meal_dishes: {
        id: string
        position: number
        recipe: {
            id: string
            name: string
            image_url: string | null
            recipe_ingredients: {
                quantity_grams: number
                ingredient: {
                    protein_per_100g: number | null
                    carbs_per_100g: number | null
                    fats_per_100g: number | null
                    fibre_per_100g: number | null
                }
            }[]
        }
    }[]
}

export interface WeeklyPlanWithSlots extends WeeklyPlan {
    meal_slots: MealSlotWithDishes[]
}
