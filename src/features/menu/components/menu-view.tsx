'use client'

import { useState } from 'react'
import { addDays } from 'date-fns'

import { Button } from '@/components/moon/actions/button'
import { MealSection } from './meal-section'
import { DAYS, type WeeklyPlanWithSlots, type DayValue, type MealType } from '../types'
import { useRemoveDishFromSlot } from '../hooks/use-menu'

interface MenuViewProps {
    weekStart: string
    dateRangeLabel: string
    isThisWeek: boolean
    selectedDay: DayValue
    onSelectDay: (day: DayValue) => void
    onPrevWeek: () => void
    onNextWeek: () => void
    onOpenSummary: () => void
    plan: WeeklyPlanWithSlots | null
    onOpenDishPicker: (day: DayValue, mealType: MealType) => void
    showUpdateBanner: boolean
    onDismissBanner: () => void
}

export function MenuView({
    weekStart,
    dateRangeLabel,
    isThisWeek,
    selectedDay,
    onSelectDay,
    onPrevWeek,
    onNextWeek,
    onOpenSummary,
    plan,
    onOpenDishPicker,
    showUpdateBanner,
    onDismissBanner,
}: MenuViewProps) {
    const [editingSelection, setEditingSelection] = useState<{ day: number; week: string; mealType: MealType } | null>(null)
    const removeMutation = useRemoveDishFromSlot()

    const editingMealType =
        editingSelection && editingSelection.day === selectedDay && editingSelection.week === weekStart
            ? editingSelection.mealType
            : null

    const toggleEdit = (mealType: MealType) => {
        setEditingSelection((prev) =>
            prev && prev.day === selectedDay && prev.week === weekStart && prev.mealType === mealType
                ? null
                : { day: selectedDay, week: weekStart, mealType }
        )
    }

    const getSlot = (mealType: MealType) =>
        plan?.meal_slots?.find((slot) => slot.day === selectedDay && slot.meal_type === mealType)

    const handleRemove = async (mealComponentId: string) => {
        await removeMutation.mutateAsync({ mealComponentId, weekStart })
    }

    return (
        <div className="flex flex-col min-h-screen">
            <div className="flex flex-col gap-2 px-5 pt-4.5">
                <div className="flex items-center gap-2.5">
                    <button
                        onClick={onPrevWeek}
                        className="flex items-center justify-center shrink-0"
                        style={{ width: 28, height: 28, borderRadius: 9999, boxShadow: 'inset 0 0 0 1px var(--color-border-primary)', color: 'var(--color-text-secondary)' }}
                    >
                        ‹
                    </button>
                    <span className="flex-1 text-center" style={{ font: '500 13px/28px var(--font-default)', color: 'var(--color-text-primary)' }}>
                        {dateRangeLabel}
                    </span>
                    <button
                        onClick={onNextWeek}
                        className="flex items-center justify-center shrink-0"
                        style={{ width: 28, height: 28, borderRadius: 9999, boxShadow: 'inset 0 0 0 1px var(--color-border-primary)', color: 'var(--color-text-secondary)' }}
                    >
                        ›
                    </button>
                </div>
                <div className="flex items-center justify-between">
                    <span style={{ font: '600 22px/28px var(--font-default)', letterSpacing: '-0.01em', color: 'var(--color-text-primary)' }}>
                        {isThisWeek ? 'This week' : 'Next week'}
                    </span>
                    <Button size="xs" variant="ghost" onClick={onOpenSummary}>
                        Summary
                    </Button>
                </div>
            </div>

            {showUpdateBanner && (
                <div className="px-5 pt-4">
                    <div
                        className="flex items-center gap-3 p-3.5 rounded-lg"
                        style={{ background: 'var(--color-background-brand-subtle)' }}
                    >
                        <span className="flex-1" style={{ font: '500 14px/20px var(--font-default)', color: 'var(--color-text-brand-strong)' }}>
                            Update this week&rsquo;s menu
                        </span>
                        <button onClick={onDismissBanner} style={{ color: 'var(--color-text-brand-strong)' }}>
                            ›
                        </button>
                    </div>
                </div>
            )}

            <div className="flex gap-1.5 px-5 pt-4 overflow-x-auto scrollbar-hide">
                {DAYS.map((day) => {
                    const date = addDays(new Date(weekStart), day.value)
                    const active = day.value === selectedDay
                    return (
                        <button
                            key={day.value}
                            onClick={() => onSelectDay(day.value)}
                            className="flex-1 flex flex-col items-center gap-px py-2 rounded-lg shrink-0"
                            style={{
                                background: active ? 'var(--color-background-brand)' : 'transparent',
                                color: active ? 'var(--color-text-on-brand)' : 'var(--color-text-secondary)',
                            }}
                        >
                            <span style={{ font: '500 10px/14px var(--font-default)', letterSpacing: '.06em' }}>{day.label.toUpperCase()}</span>
                            <span style={{ font: '500 14px/18px var(--font-default)' }}>{date.getDate()}</span>
                        </button>
                    )
                })}
            </div>

            <div className="flex-1 flex flex-col gap-3.5 px-5 pt-5 pb-28">
                <MealSection
                    title="Lunch"
                    mealType="lunch"
                    slot={getSlot('lunch')}
                    weekStart={weekStart}
                    isEditing={editingMealType === 'lunch'}
                    dimmed={editingMealType === 'dinner'}
                    onEditToggle={() => toggleEdit('lunch')}
                    onAdd={() => onOpenDishPicker(selectedDay, 'lunch')}
                    onRemove={handleRemove}
                />
                <MealSection
                    title="Dinner"
                    mealType="dinner"
                    slot={getSlot('dinner')}
                    weekStart={weekStart}
                    isEditing={editingMealType === 'dinner'}
                    dimmed={editingMealType === 'lunch'}
                    onEditToggle={() => toggleEdit('dinner')}
                    onAdd={() => onOpenDishPicker(selectedDay, 'dinner')}
                    onRemove={handleRemove}
                />
            </div>
        </div>
    )
}
