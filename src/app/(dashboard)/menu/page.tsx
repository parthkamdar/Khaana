'use client'

import { useAuth } from '@/features/auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function MenuPage() {
    const { loading, hasHousehold } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!loading && !hasHousehold) {
            router.push('/setup')
        }
    }, [loading, hasHousehold, router])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <p className="text-zinc-500">Loading...</p>
            </div>
        )
    }

    return (
        <main className="p-4">
            <h1 className="text-xl font-semibold mb-4">Menu</h1>
            <p className="text-zinc-500">Weekly menu planning coming soon...</p>
        </main>
    )
}
