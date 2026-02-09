'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { ArrowLeft, CheckCircle } from 'lucide-react'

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
            // @ts-ignore - RPC types might not be fully updated in IDE yet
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
        } catch (err: any) {
            setError(err.message || 'Failed to send reset email. Please try again.')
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
                        <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                        <h1 className="mt-4 text-3xl font-bold">Check Your Email</h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            We've sent a password reset link to:
                        </p>
                        <p className="mt-1 font-medium">{email}</p>
                    </div>

                    <div className="rounded-lg bg-muted p-4 text-sm">
                        <p className="font-medium">What's next?</p>
                        <ol className="mt-2 list-inside list-decimal space-y-1 text-muted-foreground">
                            <li>Check your email inbox</li>
                            <li>Click the reset password link</li>
                            <li>Enter your new password</li>
                        </ol>
                    </div>

                    <div className="text-center">
                        <Link href="/login" className="text-primary hover:underline">
                            <ArrowLeft className="mr-2 inline h-4 w-4" />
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
                    <p className="mt-2 text-sm text-muted-foreground">
                        Enter your email to receive a password reset link
                    </p>
                </div>

                {/* BACK TO LOGIN LINK - ABOVE FORM */}
                <div className="text-center text-sm mb-4">
                    <Link href="/login" className="text-muted-foreground hover:text-primary">
                        ← Back to login
                    </Link>
                </div>

                {error && (
                    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            disabled={loading}
                            required
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={loading}
                    >
                        {loading ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                </form>

                <div className="text-center text-sm space-y-2">
                    <div>
                        <span className="text-muted-foreground">Don't have an account? </span>
                        <Link href="/signup" className="text-primary hover:underline">
                            Sign up
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
