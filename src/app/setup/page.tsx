'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SetupPage() {
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    const handleCreateHousehold = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            setError('Not authenticated')
            setLoading(false)
            return
        }

        // Create household
        const { data: household, error: householdError } = await supabase
            .from('households')
            .insert({ name })
            .select()
            .single()

        if (householdError) {
            setError(householdError.message)
            setLoading(false)
            return
        }

        // Link user to household
        const { error: userError } = await supabase
            .from('users')
            .update({ household_id: household.id })
            .eq('id', user.id)

        if (userError) {
            setError(userError.message)
            setLoading(false)
            return
        }

        router.push('/')
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
                <div>
                    <h1 className="text-2xl font-bold text-center">Welcome to Khaana</h1>
                    <p className="mt-2 text-center text-gray-600">
                        Create your household to get started
                    </p>
                </div>

                <form onSubmit={handleCreateHousehold} className="mt-8 space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium">
                            Household name
                        </label>
                        <input
                            id="name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-zinc-500"
                            placeholder="The Smiths"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-zinc-500 disabled:opacity-50"
                    >
                        {loading ? 'Creating...' : 'Create household'}
                    </button>

                    {error && (
                        <p className="text-sm text-center text-red-600">{error}</p>
                    )}
                </form>
            </div>
        </div>
    )
}
