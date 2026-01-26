'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'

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

        // Get initial session
        supabase.auth.getUser().then(async ({ data: { user } }) => {
            setUser(user)
            if (user) {
                await fetchOrCreateProfile(user.id)
            }
            setLoading(false)
        })

        // Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                setUser(session?.user ?? null)
                if (session?.user) {
                    await fetchOrCreateProfile(session.user.id)
                } else {
                    setProfile(null)
                }
            }
        )

        return () => subscription.unsubscribe()
    }, [])

    async function fetchOrCreateProfile(userId: string) {
        const supabase = createClient()

        // Try to fetch existing profile
        const { data, error } = await supabase
            .from('users')
            .select('id, household_id')
            .eq('id', userId)
            .single()

        if (error && error.code === 'PGRST116') {
            // No profile exists, create one
            const { data: newProfile } = await supabase
                .from('users')
                .insert({ id: userId })
                .select('id, household_id')
                .single()

            setProfile(newProfile)
        } else {
            setProfile(data)
        }
    }

    return {
        user,
        profile,
        loading,
        hasHousehold: !!profile?.household_id,
    }
}
