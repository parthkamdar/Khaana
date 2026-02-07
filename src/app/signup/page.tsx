import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

export default function SignupPage() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Create Account</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Sign up for Khaana
                    </p>
                </div>

                {/* Non-functional form (Phase 2) */}
                <div className="space-y-6 opacity-50 pointer-events-none">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            disabled
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            disabled
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="household">Household Name</Label>
                        <Input
                            id="household"
                            type="text"
                            placeholder="Smith Family"
                            disabled
                        />
                    </div>

                    <Button className="w-full" disabled>
                        Create Account
                    </Button>
                </div>

                {/* Coming Soon Banner */}
                <div className="rounded-lg bg-muted p-4 text-center">
                    <p className="text-sm font-medium">Sign up coming soon!</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        This feature will be available in the next release.
                    </p>
                </div>

                <div className="text-center text-sm">
                    <Link href="/login" className="text-primary hover:underline">
                        Back to login
                    </Link>
                </div>
            </div>
        </div>
    )
}
