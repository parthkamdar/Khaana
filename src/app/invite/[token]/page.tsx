'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, TextInput, IconButton } from '@/components/ui1'
import { IconVisibility, IconVisibilityOff } from '@/components/ui1/icons'
import Link from 'next/link'

interface InviteData {
    id: string
    email: string
    household_id: string
    household_name: string
    expires_at: string
    used_at: string | null
}

export default function InviteAcceptPage() {
    const router = useRouter()
    const params = useParams()
    const token = params.token as string

    const [invite, setInvite] = useState<InviteData | null>(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')

    const [name, setName] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)

    // Fetch and validate invite on mount
    useEffect(() => {
        async function fetchInvite() {
            try {
                const supabase = createClient()

                // Query invite by token
                const { data, error: fetchError } = await supabase
                    .from('invites')
                    .select(`
            id,
            email,
            household_id,
            expires_at,
            used_at,
            households!inner(name)
          `)
                    .eq('token', token)
                    .is('used_at', null) // Only unused invites
                    .single()

                if (fetchError || !data) {
                    setError('Invalid or expired invite link')
                    setLoading(false)
                    return
                }

                // Check if expired
                const expiresAt = new Date(data.expires_at)
                if (expiresAt < new Date()) {
                    setError('This invite has expired')
                    setLoading(false)
                    return
                }

                // Transform data
                const householdObj = data.households as unknown as { name?: string } | null
                const inviteData: InviteData = {
                    id: data.id,
                    email: data.email,
                    household_id: data.household_id,
                    household_name: householdObj?.name ?? '',
                    expires_at: data.expires_at,
                    used_at: data.used_at,
                }

                setInvite(inviteData)
            } catch {
                setError('Failed to load invite')
            } finally {
                setLoading(false)
            }
        }

        fetchInvite()
    }, [token])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!invite) return

        // Validation
        if (!name.trim()) {
            setError('Name is required')
            return
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters')
            return
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setSubmitting(true)
        setError('')

        try {
            const supabase = createClient()

            // Step 1: Create auth user
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: invite.email,
                password: password,
                options: {
                    data: {
                        name: name,
                    },
                },
            })

            if (authError) {
                if (authError.message.includes('already registered')) {
                    setError('This email is already registered. Please sign in instead.')
                    return
                }
                throw authError
            }

            if (!authData.user) {
                throw new Error('Failed to create account')
            }

            const userId = authData.user.id

            // Step 2: Create/update users table entry
            const { error: userError } = await supabase
                .from('users')
                .upsert({
                    id: userId,
                    name: name,
                    household_id: invite.household_id,
                })

            if (userError) {
                throw new Error('Failed to join household: ' + userError.message)
            }

            // Step 3: Mark invite as used
            const { error: inviteError } = await supabase
                .from('invites')
                .update({ used_at: new Date().toISOString() })
                .eq('id', invite.id)

            if (inviteError) {
                console.error('Failed to mark invite as used:', inviteError)
                // Don't fail the signup for this
            }

            // Success! User is auto-logged in, redirect to home
            router.push('/')
            router.refresh()
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to accept invite. Please try again.'
            setError(message)
        } finally {
            setSubmitting(false)
        }
    }

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                    <p className="text-muted-foreground">Loading invite...</p>
                </div>
            </div>
        )
    }

    // Error state (invalid/expired invite)
    if (error && !invite) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full max-w-md space-y-8 px-4">
                    <div className="text-center">
                        <h1 className="text-3xl font-bold">Invalid Invite</h1>
                        <p className="mt-2 text-sm text-error">{error}</p>
                    </div>

                    <div className="text-center">
                        <Link href="/signup" className="text-action hover:underline">
                            Sign up for a new account
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // Valid invite - show signup form
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Join {invite?.household_name}</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Complete your account to join this household
                    </p>
                </div>

                {/* BACK TO LOGIN LINK - ABOVE FORM */}
                <div className="text-center text-sm mb-4">
                    <Link href="/login" className="text-muted-foreground hover:text-action">
                        ← Already have an account? Login
                    </Link>
                </div>

                {error && (
                    <div className="rounded-md bg-error-container p-3 text-sm text-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <TextInput
                            label="Email"
                            id="email"
                            type="email"
                            value={invite?.email || ''}
                            disabled={true}
                            onChange={() => { }} // Read-only
                        />
                        <p className="text-xs text-muted-foreground">
                            This email was invited to join the household
                        </p>
                    </div>

                    <div className="space-y-2">
                        <TextInput
                            label="Full Name"
                            id="name"
                            type="text"
                            value={name}
                            onChange={(val) => setName(val)}
                            placeholder="John Doe"
                            disabled={submitting}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <TextInput
                            label="Password"
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(val) => setPassword(val)}
                            placeholder="••••••••"
                            disabled={submitting}
                            required
                            suffix={
                                <IconButton
                                    type="button"
                                    icon={showPassword
                                        ? <IconVisibilityOff className="w-5 h-5 text-subtle-dark" />
                                        : <IconVisibility className="w-5 h-5 text-subtle-dark" />
                                    }
                                    ariaLabel={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword(!showPassword)}
                                />
                            }
                        />
                        <p className="text-xs text-muted-foreground">
                            At least 8 characters
                        </p>
                    </div>

                    <div className="space-y-2">
                        <TextInput
                            label="Confirm Password"
                            id="confirmPassword"
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(val) => setConfirmPassword(val)}
                            placeholder="••••••••"
                            disabled={submitting}
                            required
                            suffix={
                                <IconButton
                                    type="button"
                                    icon={showConfirmPassword
                                        ? <IconVisibilityOff className="w-5 h-5 text-subtle-dark" />
                                        : <IconVisibility className="w-5 h-5 text-subtle-dark" />
                                    }
                                    ariaLabel={showConfirmPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                />
                            }
                        />
                    </div>

                    <Button
                        type="submit"
                        fullWidth={true}
                        disabled={submitting}
                        label={submitting ? 'Creating Account...' : 'Join Household'}
                    />
                </form>

                <div className="text-center text-sm">
                    <Link href="/login" className="text-action hover:underline">
                        Already have an account? Sign in
                    </Link>
                </div>
            </div>
        </div>
    )
}
