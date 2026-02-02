import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type Ingredient, type IngredientInsert, type IngredientUpdate } from '../types'

export const ingredientKeys = {
    all: ['ingredients'] as const,
    list: () => [...ingredientKeys.all, 'list'] as const,
}

export function useIngredients() {
    return useQuery({
        queryKey: ingredientKeys.list(),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('ingredients')
                .select('*')
                .order('name', { ascending: true })

            if (error) throw error
            return data as Ingredient[]
        },
        staleTime: 24 * 60 * 60 * 1000, // 24 hours
    })
}

export function useCreateIngredient() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (input: Omit<IngredientInsert, 'id' | 'created_at' | 'household_id'>) => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            // Get user's household
            const { data: profile } = await supabase
                .from('users')
                .select('household_id')
                .eq('id', user.id)
                .single()

            if (!profile?.household_id) throw new Error('No household')

            const { data, error } = await supabase
                .from('ingredients')
                .insert({
                    ...input,
                    household_id: profile.household_id,
                    is_preseeded: false,
                })
                .select()
                .single()

            if (error) throw error
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ingredientKeys.list() })
        },
    })
}

export function useUpdateIngredient() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...input }: IngredientUpdate & { id: string }) => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('ingredients')
                .update(input)
                .eq('id', id)
                .select()
                .single()

            if (error) throw error
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ingredientKeys.list() })
        },
    })
}

export function useDeleteIngredient() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const supabase = createClient()
            const { error } = await supabase
                .from('ingredients')
                .delete()
                .eq('id', id)

            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ingredientKeys.list() })
        },
    })
}
