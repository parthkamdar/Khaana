import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui1/button'
import { MacrosBar } from '@/components/ui1/macros-bar'

export interface MealSectionProps {
    title: 'Lunch' | 'Dinner'
    macros: {
        calories: number
        protein: number
        carbs: number
        fibre: number
        fats: number
    }
    children: React.ReactNode
    onAdd: () => void
    addButtonSize?: 'large' | 'small'
    className?: string
}

export function MealSection({
    title,
    macros,
    children,
    onAdd,
    addButtonSize = 'large', // Default based on typical usage, though logic might differ by title as per spec note "Lunch = large, Dinner = small" passed via prop
    className,
}: MealSectionProps) {
    return (
        <div className={cn('flex flex-col gap-6', className)}>
            {/* Title row */}
            <div className="flex flex-row items-center justify-between">
                <span className="text-heading-3 font-normal text-dark">
                    {title}
                </span>
                <MacrosBar variant="big" {...macros} />
            </div>

            {/* Card container */}
            <div className="flex flex-col gap-6 rounded-md border border-border p-4">
                {children}

                <Button
                    variant="primary"
                    size={addButtonSize} // Spec says "size from addButtonSize prop"
                    fullWidth={true}
                    label="+ Add"
                    onClick={onAdd}
                />
            </div>
        </div>
    )
}
