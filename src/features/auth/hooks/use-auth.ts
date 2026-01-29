'use client'

import type { SupabaseClient, User } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

import { createClient } from '@/lib/supabase/client'

interface UserProfile {
    id: string
    household_id: string | null
}

export function useAuth() {
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const supabase = createClient()

        async function fetchOrCreateProfile(client: SupabaseClient, userId: string) {
            const { data, error } = await client
                .from('users')
                .select('id, household_id')
                .eq('id', userId)
                .single()

            if (error && error.code === 'PGRST116') {
                const { data: newProfile } = await client
                    .from('users')
                    .insert({ id: userId })
                    .select('id, household_id')
                    .single()

                setProfile(newProfile)
            } else {
                setProfile(data)
            }
        }

        supabase.auth.getUser().then(async ({ data: { user } }) => {
            setUser(user)
            if (user) {
                await fetchOrCreateProfile(supabase, user.id)
            }
            setLoading(false)
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (_event, session) => {
                setUser(session?.user ?? null)
                if (session?.user) {
                    await fetchOrCreateProfile(supabase, session.user.id)
                } else {
                    setProfile(null)
                }
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    return {
        user,
        profile,
        loading,
        hasHousehold: !!profile?.household_id,
    }
}
