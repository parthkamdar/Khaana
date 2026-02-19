import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type RecipeWithDetails, type RecipeInsert, type RecipeUpdate, type RecipeSummary } from '../types'

export const recipeKeys = {
    all: ['recipes'] as const,
    list: () => [...recipeKeys.all, 'list'] as const,
    detail: (id: string) => [...recipeKeys.all, 'detail', id] as const,
}

const RECIPE_WITH_DETAILS_QUERY = `
    *,
    recipe_ingredients (
        *,
        ingredient:ingredients (*)
    ),
    recipe_tags (
        tag:tags (*)
    )
` as const

const RECIPE_LIST_QUERY = `
    id,
    name,
    image_url,
    protein_total,
    carbs_total,
    fats_total,
    fibre_total,
    calories,
    description,
    created_at,
    last_made_at,
    household_id,
    recipe_tags (
        tag:tags (*)
    )
` as const

export function useRecipes() {
    return useQuery({
        queryKey: recipeKeys.list(),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('recipes')
                .select(RECIPE_LIST_QUERY)
                .order('created_at', { ascending: false })

            if (error) throw error
            return data as RecipeSummary[]
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
    })
}

export function useRecipe(id: string) {
    return useQuery({
        queryKey: recipeKeys.detail(id),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('recipes')
                .select(RECIPE_WITH_DETAILS_QUERY)
                .eq('id', id)
                .single()

            if (error) throw error
            return data as RecipeWithDetails
        },
        enabled: !!id,
        staleTime: 5 * 60 * 1000, // 5 minutes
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

            const { data: recipe, error: recipeError } = await supabase
                .from('recipes')
                .insert({
                    ...input.recipe,
                    household_id: profile.household_id,
                })
                .select()
                .single()

            if (recipeError) throw recipeError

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

            const { data: recipe, error: recipeError } = await supabase
                .from('recipes')
                .update(input.recipe)
                .eq('id', input.id)
                .select()
                .single()

            if (recipeError) throw recipeError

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

export function useToggleFavorite() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({
            recipeId,
            tagId,
            isFavorite,
        }: {
            recipeId: string
            tagId: string
            isFavorite: boolean
        }) => {
            const supabase = createClient()

            if (isFavorite) {
                // Remove tag
                const { error } = await supabase
                    .from('recipe_tags')
                    .delete()
                    .eq('recipe_id', recipeId)
                    .eq('tag_id', tagId)
                if (error) throw error
            } else {
                // Add tag
                const { error } = await supabase
                    .from('recipe_tags')
                    .insert({
                        recipe_id: recipeId,
                        tag_id: tagId,
                    })
                if (error) throw error
            }
        },
        onSuccess: () => {
            // Invalidate list to refresh filtered lists and card state
            queryClient.invalidateQueries({ queryKey: recipeKeys.list() })
        },
    })
}
