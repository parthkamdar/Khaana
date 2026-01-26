import { Database } from '@/lib/supabase/types'

export type Ingredient = Database['public']['Tables']['ingredients']['Row']
export type IngredientInsert = Database['public']['Tables']['ingredients']['Insert']
export type IngredientUpdate = Database['public']['Tables']['ingredients']['Update']
