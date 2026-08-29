import { Database } from '@/lib/supabase/types'

export type Recipe = Database['public']['Tables']['recipes']['Row']
export type RecipeInsert = Database['public']['Tables']['recipes']['Insert']
export type RecipeUpdate = Database['public']['Tables']['recipes']['Update']

export type Tag = Database['public']['Tables']['tags']['Row']
export type RecipeTag = Database['public']['Tables']['recipe_tags']['Row']

export interface RecipeWithDetails extends Recipe {
    recipe_tags: {
        tag: Tag
    }[]
}

export interface RecipeSummary extends Recipe {
    recipe_tags: {
        tag: Tag
    }[]
}
