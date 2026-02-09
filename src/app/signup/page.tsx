'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useSignup } from '@/features/auth/hooks/use-auth'

const STORAGE_KEY = 'khaana-signup-data'

export default function SignupPage() {
    const router = useRouter()
    const [step, setStep] = useState(1)

    // Step 1 state
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    // Step 2 state
    const [householdName, setHouseholdName] = useState('')

    // Step 3 state
    const [invites, setInvites] = useState<string[]>([''])

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    // Load from localStorage on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedStep1 = localStorage.getItem('signup_step1')
            if (savedStep1) {
                const data = JSON.parse(savedStep1)
                setName(data.name || '')
                setEmail(data.email || '')
                setPassword(data.password || '')
                setConfirmPassword(data.confirmPassword || '')
            }

            const savedStep2 = localStorage.getItem('signup_step2')
            if (savedStep2) {
                const data = JSON.parse(savedStep2)
                setHouseholdName(data.householdName || '')
            }
        }
    }, [])

    const validateStep1 = () => {
        if (!name.trim()) {
            setError('Name is required')
            return false
        }
        if (!email.trim() || !email.includes('@')) {
            setError('Valid email is required')
            return false
        }
        if (password.length < 8) {
            setError('Password must be at least 8 characters')
            return false
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return false
        }
        return true
    }

    const handleNextStep1 = async () => {
        setError('')

        if (!validateStep1()) {
            return
        }

        setLoading(true)

        try {
            // CHECK IF EMAIL EXISTS - MOVED TO STEP 1
            const supabase = createClient()
            // @ts-ignore - RPC types might not be fully updated
            const { data: emailExists, error: rpcError } = await supabase.rpc(
                'check_email_exists',
                { user_email: email }
            )

            if (rpcError) {
                console.error('RPC error:', rpcError)
                setError('Error checking email. Please try again.')
                return
            }

            if (emailExists) {
                setError('This email is already registered. Please login instead.')
                return
            }

            // Email is available - proceed to Step 2
            localStorage.setItem('signup_step1', JSON.stringify({ name, email, password, confirmPassword }))
            setStep(2)
        } catch (err) {
            console.error('Email check error:', err)
            setError('An unexpected error occurred')
        } finally {
            setLoading(false)
        }
    }

    const handleNextStep2 = () => {
        setError('')

        if (!householdName.trim()) {
            setError('Household name is required')
            return
        }

        localStorage.setItem('signup_step2', JSON.stringify({ householdName }))
        setStep(3)
    }

    const handleBack = () => {
        setStep(step - 1)
        setError('')
    }

    // Additional helpers for invites
    const addInviteField = () => {
        setInvites(prev => [...prev, ''])
    }

    const removeInviteField = (index: number) => {
        setInvites(prev => prev.filter((_, i) => i !== index))
    }

    const updateInvite = (index: number, value: string) => {
        setInvites(prev => prev.map((item, i) => (i === index ? value : item)))
    }

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const supabase = createClient()

            // NO EMAIL CHECK HERE - Already done in Step 1

            // Create auth user
            const { data: authData, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name,
                    },
                },
            })

            if (signUpError) throw signUpError
            if (!authData.user) throw new Error('No user returned from signup')

            // Create household
            const { data: household, error: householdError } = await supabase
                .from('households')
                .insert({ name: householdName })
                .select()
                .single()

            if (householdError) throw householdError

            // Update users table
            const { error: userError } = await supabase
                .from('users')
                .upsert({
                    id: authData.user!.id,
                    name,
                    household_id: household.id,
                })

            if (userError) throw userError

            // Insert invites
            const validInvites = invites.filter(
                (invite) => invite.trim() && invite.includes('@')
            )

            if (validInvites.length > 0) {
                const inviteRecords = validInvites.map((inviteEmail) => ({
                    household_id: household.id,
                    email: inviteEmail.trim(),
                    invited_by: authData.user!.id,
                    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                }))

                const { error: invitesError } = await supabase
                    .from('invites')
                    .insert(inviteRecords)

                if (invitesError) {
                    console.error('Error creating invites:', invitesError)
                    // Don't fail signup if invites fail
                }
            }

            // Clear localStorage
            localStorage.removeItem('signup_step1')
            localStorage.removeItem('signup_step2')
            localStorage.removeItem('signup_step3')

            // Redirect to home
            router.push('/')
            router.refresh()
        } catch (err: any) {
            console.error('Signup error:', err)
            setError(err.message || 'An unexpected error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Create Your Account</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Join Khaana to start meal planning
                    </p>
                </div>

                {/* Back to Login */}
                <div className="text-center text-sm">
                    <Link href="/login" className="text-muted-foreground hover:text-primary">
                        ← Back to login
                    </Link>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-2">
                    <div className={`h-2 flex-1 rounded ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
                    <div className={`h-2 flex-1 rounded ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
                    <div className={`h-2 flex-1 rounded ${step >= 3 ? 'bg-primary' : 'bg-muted'}`} />
                </div>

                {/* Error Message */}
                {error && (
                    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {/* Step 1: Personal Info */}
                {step === 1 && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={loading}
                                    minLength={8}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                    disabled={loading}
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                disabled={loading}
                                minLength={8}
                            />
                        </div>

                        <Button
                            onClick={handleNextStep1}
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? 'Checking...' : 'Next'}
                        </Button>
                    </div>
                )}

                {/* Step 2: Household Info */}
                {step === 2 && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="householdName">Household Name</Label>
                            <Input
                                id="householdName"
                                type="text"
                                value={householdName}
                                onChange={e => setHouseholdName(e.target.value)}
                                placeholder="Smith Family"
                                disabled={loading}
                            />
                            <p className="text-xs text-muted-foreground">
                                This will be visible to all household members
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleBack}
                                variant="outline"
                                className="flex-1"
                                disabled={loading}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back
                            </Button>
                            <Button
                                onClick={handleNextStep2}
                                className="flex-1"
                                disabled={loading}
                            >
                                Next <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}

                {/* Step 3: Invite Members */}
                {step === 3 && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <Label>Invite Household Members (Optional)</Label>
                            <p className="text-xs text-muted-foreground">
                                They'll receive an email to join your household
                            </p>
                        </div>

                        {invites.map((inviteEmail, index) => (
                            <div key={index} className="flex gap-2">
                                <Input
                                    type="email"
                                    value={inviteEmail}
                                    onChange={e => updateInvite(index, e.target.value)}
                                    placeholder="member@example.com"
                                    disabled={loading}
                                />
                                {invites.length > 1 && (
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeInviteField(index)}
                                        disabled={loading}
                                    >
                                        ×
                                    </Button>
                                )}
                            </div>
                        ))}

                        <Button
                            variant="outline"
                            onClick={addInviteField}
                            className="w-full"
                            disabled={loading}
                        >
                            + Add Another
                        </Button>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleBack}
                                variant="outline"
                                className="flex-1"
                                disabled={loading}
                            >
                                <ArrowLeft className="mr-2 h-4 w-4" /> Back
                            </Button>
                            <Button
                                onClick={handleSignup}
                                className="flex-1"
                                disabled={loading}
                            >
                                {loading ? 'Creating Account...' : 'Create Account'}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
