'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, TextInput, IconButton } from '@/components/ui1'
import { IconVisibility, IconVisibilityOff } from '@/components/ui1/icons'
import Link from 'next/link'

export default function ResetPasswordPage() {
    const router = useRouter()
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [validSession, setValidSession] = useState<boolean | null>(null)

    useEffect(() => {
        console.log('=== RESET PASSWORD PAGE LOADED ===')
        console.log('Current URL:', window.location.href)
        console.log('Search params:', window.location.search)

        const checkSession = async () => {
            const supabase = createClient()
            const { data: { session } } = await supabase.auth.getSession()
            console.log('Session check:', session ? 'Valid session' : 'No session')
            console.log('Session details:', session)
            setValidSession(!!session)
        }

        checkSession()
    }, [])

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (password.length < 8) {
            setError('Password must be at least 8 characters')
            return
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setLoading(true)

        try {
            const supabase = createClient()
            const { error: updateError } = await supabase.auth.updateUser({
                password: password,
            })

            if (updateError) throw updateError

            router.push('/login?message=Password updated successfully')
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'An unexpected error occurred'
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    if (validSession === null) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-subtle-dark">Loading...</p>
            </div>
        )
    }

    if (!validSession) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full max-w-md space-y-8 px-4 text-center">
                    <h1 className="text-3xl font-bold">Invalid Reset Link</h1>
                    <p className="text-sm text-subtle-dark">
                        This link is invalid or has expired.
                    </p>
                    <div className="mt-4 space-y-4">
                        <Link href="/forgot-password" className="block w-full">
                            <Button fullWidth={true} label="Request New Link" />
                        </Link>
                        <div className="text-center text-sm">
                            <Link href="/login" className="text-subtle-dark hover:text-action">
                                ← Back to login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Set New Password</h1>
                    <p className="mt-2 text-sm text-subtle-dark">
                        Enter your new password below
                    </p>
                </div>

                <form onSubmit={handleResetPassword} className="space-y-6">
                    {error && (
                        <div className="rounded-md bg-error-container p-3 text-sm text-error">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <TextInput
                            label="New Password"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(val) => setPassword(val)}
                            required
                            disabled={loading}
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

                        <TextInput
                            label="Confirm New Password"
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(val) => setConfirmPassword(val)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <Button
                        type="submit"
                        fullWidth={true}
                        disabled={loading}
                        variant={loading ? 'disabled' : 'primary'}
                        label={loading ? 'Updating...' : 'Reset Password'}
                    />
                </form>

                <div className="text-center text-sm">
                    <Link href="/login" className="text-subtle-dark hover:text-action">
                        ← Back to login
                    </Link>
                </div>
            </div>
        </div>
    )
}
