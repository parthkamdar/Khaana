'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui1/button'
import {
    IconCalendar,
    IconRestaurant,
    IconEco,
    IconChecklist,
    IconPerson,
    IconLogout,
} from '@/components/ui1/icons'

// --- Types ---

export interface NavItem {
    label: string
    icon: React.ComponentType<{ className?: string }>
    href?: string
    isProfile?: boolean
}

// --- Constants ---

const NAV_ITEMS: NavItem[] = [
    { label: 'Menu', icon: IconCalendar, href: '/menu' },
    { label: 'Dishes', icon: IconRestaurant, href: '/recipes' },
    { label: 'Ingredients', icon: IconEco, href: '/ingredients' },
    { label: 'Lists', icon: IconChecklist, href: '/lists' },
    { label: 'Profile', icon: IconPerson, isProfile: true },
]

// --- Components ---

interface LogoutMenuProps {
    open: boolean
    anchorRef: React.RefObject<HTMLElement | null>
    onClose: () => void
    onLogoutSelect: () => void
}

function LogoutMenu({ open, anchorRef, onClose, onLogoutSelect }: LogoutMenuProps) {
    const [position, setPosition] = React.useState<{ top: number; right: number } | null>(null)
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    React.useEffect(() => {
        if (open && anchorRef.current) {
            const rect = anchorRef.current.getBoundingClientRect()
            // Anchor above the icon, right aligned
            // Bottom of menu should be rect.top - gap
            // We'll just position it based on bottom-right logic
            // Actually spec says "Show a small popup/dropdown ABOVE the icon"
            // Let's position it specifically with fixed coords

            const bottom = window.innerHeight - rect.top + 8 // 8px gap
            const right = window.innerWidth - rect.right

            setPosition({ top: 0, right }) // We'll use bottom styling
        }
    }, [open, anchorRef])

    if (!mounted || !open) return null

    const handleLogoutClick = (e: React.MouseEvent) => {
        e.stopPropagation()
        onLogoutSelect()
        onClose()
    }

    const content = (
        <div className="fixed inset-0 z-50" onClick={onClose}>
            {/* Invisible backdrop */}
            <div
                className="absolute bg-white border border-border rounded-2xl shadow-elevation-2-alt p-4 flex flex-col gap-2 w-[140px]"
                style={{
                    bottom: position ? `${window.innerHeight - (anchorRef.current?.getBoundingClientRect().top ?? 0) + 8}px` : '5rem',
                    right: position ? `${position.right}px` : '1rem',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="flex flex-row items-center gap-2 p-2 cursor-pointer hover:bg-zinc-50 rounded-lg transition-colors"
                    onClick={handleLogoutClick}
                >
                    <div className="text-dark w-6 h-6 [&>svg]:w-full [&>svg]:h-full">
                        <IconLogout />
                    </div>
                    <span className="text-body-s font-medium text-dark">Logout</span>
                </div>
            </div>
        </div>
    )

    return createPortal(content, document.body)
}

interface LogoutConfirmationDialogProps {
    open: boolean
    onCancel: () => void
    onConfirm: () => void
    isLoggingOut: boolean
}

function LogoutConfirmationDialog({ open, onCancel, onConfirm, isLoggingOut }: LogoutConfirmationDialogProps) {
    if (!open) return null

    // Using a simple modal implementation for now as we want to stay within ui1
    const content = (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
                <div className="text-center space-y-2">
                    <h3 className="text-heading-s font-bold text-dark">Log out?</h3>
                    <p className="text-body-s text-subtle-dark">Are you sure you want to log out?</p>
                </div>

                <div className="flex flex-col gap-3">
                    <Button
                        variant="danger"
                        size="large"
                        fullWidth
                        label={isLoggingOut ? "Logging out..." : "Logout"}
                        onClick={onConfirm}
                        disabled={isLoggingOut}
                    />
                    <Button
                        variant="outline"
                        size="large"
                        fullWidth
                        label="Cancel"
                        onClick={onCancel}
                        disabled={isLoggingOut}
                    />
                </div>
            </div>
        </div>
    )

    return createPortal(content, document.body)
}


export interface NavigationBarProps {
    className?: string
}

export function NavigationBar({ className }: NavigationBarProps) {
    const pathname = usePathname()
    const router = useRouter()
    const [profileRef, setProfileRef] = React.useState<HTMLButtonElement | null>(null)
    const [isLogoutMenuOpen, setIsLogoutMenuOpen] = React.useState(false)
    const [isLogoutDialogOpen, setIsLogoutDialogOpen] = React.useState(false)
    const [isLoggingOut, setIsLoggingOut] = React.useState(false)

    // Close menu if clicking outside is handled by the backdrop in LogoutMenu
    // Close menu on route change
    React.useEffect(() => {
        setIsLogoutMenuOpen(false)
    }, [pathname])

    const handleProfileClick = (e: React.MouseEvent) => {
        e.preventDefault()
        setIsLogoutMenuOpen((prev) => !prev)
    }

    const handleLogoutSelect = () => {
        setIsLogoutDialogOpen(true)
    }

    const handleLogoutConfirm = async () => {
        try {
            setIsLoggingOut(true)
            const supabase = createClient()
            await supabase.auth.signOut()
            router.push('/login')
            router.refresh()
        } catch (error) {
            console.error('Error logging out:', error)
            setIsLoggingOut(false)
            setIsLogoutDialogOpen(false)
        }
    }

    // Hide on detail pages and form pages
    // Matches:
    // /recipes/[uuid] (Detail)
    // /recipes/new (New Form)
    // /recipes/[uuid]/edit (Edit Form)
    // /lists/[uuid] (List Detail)
    const isDetailPage = /^\/(recipes|lists)\/([0-9a-f-]{36}|new|([0-9a-f-]{36}\/edit))$/i.test(pathname)
    if (isDetailPage) return null

    return (
        <>
            <div
                className={cn(
                    'fixed bottom-0 left-0 right-0 z-40 flex flex-row justify-between bg-white px-6 py-4 pb-safe shadow-elevation-2-alt',
                    className
                )}
            >
                {NAV_ITEMS.map((item, index) => {
                    if (item.isProfile) {
                        const isActive = isLogoutMenuOpen
                        return (
                            <button
                                key={index}
                                ref={setProfileRef}
                                onClick={handleProfileClick}
                                className="flex flex-col items-center gap-1 min-w-[56px]"
                            >
                                {isActive ? (
                                    <div className="flex items-center justify-center rounded-full bg-gradient-primary p-4 animate-in fade-in duration-200">
                                        <div className="text-white w-6 h-6 [&>svg]:w-full [&>svg]:h-full">
                                            <item.icon className="w-full h-full" />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex h-14 w-14 items-center justify-center">
                                        <div className="text-subtle-dark w-6 h-6 [&>svg]:w-full [&>svg]:h-full">
                                            <item.icon className="w-full h-full" />
                                        </div>
                                    </div>
                                )}
                            </button>
                        )
                    }

                    const isActive = item.href ? pathname.startsWith(item.href) : false

                    return (
                        <Link
                            key={index}
                            href={item.href!}
                            className="flex flex-col items-center gap-1 min-w-[56px]"
                        >
                            {isActive ? (
                                <div className="flex items-center justify-center rounded-full bg-gradient-primary p-4 animate-in fade-in duration-200">
                                    <div className="text-white w-6 h-6 [&>svg]:w-full [&>svg]:h-full">
                                        <item.icon className="w-full h-full" />
                                    </div>
                                </div>
                            ) : (
                                <div className="flex h-14 w-14 items-center justify-center">
                                    <div className="text-subtle-dark w-6 h-6 [&>svg]:w-full [&>svg]:h-full">
                                        <item.icon className="w-full h-full" />
                                    </div>
                                </div>
                            )}
                        </Link>
                    )
                })}
            </div>

            <LogoutMenu
                open={isLogoutMenuOpen}
                anchorRef={{ current: profileRef }}
                onClose={() => setIsLogoutMenuOpen(false)}
                onLogoutSelect={handleLogoutSelect}
            />

            <LogoutConfirmationDialog
                open={isLogoutDialogOpen}
                onCancel={() => setIsLogoutDialogOpen(false)}
                onConfirm={handleLogoutConfirm}
                isLoggingOut={isLoggingOut}
            />
        </>
    )
}
