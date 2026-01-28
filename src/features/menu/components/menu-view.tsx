'use client'

import { useState } from 'react'
import { useWeeklyPlan, useRemoveDishFromSlot } from '../hooks/use-menu'
import { type DayValue, type MealType } from '../types'
import { DayTabs } from './day-tabs'
import { MealSection } from './meal-section'

interface MenuViewProps {
    onOpenDishPicker: (day: DayValue, mealType: MealType) => void
}

export function MenuView({ onOpenDishPicker }: MenuViewProps) {
    const [selectedDay, setSelectedDay] = useState<DayValue>(0)
    const { data: plan, isLoading, error } = useWeeklyPlan()
    const removeMutation = useRemoveDishFromSlot()

    const getSlot = (day: DayValue, mealType: MealType) => {
        return plan?.meal_slots?.find(
            (slot) => slot.day === day && slot.meal_type === mealType
        )
    }

    const handleRemoveDish = async (mealDishId: string) => {
        await removeMutation.mutateAsync(mealDishId)
    }

    if (isLoading) {
        return (
            <div className="p-4">
                <h1 className="text-xl font-semibold mb-4">Meal Plan</h1>
                <p className="text-zinc-500">Loading...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="p-4">
                <h1 className="text-xl font-semibold mb-4">Meal Plan</h1>
                <p className="text-red-500">Failed to load meal plan</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b">
                <h1 className="text-xl font-semibold">Meal Plan</h1>
            </div>

            {/* Day Tabs */}
            <div className="p-4 pb-0">
                <DayTabs selectedDay={selectedDay} onSelectDay={setSelectedDay} />
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-4">
                <MealSection
                    title="Lunch"
                    slot={getSlot(selectedDay, 'lunch')}
                    onAddDish={() => onOpenDishPicker(selectedDay, 'lunch')}
                    onRemoveDish={handleRemoveDish}
                />

                <MealSection
                    title="Dinner"
                    slot={getSlot(selectedDay, 'dinner')}
                    onAddDish={() => onOpenDishPicker(selectedDay, 'dinner')}
                    onRemoveDish={handleRemoveDish}
                />
            </div>
        </div>
    )
}
