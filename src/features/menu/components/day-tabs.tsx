'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DAYS, type DayValue } from '../types'

interface DayTabsProps {
    selectedDay: DayValue
    onSelectDay: (day: DayValue) => void
}

export function DayTabs({ selectedDay, onSelectDay }: DayTabsProps) {
    return (
        <div className="flex gap-1 p-1 bg-zinc-100 rounded-lg">
            {DAYS.map(({ value, label }) => {
                const isSelected = selectedDay === value
                return (
                    <button
                        key={value}
                        onClick={() => onSelectDay(value)}
                        className={cn(
                            'flex-1 py-2 px-3 text-sm font-medium rounded-md transition-colors',
                            isSelected
                                ? 'bg-white text-zinc-900 shadow-sm'
                                : 'text-zinc-600 hover:text-zinc-900'
                        )}
                    >
                        {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                        {label}
                    </button>
                )
            })}
        </div>
    )
}
