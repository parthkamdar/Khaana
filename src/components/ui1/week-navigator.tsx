'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconButton } from '@/components/ui1/icon-button'
import { Chip } from '@/components/ui1/chip'
import { IconChevronLeft, IconChevronRight } from '@/components/ui1/icons'

export interface DayInfo {
    label: string
    date: number
    dayIndex: number
    hasPlannedMeals: boolean
}

export interface WeekNavigatorProps {
    dateRangeLabel: string
    days: DayInfo[]
    selectedDayIndex: number
    onPrevWeek: () => void
    onNextWeek: () => void
    onSelectDay: (dayIndex: number) => void
    disableNext?: boolean
    className?: string
}

export function WeekNavigator({
    dateRangeLabel,
    days,
    selectedDayIndex,
    onPrevWeek,
    onNextWeek,
    onSelectDay,
    disableNext,
    className,
}: WeekNavigatorProps) {
    return (
        <div className={cn('flex flex-col gap-4', className)}>
            {/* Row 1: Week selector */}
            <div className="flex flex-row items-center justify-between">
                <IconButton
                    icon={<IconChevronLeft className="h-6 w-6" />}
                    ariaLabel="Previous week"
                    onClick={onPrevWeek}
                    className="shrink-0"
                />
                <h2 className="text-heading-1 font-normal text-dark flex-1 text-center whitespace-nowrap">
                    {dateRangeLabel}
                </h2>
                <IconButton
                    icon={<IconChevronRight className="h-6 w-6" />}
                    ariaLabel="Next week"
                    onClick={onNextWeek}
                    disabled={disableNext}
                    className={cn("shrink-0", disableNext && "opacity-50 cursor-not-allowed")}
                />
            </div>

            {/* Row 2: Day chips */}
            <div className="flex flex-row gap-2 overflow-x-auto pb-1 scrollbar-hide mt-4">
                {days.map((day) => {
                    const isSelected = day.dayIndex === selectedDayIndex
                    // Active (selected): active={true}, label = "Mon, 09"
                    // Inactive: active={false}, label = "Tue" (day name only)
                    const label = isSelected
                        ? `${day.label}, ${day.date.toString().padStart(2, '0')}`
                        : day.label

                    return (
                        <Chip
                            key={day.dayIndex}
                            label={label}
                            active={isSelected}
                            hasDot={!isSelected && day.hasPlannedMeals}
                            onClick={() => onSelectDay(day.dayIndex)}
                            className="shrink-0"
                        />
                    )
                })}
            </div>
        </div>
    )
}
