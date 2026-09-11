'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Calendar, UtensilsCrossed, User } from 'lucide-react'
import { cn } from '@/lib/utils'

// Moon ships only 6 icons (star/user/close/chevron-*) — its own readme says to
// substitute a matching outline set for anything else, naming Lucide as the
// closest match. Used here for Menu/Dishes; User happens to also be one of
// Moon's own six, kept as Lucide anyway so all three tabs share one icon set.
const NAV_ITEMS = [
    { label: 'Menu', href: '/menu', icon: Calendar },
    { label: 'Dishes', href: '/dishes', icon: UtensilsCrossed },
    { label: 'Profile', href: '/profile', icon: User },
] as const

export interface NavigationBarProps {
    className?: string
}

export function NavigationBar({ className }: NavigationBarProps) {
    const pathname = usePathname()

    // Hidden on detail/form/sub-routes, matching the wireframes' Back-carrying
    // pushed screens rather than tab-bar screens.
    const isSubRoute = /^\/(dishes)\/([\w-]+|new|([\w-]+\/edit))$/i.test(pathname) || pathname === '/menu/summary'
    if (isSubRoute) return null

    return (
        <nav
            className={cn('fixed bottom-0 left-0 right-0 z-40 flex', className)}
            style={{
                background: 'var(--color-background-primary)',
                boxShadow: 'inset 0 1px 0 var(--color-border-primary)',
                padding: '10px 12px 16px',
                paddingBottom: 'calc(16px + env(safe-area-inset-bottom))',
            }}
        >
            {NAV_ITEMS.map((item) => {
                const isActive = pathname.startsWith(item.href)
                return (
                    <Link key={item.href} href={item.href} className="flex-1 flex flex-col items-center gap-1">
                        <div
                            className="flex items-center justify-center"
                            style={{
                                width: 20,
                                height: 20,
                                borderRadius: 5,
                                background: isActive ? 'var(--color-background-brand)' : 'transparent',
                                color: isActive ? 'var(--color-icon-on-brand)' : 'var(--color-icon-secondary)',
                            }}
                        >
                            <item.icon size={isActive ? 14 : 20} />
                        </div>
                        <span
                            style={{
                                font: isActive
                                    ? '500 11px/14px var(--font-default)'
                                    : '400 11px/14px var(--font-default)',
                                color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                            }}
                        >
                            {item.label}
                        </span>
                    </Link>
                )
            })}
        </nav>
    )
}
