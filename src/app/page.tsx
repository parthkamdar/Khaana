'use client'

import { useAuth } from '@/features/auth'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function HomePage() {
  const { user, profile, loading, hasHousehold } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !hasHousehold && user) {
      router.push('/setup')
    }
  }, [loading, hasHousehold, user, router])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!hasHousehold) {
    return null // Will redirect to setup
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Khaana</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Logout
          </button>
        </div>

        <p className="text-gray-600">
          Welcome! Your household is set up. Menu planning coming soon...
        </p>
      </div>
    </main>
  )
}
