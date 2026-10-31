'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { useDishes } from '@/features/dishes'
import { DISH_CATEGORIES, type Dish } from '@/features/dishes/types'
import { useAddDishToSlot } from '../hooks/use-menu'
import { DAYS, type DayValue, type MealType, type WeeklyPlanWithSlots } from '../types'

import { BottomSheet } from '@/components/moon/feedback/bottom-sheet'
import { Input } from '@/components/moon/forms/input'

interface DishPickerDrawerProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    planId: string
    weekStart: string
    day: DayValue
    mealType: MealType
    plan: WeeklyPlanWithSlots | null
}

export function DishPickerDrawer({ open, onOpenChange, planId, weekStart, day, mealType, plan }: DishPickerDrawerProps) {
    const router = useRouter()
    const [search, setSearch] = useState('')

    const { data: dishes, isLoading } = useDishes()
    const addMutation = useAddDishToSlot()

    const usage = useMemo(() => {
        const map = new Map<string, string>()
        for (const slot of plan?.meal_slots ?? []) {
            const dayLabel = DAYS.find((d) => d.value === slot.day)?.label
            for (const component of slot.meal_components) {
                if (!map.has(component.dish.id)) {
                    map.set(component.dish.id, `in ${dayLabel} ${slot.meal_type}`)
                }
            }
        }
        return map
    }, [plan])

    const groups = useMemo(() => {
        const filtered = (dishes ?? []).filter((d: Dish) => d.name.toLowerCase().includes(search.toLowerCase()))
        const byCategory = new Map<string, Dish[]>()
        for (const category of DISH_CATEGORIES) {
            const inCategory = filtered.filter((d) => (d.type ?? 'other') === category.value)
            if (inCategory.length > 0) byCategory.set(category.label, inCategory)
        }
        return byCategory
    }, [dishes, search])

    const handleAdd = async (dishId: string) => {
        await addMutation.mutateAsync({ planId, weekStart, day, mealType, dishId })
        onOpenChange(false)
        setSearch('')
    }

    const dayLabel = DAYS.find((d) => d.value === day)?.label ?? ''

    return (
        <BottomSheet open={open} onClose={() => onOpenChange(false)}>
            <span style={{ font: "600 16px/24px var(--font-default)", color: 'var(--color-text-primary)' }}>
                Add to {dayLabel} {mealType}
            </span>

            <Input placeholder="Search dishes" value={search} onChange={(e) => setSearch(e.target.value)} />

            <div className="flex flex-col gap-0.5">
                {isLoading ? (
                    <div className="py-6 text-center" style={{ color: 'var(--color-text-secondary)' }}>
                        Loading dishes...
                    </div>
                ) : groups.size === 0 ? (
                    <div className="py-6 text-center" style={{ color: 'var(--color-text-secondary)' }}>
                        No dishes found.
                    </div>
                ) : (
                    Array.from(groups.entries()).map(([label, dishesInGroup]) => (
                        <div key={label}>
                            <span
                                className="block"
                                style={{
                                    padding: '8px 0 2px',
                                    font: '500 10px/14px var(--font-default)',
                                    letterSpacing: '.1em',
                                    textTransform: 'uppercase',
                                    color: 'var(--color-text-secondary)',
                                }}
                            >
                                {label}
                            </span>
                            {dishesInGroup.map((dish) => (
                                <button
                                    key={dish.id}
                                    onClick={() => handleAdd(dish.id)}
                                    className="flex items-center justify-between w-full py-2.5 text-left"
                                    style={{ boxShadow: 'inset 0 -1px 0 var(--color-border-primary)' }}
                                >
                                    <span style={{ font: '500 15px/22px var(--font-default)', color: 'var(--color-text-primary)' }}>
                                        {dish.name}
                                    </span>
                                    {usage.has(dish.id) && (
                                        <span style={{ font: '400 13px/22px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                                            {usage.get(dish.id)}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    ))
                )}
            </div>

            <button
                onClick={() => router.push('/dishes/new')}
                className="self-start"
                style={{ font: "500 15px/22px var(--font-default)", color: 'var(--color-text-link)' }}
            >
                Create a new dish
            </button>
        </BottomSheet>
    )
}
