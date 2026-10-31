import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type Dish, type DishInsert, type DishUpdate } from '../types'

export const dishKeys = {
    all: ['dishes'] as const,
    list: () => [...dishKeys.all, 'list'] as const,
    detail: (id: string) => [...dishKeys.all, 'detail', id] as const,
}

export function useDishes() {
    return useQuery({
        queryKey: dishKeys.list(),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('dishes')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            return data as Dish[]
        },
        staleTime: 5 * 60 * 1000,
    })
}

export function useDish(id: string) {
    return useQuery({
        queryKey: dishKeys.detail(id),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('dishes')
                .select('*')
                .eq('id', id)
                .single()

            if (error) throw error
            return data as Dish
        },
        enabled: !!id,
        staleTime: 5 * 60 * 1000,
    })
}

export function useCreateDish() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (dish: Omit<DishInsert, 'id' | 'created_at' | 'household_id'>) => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const { data: profile } = await supabase
                .from('users')
                .select('household_id')
                .eq('id', user.id)
                .single()

            if (!profile?.household_id) throw new Error('No household')

            const { data, error } = await supabase
                .from('dishes')
                .insert({ ...dish, household_id: profile.household_id })
                .select()
                .single()

            if (error) throw error
            return data as Dish
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: dishKeys.list() })
        },
    })
}

export function useUpdateDish() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, dish }: { id: string; dish: DishUpdate }) => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('dishes')
                .update(dish)
                .eq('id', id)
                .select()
                .single()

            if (error) throw error
            return data as Dish
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: dishKeys.list() })
            queryClient.invalidateQueries({ queryKey: dishKeys.detail(variables.id) })
        },
    })
}

export function useDeleteDish() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const supabase = createClient()
            const { error } = await supabase.from('dishes').delete().eq('id', id)
            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: dishKeys.list() })
        },
    })
}
