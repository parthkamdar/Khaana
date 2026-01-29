'use client'

import { useState } from 'react'
import { MenuView, DishPickerDrawer, useWeeklyPlan, type DayValue, type MealType } from '@/features/menu'

interface PickerState {
  open: boolean
  day: DayValue
  mealType: MealType
}

export default function MenuPage() {
  const { data: plan } = useWeeklyPlan()

  const [pickerState, setPickerState] = useState<PickerState>({
    open: false,
    day: 0,
    mealType: 'lunch',
  })

  function handleOpenDishPicker(day: DayValue, mealType: MealType) {
    setPickerState({ open: true, day, mealType })
  }

  function handleDishPickerOpenChange(open: boolean) {
    setPickerState((prev) => ({ ...prev, open }))
  }

  return (
    <>
      <MenuView onOpenDishPicker={handleOpenDishPicker} />

      {plan && (
        <DishPickerDrawer
          open={pickerState.open}
          onOpenChange={handleDishPickerOpenChange}
          planId={plan.id}
          day={pickerState.day}
          mealType={pickerState.mealType}
        />
      )}
    </>
  )
}
