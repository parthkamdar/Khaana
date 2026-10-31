import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    label?: string
    size?: 'sm' | 'md'
    variant?: 'fill' | 'soft' | 'outline'
    /** Selected state — switches to the brand colour set. */
    active?: boolean
    startIcon?: React.ReactNode
    endIcon?: React.ReactNode
}

// Ported from the Moon design system project's components/actions/Chip.jsx.
export function Chip({
    label,
    children,
    size = 'md',
    variant = 'fill',
    active = false,
    startIcon,
    endIcon,
    className,
    ...rest
}: ChipProps) {
    return (
        <button
            className={cn(
                'moon-chip',
                size !== 'md' && `moon-chip-${size}`,
                variant !== 'fill' && `moon-chip-${variant}`,
                active && 'moon-chip-active',
                className
            )}
            {...rest}
        >
            {startIcon}
            {children ?? label}
            {endIcon}
        </button>
    )
}
