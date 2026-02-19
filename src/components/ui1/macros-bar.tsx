import * as React from 'react'
import { cn } from '@/lib/utils'

export interface MacrosBarProps {
    variant: 'big' | 'small'
    calories?: number
    protein: number
    carbs: number
    fibre: number
    fats: number
    className?: string
}

const MacroItem = ({
    label,
    value,
    className,
}: {
    label: string
    value: number
    className?: string
}) => {
    return (
        <div className={cn("flex flex-col items-center gap-1", className)}>
            <span className="text-label text-subtle-dark text-center">
                {label}
            </span>
            <span className="text-body-s text-subtle-dark text-center">
                {Math.round(value)}
            </span>
        </div>
    )
}

export function MacrosBar({
    variant,
    calories,
    protein,
    carbs,
    fibre,
    fats,
    className,
}: MacrosBarProps) {
    const commonItems = [
        { label: 'Protein', value: protein },
        { label: 'Carbs', value: carbs },
        { label: 'Fibre', value: fibre },
        { label: 'Fats', value: fats },
    ]

    if (variant === 'big') {
        const items = [
            { label: 'Kcals', value: calories || 0 },
            ...commonItems,
        ]

        return (
            <div className={cn('flex flex-row items-center gap-4 p-2', className)}>
                {items.map((item, index) => (
                    <React.Fragment key={item.label}>
                        <MacroItem label={item.label} value={item.value} />
                        {index < items.length - 1 && (
                            <div className="w-px h-6 bg-border rotate-0" />
                        )}
                    </React.Fragment>
                ))}
            </div>
        )
    }

    // Small variant
    return (
        <div
            className={cn(
                'flex flex-row items-center gap-2 p-1 px-2 rounded-xs bg-layer-1 border border-border',
                className
            )}
        >
            {commonItems.map((item, index) => (
                <React.Fragment key={item.label}>
                    <MacroItem label={item.label} value={item.value} className="min-w-[30px]" />
                    {index < commonItems.length - 1 && (
                        <div className="w-px h-4 bg-border rotate-0" />
                    )}
                </React.Fragment>
            ))}
        </div>
    )
}
