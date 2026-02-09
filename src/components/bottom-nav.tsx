'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, CalendarDays, Carrot, ListTodo, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useLogout } from '@/features/auth/hooks/use-auth'

const navItems = [
    { href: '/menu', label: 'Menu', icon: CalendarDays },
    { href: '/lists', label: 'Lists', icon: ListTodo },
    { href: '/recipes', label: 'Dishes', icon: BookOpen },
    { href: '/ingredients', label: 'Ingredients', icon: Carrot },
]

export function BottomNav(): ReactNode {
    const pathname = usePathname()

    const logoutMutation = useLogout()

    const handleLogout = () => {
        if (confirm('Are you sure you want to log out?')) {
            logoutMutation.mutate()
        }
    }

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-100 border-t border-zinc-200 pb-safe">
            <div className="flex justify-around items-center h-16">
                {navItems.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname.startsWith(href)
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                'flex flex-col items-center justify-center w-full h-full gap-1 text-xs transition-colors',
                                isActive
                                    ? 'text-zinc-900'
                                    : 'text-zinc-500 hover:text-zinc-700'
                            )}
                        >
                            <Icon className={cn('w-5 h-5', isActive && 'stroke-[2.5px]')} />
                            <span className={cn(isActive && 'font-medium')}>{label}</span>
                        </Link>
                    )
                })}

                <button
                    onClick={handleLogout}
                    disabled={logoutMutation.isPending}
                    className="flex flex-col items-center justify-center w-full h-full gap-1 text-xs transition-colors text-zinc-500 hover:text-zinc-700 disabled:opacity-50"
                    aria-label="Log out"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    )
}
