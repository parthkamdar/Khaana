'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button, TextInput, IconButton } from '@/components/ui1'
import { IconVisibility, IconVisibilityOff, IconChevronLeft, IconChevronRight } from '@/components/ui1/icons'
import Link from 'next/link'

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
        } catch (err: unknown) {
            console.error('Signup error:', err)
            const message = err instanceof Error ? err.message : 'An unexpected error occurred'
            setError(message)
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
                    <p className="mt-2 text-sm text-subtle-dark">
                        Join Khaana to start meal planning
                    </p>
                </div>

                {/* Back to Login */}
                <div className="text-center text-sm">
                    <Link href="/login" className="text-subtle-dark hover:text-action">
                        ← Back to login
                    </Link>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-2">
                    <div className={`h-2 flex-1 rounded ${step >= 1 ? 'bg-subtle-dark' : 'bg-border'}`} />
                    <div className={`h-2 flex-1 rounded ${step >= 2 ? 'bg-subtle-dark' : 'bg-border'}`} />
                    <div className={`h-2 flex-1 rounded ${step >= 3 ? 'bg-subtle-dark' : 'bg-border'}`} />
                </div>

                {/* Error Message */}
                {error && (
                    <div className="rounded-md bg-error-container p-3 text-sm text-error">
                        {error}
                    </div>
                )}

                {/* Step 1: Personal Info */}
                {step === 1 && (
                    <div className="space-y-4">
                        <TextInput
                            label="Name"
                            placeholder="John Doe"
                            value={name}
                            onChange={(val) => setName(val)}
                            required
                            disabled={loading}
                        />

                        <TextInput
                            label="Email"
                            type="email"
                            placeholder="you@example.com"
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

                        <TextInput
                            label="Confirm Password"
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(val) => setConfirmPassword(val)}
                            required
                            disabled={loading}
                        />

                        <Button
                            onClick={handleNextStep1}
                            fullWidth={true}
                            disabled={loading}
                            variant={loading ? 'disabled' : 'primary'}
                            label={loading ? 'Checking...' : 'Next'}
                        />
                    </div>
                )}

                {/* Step 2: Household Info */}
                {step === 2 && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <TextInput
                                label="Household Name"
                                value={householdName}
                                onChange={(val) => setHouseholdName(val)}
                                placeholder="Smith Family"
                                disabled={loading}
                            />
                            <p className="text-xs text-subtle-dark">
                                This will be visible to all household members
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={handleBack}
                                variant="outline"
                                fullWidth={true}
                                disabled={loading}
                                icon={<IconChevronLeft className="w-4 h-4" />}
                                label="Back"
                            />
                            <Button
                                onClick={handleNextStep2}
                                fullWidth={true}
                                disabled={loading}
                                label="Next"
                                icon={<IconChevronRight className="w-4 h-4" />}
                            />
                        </div>
                    </div>
                )}

                {/* Step 3: Invite Members */}
                {step === 3 && (
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <p className="text-body font-medium">Invite Household Members (Optional)</p>
                            <p className="text-xs text-subtle-dark">
                                They&apos;ll receive an email to join your household
                            </p>
                        </div>

                        {invites.map((inviteEmail, index) => (
                            <div key={index} className="flex gap-2 items-end">
                                <div className="flex-1">
                                    <TextInput
                                        label={`Email ${index + 1}`}
                                        type="email"
                                        value={inviteEmail}
                                        onChange={(val) => updateInvite(index, val)}
                                        placeholder="member@example.com"
                                        disabled={loading}
                                    />
                                </div>
                                {invites.length > 1 && (
                                    <Button
                                        variant="outline"
                                        size="small"
                                        onClick={() => removeInviteField(index)}
                                        disabled={loading}
                                        label="×"
                                        fixedWidth={false}
                                        className="mb-[2px] h-[58px] w-[58px] p-0 flex items-center justify-center text-xl"
                                    />
                                )}
                            </div>
                        ))}

                        <Button
                            variant="outline"
                            onClick={addInviteField}
                            fullWidth={true}
                            disabled={loading}
                            label="+ Add Another"
                        />

                        <div className="flex gap-2">
                            <Button
                                onClick={handleBack}
                                variant="outline"
                                fullWidth={true}
                                disabled={loading}
                                icon={<IconChevronLeft className="w-4 h-4" />}
                                label="Back"
                            />
                            <Button
                                onClick={handleSignup}
                                fullWidth={true}
                                disabled={loading}
                                variant={loading ? 'disabled' : 'primary'}
                                label={loading ? 'Creating Account...' : 'Create Account'}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
