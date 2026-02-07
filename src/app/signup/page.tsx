'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { useSignup } from '@/features/auth/hooks/use-auth'

interface SignupData {
    // Step 1: Account
    name: string
    email: string
    password: string
    confirmPassword: string

    // Step 2: Household
    householdName: string

    // Step 3: Invites
    invites: string[] // Array of email addresses
}

const STORAGE_KEY = 'khaana-signup-data'

export default function SignupPage() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    // Initialize from localStorage or defaults
    const [formData, setFormData] = useState<SignupData>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem(STORAGE_KEY)
            if (saved) {
                return JSON.parse(saved)
            }
        }
        return {
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
            householdName: '',
            invites: [''],
        }
    })

    // Save to localStorage on every change
    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formData))
    }, [formData])

    const updateField = (field: keyof SignupData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        setError('')
    }

    const addInviteField = () => {
        setFormData(prev => ({
            ...prev,
            invites: [...prev.invites, ''],
        }))
    }

    const removeInviteField = (index: number) => {
        setFormData(prev => ({
            ...prev,
            invites: prev.invites.filter((_, i) => i !== index),
        }))
    }

    const updateInvite = (index: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            invites: prev.invites.map((email, i) => (i === index ? value : email)),
        }))
    }

    // Validation for each step
    const validateStep1 = () => {
        if (!formData.name.trim()) {
            setError('Name is required')
            return false
        }
        if (!formData.email.trim() || !formData.email.includes('@')) {
            setError('Valid email is required')
            return false
        }
        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters')
            return false
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match')
            return false
        }
        return true
    }

    const validateStep2 = () => {
        if (!formData.householdName.trim()) {
            setError('Household name is required')
            return false
        }
        return true
    }

    const validateStep3 = () => {
        // Invites are optional, but if provided must be valid emails
        const validEmails = formData.invites.filter(e => e.trim())
        for (const email of validEmails) {
            if (!email.includes('@')) {
                setError(`Invalid email: ${email}`)
                return false
            }
        }
        return true
    }

    const handleNext = () => {
        setError('')

        if (step === 1 && validateStep1()) {
            setStep(2)
        } else if (step === 2 && validateStep2()) {
            setStep(3)
        }
    }

    const handleBack = () => {
        setStep(step - 1)
        setError('')
    }

    const signupMutation = useSignup()

    const handleSubmit = async () => {
        if (!validateStep3()) return

        setLoading(true)
        setError('')

        try {
            await signupMutation.mutateAsync({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                householdName: formData.householdName,
                invites: formData.invites,
            })

            // Clear localStorage on success
            localStorage.removeItem(STORAGE_KEY)

            // User is now logged in, redirect to home
            router.push('/')
            router.refresh()
        } catch (err: any) {
            setError(err.message || 'Signup failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                {/* Header */}
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Create Account</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Step {step} of 3
                    </p>
                </div>

                {/* Progress Bar */}
                <div className="flex gap-2">
                    {[1, 2, 3].map(s => (
                        <div
                            key={s}
                            className={`h-2 flex-1 rounded-full ${s <= step ? 'bg-primary' : 'bg-muted'
                                }`}
                        />
                    ))}
                </div>

                {/* Error Message */}
                {error && (
                    <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {/* Step 1: Account Info */}
                {step === 1 && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={e => updateField('name', e.target.value)}
                                placeholder="John Doe"
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={e => updateField('email', e.target.value)}
                                placeholder="you@example.com"
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={formData.password}
                                onChange={e => updateField('password', e.target.value)}
                                placeholder="••••••••"
                                disabled={loading}
                            />
                            <p className="text-xs text-muted-foreground">
                                At least 8 characters
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={e => updateField('confirmPassword', e.target.value)}
                                placeholder="••••••••"
                                disabled={loading}
                            />
                        </div>

                        <Button
                            onClick={handleNext}
                            className="w-full"
                            disabled={loading}
                        >
                            Next <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                )}

                {/* Step 2: Household Info */}
                {step === 2 && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="householdName">Household Name</Label>
                            <Input
                                id="householdName"
                                type="text"
                                value={formData.householdName}
                                onChange={e => updateField('householdName', e.target.value)}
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
                                onClick={handleNext}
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
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Invite Household Members (Optional)</Label>
                            <p className="text-xs text-muted-foreground">
                                They'll receive an email to join your household
                            </p>
                        </div>

                        {formData.invites.map((email, index) => (
                            <div key={index} className="flex gap-2">
                                <Input
                                    type="email"
                                    value={email}
                                    onChange={e => updateInvite(index, e.target.value)}
                                    placeholder="member@example.com"
                                    disabled={loading}
                                />
                                {formData.invites.length > 1 && (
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
                                onClick={handleSubmit}
                                className="flex-1"
                                disabled={loading}
                            >
                                {loading ? 'Creating Account...' : 'Create Account'}
                            </Button>
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="text-center text-sm">
                    <Link href="/login" className="text-primary hover:underline">
                        Already have an account? Sign in
                    </Link>
                </div>
            </div>
        </div>
    )
}
