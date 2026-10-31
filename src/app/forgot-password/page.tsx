'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button, TextInput } from '@/components/ui1'
import { IconChevronLeft, IconCheckCircle } from '@/components/ui1/icons'
import Link from 'next/link'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const supabase = createClient()

            // Step 1: Check if email exists in our system
            const emailExists = await supabase.rpc('check_email_exists', {
                user_email: email,
            })

            if (!emailExists.data) {
                setError('This email is not registered. Please sign up first.')
                setLoading(false)
                return
            }

            // Step 2: Send password reset email
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
            })

            if (resetError) {
                throw resetError
            }

            setSuccess(true)
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to send reset email. Please try again.'
            setError(message)
        } finally {
            setLoading(false)
        }
    }

    // Success state
    if (success) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="w-full max-w-md space-y-8 px-4">
                    <div className="text-center">
                        <div className="mx-auto flex justify-center">
                            <IconCheckCircle className="h-12 w-12 text-green-500" />
                        </div>
                        <h1 className="mt-4 text-3xl font-bold">Check Your Email</h1>
                        <p className="mt-2 text-sm text-subtle-dark">
                            We&apos;ve sent a password reset link to:
                        </p>
                        <p className="mt-1 font-medium text-body">{email}</p>
                    </div>

                    <div className="rounded-lg bg-zinc-50 p-4 text-sm">
                        <p className="font-medium text-dark">What&apos;s next?</p>
                        <ol className="mt-2 list-inside list-decimal space-y-1 text-subtle-dark">
                            <li>Check your email inbox</li>
                            <li>Click the reset password link</li>
                            <li>Enter your new password</li>
                        </ol>
                    </div>

                    <div className="text-center">
                        <Link href="/login" className="flex items-center justify-center text-action hover:underline gap-2">
                            <IconChevronLeft className="h-4 w-4" />
                            Back to login
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    // Form state
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Reset Password</h1>
                    <p className="mt-2 text-sm text-subtle-dark">
                        Enter your email to receive a password reset link
                    </p>
                </div>

                {/* BACK TO LOGIN LINK - ABOVE FORM */}
                <div className="text-center text-sm mb-4">
                    <Link href="/login" className="text-subtle-dark hover:text-action">
                        ← Back to login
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
                            type="email"
                            value={email}
                            onChange={setEmail}
                            placeholder="you@example.com"
                            disabled={loading}
                            required
                        />
                    </div>

                    <Button
                        type="submit"
                        fullWidth={true}
                        disabled={loading}
                        variant={loading ? 'disabled' : 'primary'}
                        label={loading ? 'Sending...' : 'Send Reset Link'}
                    />
                </form>

                <div className="text-center text-sm space-y-2">
                    <div>
                        <span className="text-subtle-dark">Don&apos;t have an account? </span>
                        <Link href="/signup" className="text-action hover:underline">
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
