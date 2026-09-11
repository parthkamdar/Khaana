'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { useHouseholdProfile, useTelegramBinding, useDisconnectTelegram } from '../hooks/use-profile'
import { createClient } from '@/lib/supabase/client'

import { Button } from '@/components/moon/actions/button'

const capStyle: React.CSSProperties = {
    font: '500 15px/22px var(--font-default)',
    color: 'var(--color-text-primary)',
}

export function ProfileView() {
    const router = useRouter()
    const { data: profile } = useHouseholdProfile()
    const { data: binding, isLoading: isLoadingBinding } = useTelegramBinding()
    const disconnectMutation = useDisconnectTelegram()
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    const handleLogout = async () => {
        setIsLoggingOut(true)
        const supabase = createClient()
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <div className="min-h-screen pb-24" style={{ background: 'var(--color-background-primary)' }}>
            <div className="flex items-start gap-3 px-5 pt-5">
                <div className="flex-1 flex flex-col gap-0.5">
                    <span style={capStyle}>{profile?.householdName ?? 'Household'}</span>
                    <span style={{ font: '400 13px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                        {profile?.userEmail ?? ''}
                    </span>
                </div>
                <button
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="shrink-0"
                    style={{ font: '500 13px/22px var(--font-default)', color: 'var(--color-text-negative)' }}
                >
                    {isLoggingOut ? 'Logging out...' : 'Log out'}
                </button>
            </div>

            <div className="flex flex-col gap-3.5 px-5 pt-6">
                {isLoadingBinding ? null : binding ? (
                    <div
                        className="flex items-center gap-3 p-4.5"
                        style={{ borderRadius: 8, boxShadow: 'inset 0 0 0 1px var(--color-border-primary)' }}
                    >
                        <div className="shrink-0" style={{ width: 8, height: 8, borderRadius: 9999, background: 'var(--color-background-positive)' }} />
                        <div className="flex-1 flex flex-col">
                            <span style={capStyle}>Telegram</span>
                            <span style={{ font: '400 12px/18px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                                Connected · nudges on
                            </span>
                        </div>
                        <button
                            onClick={() => disconnectMutation.mutate(binding.id)}
                            disabled={disconnectMutation.isPending}
                            style={{ font: '500 13px/20px var(--font-default)', color: 'var(--color-text-link)' }}
                        >
                            Change
                        </button>
                    </div>
                ) : (
                    <div
                        className="flex flex-col gap-3.5 p-4.5"
                        style={{ borderRadius: 8, boxShadow: 'inset 0 0 0 1px var(--color-border-primary)' }}
                    >
                        <span style={capStyle}>Telegram — not connected</span>
                        <div className="flex flex-col gap-2.5">
                            {[
                                <>Add <b style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>@khaana_bot</b> to your family group</>,
                                <>Send <b style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>/start</b> in that group</>,
                                <>Come back here</>,
                            ].map((step, i) => (
                                <div key={i} className="flex gap-2.5">
                                    <span style={{ font: '500 13px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>{i + 1}</span>
                                    <span className="flex-1" style={{ font: '400 13px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                                        {step}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <Button fullWidth onClick={() => window.open('https://t.me/khaana_bot', '_blank')}>
                            Open Telegram
                        </Button>
                        <span className="text-center" style={{ font: '400 12px/16px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                            Waiting for the group — this screen updates itself
                        </span>
                    </div>
                )}
            </div>
        </div>
    )
}
