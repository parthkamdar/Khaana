import { Database } from '@/lib/supabase/types'

export type Dish = Database['public']['Tables']['dishes']['Row']
export type DishInsert = Database['public']['Tables']['dishes']['Insert']
export type DishUpdate = Database['public']['Tables']['dishes']['Update']

/** Matches the dishes.type CHECK constraint (supabase/migrations/20260830000002_v2_dishes.sql). */
export type DishCategory = 'curry' | 'dal' | 'bread' | 'rice' | 'other'

export const DISH_CATEGORIES: { value: DishCategory; label: string }[] = [
    { value: 'curry', label: 'Mains' },
    { value: 'dal', label: 'Dals' },
    { value: 'rice', label: 'Rice' },
    { value: 'bread', label: 'Breads' },
    { value: 'other', label: 'Side dishes' },
]

export function dishCategoryLabel(type: string | null): string {
    return DISH_CATEGORIES.find((c) => c.value === type)?.label ?? 'Other'
}
