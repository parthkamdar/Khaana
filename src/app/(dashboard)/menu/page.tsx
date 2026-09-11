'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { addDays, format, subWeeks, addWeeks } from 'date-fns'

import {
  MenuView,
  DishPickerDrawer,
  useWeeklyPlan,
  useGetOrCreateWeeklyPlan,
  getCurrentWeekStart,
  type DayValue,
  type MealType,
} from '@/features/menu'

interface PickerState {
  open: boolean
  day: DayValue
  mealType: MealType
}

function isDayValue(n: number): n is DayValue {
  return n >= 0 && n <= 5
}

function MenuPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [weekStart, setWeekStart] = useState(() => searchParams.get('week') || getCurrentWeekStart())
  const [selectedDay, setSelectedDay] = useState<DayValue>(() => {
    const day = Number(searchParams.get('day'))
    return isDayValue(day) ? day : 0
  })
  const [pickerState, setPickerState] = useState<PickerState>({ open: false, day: 0, mealType: 'lunch' })
  const [dismissedBannerFor, setDismissedBannerFor] = useState<string | null>(null)

  const { data: plan } = useWeeklyPlan(weekStart)
  const getOrCreatePlan = useGetOrCreateWeeklyPlan()

  // No cold-start week: as soon as an empty week is viewed, seed it from the
  // previous week's plan (see useGetOrCreateWeeklyPlan). Matches wireframe 1d.
  useEffect(() => {
    if (plan === null) {
      getOrCreatePlan.mutate(weekStart)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart, plan])

  const currentWeekStart = getCurrentWeekStart()
  const isThisWeek = weekStart === currentWeekStart
  const isFutureWeek = weekStart > currentWeekStart

  const dateRangeLabel = useMemo(() => {
    const start = new Date(weekStart)
    const end = addDays(start, 5)
    const startMonth = format(start, 'MMM')
    const endMonth = format(end, 'MMM')
    const startDay = format(start, 'd')
    const endDay = format(end, 'd')
    return startMonth === endMonth
      ? `${startDay} – ${endDay} ${startMonth}`
      : `${startDay} ${startMonth} – ${endDay} ${endMonth}`
  }, [weekStart])

  const hasContent = (plan?.meal_slots ?? []).some((s) => s.meal_components.length > 0)
  const showUpdateBanner = isFutureWeek && hasContent && dismissedBannerFor !== weekStart

  const handlePrevWeek = () => {
    setWeekStart((prev) => format(subWeeks(new Date(prev), 1), 'yyyy-MM-dd'))
  }

  const handleNextWeek = () => {
    setWeekStart((prev) => format(addWeeks(new Date(prev), 1), 'yyyy-MM-dd'))
  }

  const handleOpenDishPicker = (day: DayValue, mealType: MealType) => {
    setPickerState({ open: true, day, mealType })
  }

  return (
    <div style={{ background: 'var(--color-background-primary)', minHeight: '100vh' }}>
      <MenuView
        weekStart={weekStart}
        dateRangeLabel={dateRangeLabel}
        isThisWeek={isThisWeek}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onOpenSummary={() => router.push(`/menu/summary?week=${weekStart}`)}
        plan={plan ?? null}
        onOpenDishPicker={handleOpenDishPicker}
        showUpdateBanner={showUpdateBanner}
        onDismissBanner={() => setDismissedBannerFor(weekStart)}
      />

      {plan && (
        <DishPickerDrawer
          open={pickerState.open}
          onOpenChange={(open) => setPickerState((prev) => ({ ...prev, open }))}
          planId={plan.id}
          weekStart={weekStart}
          day={pickerState.day}
          mealType={pickerState.mealType}
          plan={plan}
        />
      )}
    </div>
  )
}

export default function MenuPage() {
  return (
    <Suspense fallback={null}>
      <MenuPageContent />
    </Suspense>
  )
}
