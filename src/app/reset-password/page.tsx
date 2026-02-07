import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

export default function ResetPasswordPage() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <div className="w-full max-w-md space-y-8 px-4">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">Set New Password</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Enter your new password
                    </p>
                </div>

                <div className="space-y-6 opacity-50 pointer-events-none">
                    <div className="space-y-2">
                        <Label htmlFor="password">New Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            disabled
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirm">Confirm Password</Label>
                        <Input
                            id="confirm"
                            type="password"
                            placeholder="••••••••"
                            disabled
                        />
                    </div>

                    <Button className="w-full" disabled>
                        Reset Password
                    </Button>
                </div>

                <div className="rounded-lg bg-muted p-4 text-center">
                    <p className="text-sm font-medium">Password reset coming soon!</p>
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
