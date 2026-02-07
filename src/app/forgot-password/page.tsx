import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

export default function ForgotPasswordPage() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Reset Password</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Enter your email to receive a reset link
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

                    <Button className="w-full" disabled>
                        Send Reset Link
                    </Button>
                </div>

                {/* Coming Soon Banner */}
                <div className="rounded-lg bg-muted p-4 text-center">
                    <p className="text-sm font-medium">Password reset coming soon!</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        For now, contact support to reset your password.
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
