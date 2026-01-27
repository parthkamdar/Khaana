import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type Recipe, type RecipeWithDetails, type RecipeInsert, type RecipeUpdate } from '../types'

export const recipeKeys = {
    all: ['recipes'] as const,
    list: () => [...recipeKeys.all, 'list'] as const,
    detail: (id: string) => [...recipeKeys.all, 'detail', id] as const,
}

export function useRecipes() {
    return useQuery({
        queryKey: recipeKeys.list(),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('recipes')
                .select(`
          *,
          recipe_ingredients (
            *,
            ingredient:ingredients (*)
          ),
          recipe_tags (
            tag:tags (*)
          )
        `)
                .order('created_at', { ascending: false })

            if (error) throw error
            return data as RecipeWithDetails[]
        },
    })
}

export function useRecipe(id: string) {
    return useQuery({
        queryKey: recipeKeys.detail(id),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('recipes')
                .select(`
          *,
          recipe_ingredients (
            *,
            ingredient:ingredients (*)
          ),
          recipe_tags (
            tag:tags (*)
          )
        `)
                .eq('id', id)
                .single()

            if (error) throw error
            return data as RecipeWithDetails
        },
        enabled: !!id,
    })
}

export function useCreateRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (input: {
            recipe: Omit<RecipeInsert, 'id' | 'created_at' | 'household_id'>
            ingredients: { ingredient_id: string; quantity_grams: number }[]
            tag_ids: string[]
        }) => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const { data: profile } = await supabase
                .from('users')
                .select('household_id')
                .eq('id', user.id)
                .single()

            if (!profile?.household_id) throw new Error('No household')

            // Create recipe
            const { data: recipe, error: recipeError } = await supabase
                .from('recipes')
                .insert({
                    ...input.recipe,
                    household_id: profile.household_id,
                })
                .select()
                .single()

            if (recipeError) throw recipeError

            // Add ingredients
            if (input.ingredients.length > 0) {
                const { error: ingredientsError } = await supabase
                    .from('recipe_ingredients')
                    .insert(
                        input.ingredients.map((ing) => ({
                            recipe_id: recipe.id,
                            ingredient_id: ing.ingredient_id,
                            quantity_grams: ing.quantity_grams,
                        }))
                    )
                if (ingredientsError) throw ingredientsError
            }

            // Add tags
            if (input.tag_ids.length > 0) {
                const { error: tagsError } = await supabase
                    .from('recipe_tags')
                    .insert(
                        input.tag_ids.map((tag_id) => ({
                            recipe_id: recipe.id,
                            tag_id,
                        }))
                    )
                if (tagsError) throw tagsError
            }

            return recipe
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: recipeKeys.list() })
        },
    })
}

export function useUpdateRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (input: {
            id: string
            recipe: RecipeUpdate
            ingredients?: { ingredient_id: string; quantity_grams: number }[]
            tag_ids?: string[]
        }) => {
            const supabase = createClient()

            // Update recipe
            const { data: recipe, error: recipeError } = await supabase
                .from('recipes')
                .update(input.recipe)
                .eq('id', input.id)
                .select()
                .single()

            if (recipeError) throw recipeError

            // Replace ingredients if provided
            if (input.ingredients !== undefined) {
                await supabase.from('recipe_ingredients').delete().eq('recipe_id', input.id)

                if (input.ingredients.length > 0) {
                    const { error } = await supabase
                        .from('recipe_ingredients')
                        .insert(
                            input.ingredients.map((ing) => ({
                                recipe_id: input.id,
                                ingredient_id: ing.ingredient_id,
                                quantity_grams: ing.quantity_grams,
                            }))
                        )
                    if (error) throw error
                }
            }

            // Replace tags if provided
            if (input.tag_ids !== undefined) {
                await supabase.from('recipe_tags').delete().eq('recipe_id', input.id)

                if (input.tag_ids.length > 0) {
                    const { error } = await supabase
                        .from('recipe_tags')
                        .insert(
                            input.tag_ids.map((tag_id) => ({
                                recipe_id: input.id,
                                tag_id,
                            }))
                        )
                    if (error) throw error
                }
            }

            return recipe
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: recipeKeys.list() })
            queryClient.invalidateQueries({ queryKey: recipeKeys.detail(variables.id) })
        },
    })
}

export function useDeleteRecipe() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const supabase = createClient()
            const { error } = await supabase.from('recipes').delete().eq('id', id)
            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: recipeKeys.list() })
        },
    })
}
