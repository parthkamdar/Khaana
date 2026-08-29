import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui1/button'

export interface MealSectionProps {
    title: 'Lunch' | 'Dinner'
    children: React.ReactNode
    onAdd: () => void
    addButtonSize?: 'large' | 'small'
    className?: string
}

export function MealSection({
    title,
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
            </div>

            {/* Card container */}
            <div className="flex flex-col gap-6 rounded-md border border-border p-4">
                {children}

                <Button
                    variant="primary"
                    size="large" // Always use large button size
                    fullWidth={true}
                    label="+ Add"
                    onClick={onAdd}
                />
            </div>
        </div>
    )
}
