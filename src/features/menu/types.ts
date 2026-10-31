import { Database } from '@/lib/supabase/types'

export type WeeklyPlan = Database['public']['Tables']['weekly_plans']['Row']
export type MealSlot = Database['public']['Tables']['meal_slots']['Row']
export type MealComponent = Database['public']['Tables']['meal_components']['Row']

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

export interface SlotDish {
    id: string
    name: string
    image_url: string | null
}

export interface MealSlotWithComponents extends MealSlot {
    meal_components: {
        id: string
        position: number
        quantity_text: string | null
        dish: SlotDish
    }[]
}

export interface WeeklyPlanWithSlots extends WeeklyPlan {
    meal_slots: MealSlotWithComponents[]
}
