import { Database } from '@/lib/supabase/types'

export type Recipe = Database['public']['Tables']['recipes']['Row']
export type RecipeInsert = Database['public']['Tables']['recipes']['Insert']
export type RecipeUpdate = Database['public']['Tables']['recipes']['Update']

export type RecipeIngredient = Database['public']['Tables']['recipe_ingredients']['Row']
export type Tag = Database['public']['Tables']['tags']['Row']
export type RecipeTag = Database['public']['Tables']['recipe_tags']['Row']

export interface RecipeIngredientWithDetails extends RecipeIngredient {
    ingredient: {
        id: string
        name: string
        protein_per_100g: number | null
        carbs_per_100g: number | null
        fats_per_100g: number | null
        fibre_per_100g: number | null
    }
}

export interface RecipeWithDetails extends Recipe {
    recipe_ingredients: RecipeIngredientWithDetails[]
    recipe_tags: {
        tag: Tag
    }[]
}

export interface RecipeSummary extends Recipe {
    recipe_tags: {
        tag: Tag
    }[]
}

export interface Macros {
    protein: number
    carbs: number
    fats: number
    fibre: number
    calories: number
}

export type RecipeWithMacros = RecipeWithDetails
