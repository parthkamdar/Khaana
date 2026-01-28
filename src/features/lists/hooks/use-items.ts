import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { listKeys } from './use-lists'

export function useAddItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ listId, text }: { listId: string; text: string }) => {
            const supabase = createClient()

            // Get max position
            const { data: items } = await supabase
                .from('items')
                .select('position')
                .eq('list_id', listId)
                .order('position', { ascending: false })
                .limit(1)

            const nextPosition = items && items.length > 0 ? items[0].position + 1 : 1

            const { data, error } = await supabase
                .from('items')
                .insert({
                    list_id: listId,
                    text,
                    is_checked: false,
                    position: nextPosition,
                })
                .select()
                .single()

            if (error) throw error
            return data
        },
        onMutate: async ({ listId, text }) => {
            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: listKeys.detail(listId) })

            // Snapshot previous value
            const previousList = queryClient.getQueryData(listKeys.detail(listId))

            // Optimistically add item
            queryClient.setQueryData(listKeys.detail(listId), (old: any) => {
                if (!old) return old
                const maxPosition = old.items?.reduce(
                    (max: number, item: any) => Math.max(max, item.position),
                    0
                ) ?? 0
                return {
                    ...old,
                    items: [
                        ...(old.items ?? []),
                        {
                            id: `temp-${Date.now()}`,
                            list_id: listId,
                            text,
                            is_checked: false,
                            position: maxPosition + 1,
                            checked_at: null,
                        },
                    ],
                }
            })

            return { previousList }
        },
        onError: (err, { listId }, context) => {
            // Rollback on error
            if (context?.previousList) {
                queryClient.setQueryData(listKeys.detail(listId), context.previousList)
            }
        },
        onSettled: (data) => {
            if (data) {
                queryClient.invalidateQueries({ queryKey: listKeys.detail(data.list_id) })
            }
        },
    })
}

export function useUpdateItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({
            id,
            listId,
            text,
        }: {
            id: string
            listId: string
            text: string
        }) => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('items')
                .update({ text })
                .eq('id', id)
                .select()
                .single()

            if (error) throw error
            return { ...data, listId }
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: listKeys.detail(data.listId) })
        },
    })
}

export function useToggleItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({
            id,
            listId,
            isChecked,
        }: {
            id: string
            listId: string
            isChecked: boolean
        }) => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('items')
                .update({
                    is_checked: isChecked,
                    checked_at: isChecked ? new Date().toISOString() : null,
                })
                .eq('id', id)
                .select()
                .single()

            if (error) throw error
            return { ...data, listId }
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: listKeys.detail(data.listId) })
        },
    })
}

export function useDeleteItem() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, listId }: { id: string; listId: string }) => {
            const supabase = createClient()
            const { error } = await supabase.from('items').delete().eq('id', id)
            if (error) throw error
            return { listId }
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: listKeys.detail(data.listId) })
        },
    })
}
