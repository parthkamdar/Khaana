'use client'

import { WeekNavigator, type DayInfo } from '@/components/ui1/week-navigator'
import { MealSection } from './meal-section'
import { type WeeklyPlanWithSlots, type DayValue, type MealType } from '../types'
import { useRemoveDishFromSlot } from '../hooks/use-menu'

interface MenuViewProps {
    dateRangeLabel: string
    days: DayInfo[]
    selectedDayIndex: number
    onPrevWeek: () => void
    onNextWeek: () => void
    onSelectDay: (dayIndex: number) => void
    plan: WeeklyPlanWithSlots | null
    onOpenDishPicker: (day: DayValue, mealType: MealType) => void
    disableNextWeek?: boolean
}

export function MenuView({
    dateRangeLabel,
    days,
    selectedDayIndex,
    onPrevWeek,
    onNextWeek,
    onSelectDay,
    plan,
    onOpenDishPicker,
    disableNextWeek,
}: MenuViewProps) {
    const removeMutation = useRemoveDishFromSlot()
    const selectedDay = selectedDayIndex as DayValue

    const getSlot = (mealType: MealType) => {
        return plan?.meal_slots?.find(
            (slot) => slot.day === selectedDay && slot.meal_type === mealType
        )
    }

    const handleRemoveDish = async (mealDishId: string) => {
        await removeMutation.mutateAsync(mealDishId)
    }

    return (
        <div className="bg-white px-6 pt-6 pb-[120px]">
            <WeekNavigator
                dateRangeLabel={dateRangeLabel}
                days={days}
                selectedDayIndex={selectedDayIndex}
                onPrevWeek={onPrevWeek}
                onNextWeek={onNextWeek}
                disableNext={disableNextWeek}
                onSelectDay={onSelectDay}
            />

            <div className="mt-9">
                <MealSection
                    title="Lunch"
                    slot={getSlot('lunch')}
                    onAdd={() => onOpenDishPicker(selectedDay, 'lunch')}
                    onRemoveDish={handleRemoveDish}
                />
            </div>

            <div className="mt-12">
                <MealSection
                    title="Dinner"
                    slot={getSlot('dinner')}
                    onAdd={() => onOpenDishPicker(selectedDay, 'dinner')}
                    onRemoveDish={handleRemoveDish}
                />
            </div>
        </div>
    )
}
