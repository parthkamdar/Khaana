import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type List, type ListInsert, type ListUpdate, type ListWithItemCount } from '../types'

export const listKeys = {
    all: ['lists'] as const,
    list: () => [...listKeys.all, 'list'] as const,
    detail: (id: string) => [...listKeys.all, 'detail', id] as const,
}

export function useLists() {
    return useQuery({
        queryKey: listKeys.list(),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('lists')
                .select('*, items(id)')
                .order('created_at', { ascending: false })

            if (error) throw error
            return data as ListWithItemCount[]
        },
    })
}

export function useList(id: string) {
    return useQuery({
        queryKey: listKeys.detail(id),
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('lists')
                .select('*, items (*)')
                .eq('id', id)
                .single()

            if (error) throw error
            return data
        },
        enabled: !!id,
        staleTime: 2 * 60 * 1000, // 2 minutes
    })
}

export function useDeleteOldCheckedItems(listId: string) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async () => {
            const supabase = createClient()
            const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

            const { error } = await supabase
                .from('items')
                .delete()
                .eq('list_id', listId)
                .eq('is_checked', true)
                .lt('checked_at', cutoff)

            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: listKeys.detail(listId) })
        },
    })
}

export function useCreateList() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (input: { title: string; description?: string }) => {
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
                .from('lists')
                .insert({
                    household_id: profile.household_id,
                    title: input.title,
                    description: input.description || null,
                })
                .select()
                .single()

            if (error) throw error
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: listKeys.list() })
        },
    })
}

export function useUpdateList() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, ...updates }: { id: string } & ListUpdate) => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('lists')
                .update(updates)
                .eq('id', id)
                .select()
                .single()

            if (error) throw error
            return data
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: listKeys.list() })
            queryClient.invalidateQueries({ queryKey: listKeys.detail(variables.id) })
        },
    })
}

export function useDeleteList() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const supabase = createClient()
            const { error } = await supabase.from('lists').delete().eq('id', id)
            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: listKeys.list() })
        },
    })
}
