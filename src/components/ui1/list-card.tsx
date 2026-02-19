import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconKeyboardDoubleArrowRight } from '@/components/ui1/icons'

export interface ListCardProps {
    title: string
    description?: string
    itemCount: number
    isSelected?: boolean
    onClick?: () => void
    className?: string
}

export function ListCard({
    title,
    description,
    itemCount,
    isSelected,
    onClick,
    className,
}: ListCardProps) {
    return (
        <div
            onClick={onClick}
            className={cn(
                'flex flex-col gap-1 p-4 rounded-md bg-white cursor-pointer transition-colors',
                isSelected
                    ? 'border-[2px] border-dark'
                    : 'border border-border',
                className
            )}
        >
            <div className="flex flex-row items-center justify-between">
                <span className="text-body font-medium text-dark truncate">
                    {title}
                </span>
                <div className="flex flex-row items-center gap-1">
                    <span className="text-label-xs font-semibold text-dark">
                        {itemCount}
                    </span>
                    <IconKeyboardDoubleArrowRight className="w-5 h-5 text-subtle-dark" />
                </div>
            </div>
            {description && (
                <span className="text-body-s text-subtle-dark truncate">
                    {description}
                </span>
            )}
        </div>
    )
}
