'use client'

import { Suspense, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { format } from 'date-fns'

import { useWeeklyPlan, getCurrentWeekStart, DAYS, type DayValue } from '@/features/menu'

function summaryLine(names: string[]): string {
    return names.length > 0 ? names.join(', ') : '—'
}

function SummaryPageContent() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const weekStart = searchParams.get('week') || getCurrentWeekStart()

    const { data: plan, isLoading } = useWeeklyPlan(weekStart)

    const dateRangeLabel = useMemo(() => {
        const start = new Date(weekStart)
        return `${format(start, 'd')} – ${format(new Date(new Date(weekStart).getTime() + 5 * 86400000), 'd MMM')}`
    }, [weekStart])

    const handleSelectDay = (day: DayValue) => {
        router.push(`/menu?week=${weekStart}&day=${day}`)
    }

    return (
        <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-background-primary)' }}>
            <div className="flex items-center justify-between px-5 pt-4.5" style={{ boxShadow: 'inset 0 -1px 0 var(--color-border-primary)', paddingBottom: 18 }}>
                <button onClick={() => router.push('/menu')} style={{ font: '500 14px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                    Back
                </button>
                <span style={{ font: '600 15px/20px var(--font-default)', color: 'var(--color-text-primary)' }}>{dateRangeLabel}</span>
                <span style={{ width: 32 }} />
            </div>

            <div className="px-5 pt-4.5">
                <span style={{ font: '600 22px/28px var(--font-default)', letterSpacing: '-0.01em', color: 'var(--color-text-primary)' }}>
                    Week summary
                </span>
            </div>

            <div className="flex-1 flex flex-col px-5 pt-3.5">
                {isLoading ? (
                    <div className="py-12 text-center" style={{ color: 'var(--color-text-secondary)' }}>
                        Loading...
                    </div>
                ) : (
                    DAYS.map((day, index) => {
                        const slotsForDay = plan?.meal_slots?.filter((s) => s.day === day.value) ?? []
                        const lunch = slotsForDay.find((s) => s.meal_type === 'lunch')
                        const dinner = slotsForDay.find((s) => s.meal_type === 'dinner')

                        return (
                            <button
                                key={day.value}
                                onClick={() => handleSelectDay(day.value)}
                                className="flex gap-3.5 py-3.5 text-left"
                                style={index < DAYS.length - 1 ? { boxShadow: 'inset 0 -1px 0 var(--color-border-primary)' } : undefined}
                            >
                                <span style={{ width: 40, font: '500 12px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                                    {day.label}
                                </span>
                                <div className="flex-1 flex flex-col gap-0.5">
                                    <span style={{ font: '400 14px/20px var(--font-default)', color: 'var(--color-text-primary)' }}>
                                        {summaryLine((lunch?.meal_components ?? []).map((c) => c.dish.name))}
                                    </span>
                                    <span style={{ font: '400 14px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                                        {summaryLine((dinner?.meal_components ?? []).map((c) => c.dish.name))}
                                    </span>
                                </div>
                            </button>
                        )
                    })
                )}
            </div>
        </div>
    )
}

export default function MenuSummaryPage() {
    return (
        <Suspense fallback={null}>
            <SummaryPageContent />
        </Suspense>
    )
}
