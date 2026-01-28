'use client'

import { useState } from 'react'
import { MenuView, DishPickerDrawer, useWeeklyPlan, type DayValue, type MealType } from '@/features/menu'

export default function MenuPage() {
    const { data: plan } = useWeeklyPlan()

    const [pickerState, setPickerState] = useState<{
        open: boolean
        day: DayValue
        mealType: MealType
    }>({ open: false, day: 0, mealType: 'lunch' })

    const handleOpenDishPicker = (day: DayValue, mealType: MealType) => {
        setPickerState({ open: true, day, mealType })
    }

    const handleCloseDishPicker = (open: boolean) => {
        setPickerState((prev) => ({ ...prev, open }))
    }

    return (
        <>
            <MenuView onOpenDishPicker={handleOpenDishPicker} />

            {plan && (
                <DishPickerDrawer
                    open={pickerState.open}
                    onOpenChange={handleCloseDishPicker}
                    planId={plan.id}
                    day={pickerState.day}
                    mealType={pickerState.mealType}
                />
            )}
        </>
    )
}
