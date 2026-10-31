'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, TextInput, IconButton } from '@/components/ui1'
import { IconVisibility, IconVisibilityOff } from '@/components/ui1/icons'
import Link from 'next/link'

export default function LoginForm() {
    const router = useRouter()
    const searchParams = useSearchParams()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')

    useEffect(() => {
        const message = searchParams.get('message')
        if (message) {
            setSuccessMessage(message)
            setTimeout(() => setSuccessMessage(''), 5000)
        }
    }, [searchParams])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const supabase = createClient()
            const { data, error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (authError) {
                setError(authError.message)
                return
            }

            router.push('/')
            router.refresh()
        } catch (err) {
            setError('An unexpected error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Welcome to Khaana</h1>
                    <p className="mt-2 text-sm text-subtle-dark">
                        Sign in to your account
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {successMessage && (
                        <div className="rounded-md bg-green-500/10 p-3 text-sm text-green-500">
                            {successMessage}
                        </div>
                    )}

                    {error && (
                        <div className="rounded-md bg-error-container p-3 text-sm text-error">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <TextInput
                            label="Email"
                            type="email"
                            value={email}
                            onChange={(val) => setEmail(val)}
                            required
                            disabled={loading}
                        />

                        <TextInput
                            label="Password"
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
                    </div>

                    <Button
                        type="submit"
                        fullWidth={true}
                        disabled={loading}
                        variant={loading ? 'disabled' : 'primary'}
                        label={loading ? 'Signing in...' : 'Sign In'}
                    />
                </form>

                <div className="text-center text-sm text-subtle-dark space-y-2">
                    <p>
                        <Link href="/forgot-password" className="text-action hover:underline">
                            Forgot password?
                        </Link>
                    </p>
                    <p>
                        Don&apos;t have an account?{' '}
                        <Link href="/signup" className="text-action hover:underline">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
