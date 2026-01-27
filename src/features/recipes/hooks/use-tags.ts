import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type Tag } from '../types'

export const tagKeys = {
    all: ['tags'] as const,
}

export function useTags() {
    return useQuery({
        queryKey: tagKeys.all,
        queryFn: async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('tags')
                .select('*')
                .order('sort_order', { ascending: true })

            if (error) throw error
            return data as Tag[]
        },
    })
}
