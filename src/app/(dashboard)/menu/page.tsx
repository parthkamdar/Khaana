'use client'

import { useState, useMemo } from 'react'

import { startOfWeek, addWeeks, subWeeks, format, addDays, isSameWeek, isAfter } from 'date-fns'
import { MenuView, DishPickerDrawer, useWeeklyPlan, useCreateWeeklyPlan, type DayValue, type MealType, DAYS } from '@/features/menu'
import { type DayInfo } from '@/components/ui1/week-navigator'

interface PickerState {
  open: boolean
  day: DayValue
  mealType: MealType
}

export default function MenuPage() {
  // 1. Week Navigation State
  const [weekStart, setWeekStart] = useState(() => {
    const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
    return format(monday, 'yyyy-MM-dd')
  })

  // 2. Selection State
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0)
  const [pickerState, setPickerState] = useState<PickerState>({
    open: false,
    day: 0,
    mealType: 'lunch',
  })

  // 3. Data Fetching
  const { data: plan } = useWeeklyPlan(weekStart)
  const createPlanMutation = useCreateWeeklyPlan()

  // 4. Derived State for WeekNavigator
  const weekStartDate = useMemo(() => new Date(weekStart), [weekStart])

  const dateRangeLabel = useMemo(() => {
    const start = weekStartDate
    // Week is Mon-Sat in this app apparently (6 days)? Or Mon-Sun?
    // DAYS array is 0-5 (Mon-Sat).
    // Let's assume the displayed range covers the tracked days.
    const end = addDays(start, 5)

    const startMonth = format(start, 'MMM')
    const endMonth = format(end, 'MMM')
    const startDay = format(start, 'dd')
    const endDay = format(end, 'dd')

    if (startMonth === endMonth) {
      return `${startMonth}, ${startDay} - ${endDay}`
    }
    return `${startMonth}, ${startDay} - ${endMonth}, ${endDay}`
  }, [weekStartDate])

  const days: DayInfo[] = useMemo(() => {
    return DAYS.map((d) => {
      const date = addDays(weekStartDate, d.value)

      const hasMeals = plan?.meal_slots?.some(slot =>
        slot.day === d.value &&
        slot.meal_dishes.length > 0
      ) ?? false

      return {
        label: d.label,
        date: parseInt(format(date, 'd'), 10),
        dayIndex: d.value,
        hasPlannedMeals: hasMeals
      }
    })
  }, [weekStartDate, plan])

  // 5. Handlers
  const handlePrevWeek = () => {
    setWeekStart(prev => {
      const date = new Date(prev)
      return format(subWeeks(date, 1), 'yyyy-MM-dd')
    })
  }

  const handleNextWeek = () => {
    const currentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 })

    // If current week or future, don't allow next
    if (isSameWeek(weekStartDate, currentWeekStart, { weekStartsOn: 1 }) || weekStartDate > currentWeekStart) {
      return
    }

    setWeekStart(prev => {
      const date = new Date(prev)
      return format(addWeeks(date, 1), 'yyyy-MM-dd')
    })
  }

  const handleOpenDishPicker = (day: DayValue, mealType: MealType) => {
    if (!plan) {
      createPlanMutation.mutate(weekStart, {
        onSuccess: (newPlan: import('@/features/menu').WeeklyPlanWithSlots) => {
          setPickerState({
            open: true,
            day,
            mealType,
          })
        }
      })
    } else {
      setPickerState({
        open: true,
        day,
        mealType
      })
    }
  }

  function handleDishPickerOpenChange(open: boolean) {
    setPickerState((prev) => ({ ...prev, open }))
  }

  const currentWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const isCurrentWeek = isSameWeek(weekStartDate, currentWeekStart, { weekStartsOn: 1 })
  const isFutureWeek = isAfter(weekStartDate, currentWeekStart)
  const disableNextWeek = isCurrentWeek || isFutureWeek

  return (
    <>
      <MenuView
        dateRangeLabel={dateRangeLabel}
        days={days}
        selectedDayIndex={selectedDayIndex}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onSelectDay={setSelectedDayIndex}
        plan={plan ?? null}
        onOpenDishPicker={handleOpenDishPicker}
        disableNextWeek={disableNextWeek}
      />

      {plan && (
        <DishPickerDrawer
          open={pickerState.open}
          onOpenChange={handleDishPickerOpenChange}
          planId={plan.id}
          day={pickerState.day}
          mealType={pickerState.mealType}
        />
      )}

      {/* If plan creates successfully, the drawer renders. 
                If mutation is pending, we maybe should show a loader? 
                Requirements didn't specify. The mutation is fast enough usually.
            */}
    </>
  )
}
