'use client'

import { Button } from '@/components/ui1'
import { useLogout } from '@/features/auth/hooks/use-auth'

// V3 placeholder: the post-login landing until the rebuilt product ships.
// Next.js requires a default export for pages.
export default function HomePage() {
  const logout = useLogout()

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md space-y-6 px-4 text-center">
        <h1 className="text-3xl font-bold">Khaana</h1>
        <p className="text-sm text-subtle-dark">
          We&apos;re rebuilding Khaana. Check back soon.
        </p>
        <Button
          variant="outline"
          label={logout.isPending ? 'Signing out…' : 'Sign out'}
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
        />
        {logout.isError && (
          <p className="text-sm text-error">Couldn&apos;t sign out. Try again.</p>
        )}
      </div>
    </div>
  )
}
