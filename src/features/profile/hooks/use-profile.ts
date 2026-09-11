import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { type HouseholdProfile, type TelegramBinding } from '../types'

export const profileKeys = {
    household: ['profile', 'household'] as const,
    telegram: ['profile', 'telegram-binding'] as const,
}

export function useHouseholdProfile() {
    return useQuery({
        queryKey: profileKeys.household,
        queryFn: async (): Promise<HouseholdProfile> => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const { data: profile } = await supabase
                .from('users')
                .select('household_id, households(name)')
                .eq('id', user.id)
                .single()

            return {
                householdName: profile?.households?.name ?? 'Household',
                userEmail: user.email ?? null,
            }
        },
    })
}

export function useTelegramBinding() {
    return useQuery({
        queryKey: profileKeys.telegram,
        queryFn: async (): Promise<TelegramBinding | null> => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const { data: profile } = await supabase
                .from('users')
                .select('household_id')
                .eq('id', user.id)
                .single()

            if (!profile?.household_id) return null

            const { data, error } = await supabase
                .from('telegram_bindings')
                .select('*')
                .eq('household_id', profile.household_id)
                .maybeSingle()

            if (error) throw error
            return data
        },
        // Polls while not yet connected — wireframe 1f: "this screen updates itself".
        refetchInterval: (query) => (query.state.data ? false : 3000),
    })
}

export function useDisconnectTelegram() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (bindingId: string) => {
            const supabase = createClient()
            const { error } = await supabase.from('telegram_bindings').delete().eq('id', bindingId)
            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: profileKeys.telegram })
        },
    })
}
