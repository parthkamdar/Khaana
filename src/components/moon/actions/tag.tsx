import * as React from 'react'
import { cn } from '@/lib/utils'
import type { MoonContext } from './button'

export interface TagProps extends React.HTMLAttributes<HTMLDivElement> {
    label?: string
    size?: '2xs' | 'xs'
    variant?: 'fill' | 'ghost' | 'outline' | 'soft'
    context?: MoonContext
    startIcon?: React.ReactNode
    endIcon?: React.ReactNode
}

// Ported from the Moon design system project's components/actions/Tag.jsx —
// a static label (unlike Chip, not interactive/selectable).
export function Tag({
    label,
    children,
    size = 'xs',
    variant = 'fill',
    context = 'brand',
    startIcon,
    endIcon,
    className,
    ...rest
}: TagProps) {
    return (
        <div
            className={cn(
                'moon-tag',
                size !== 'xs' && `moon-tag-${size}`,
                variant !== 'fill' && `moon-tag-${variant}`,
                context !== 'brand' && `moon-tag-${context}`,
                className
            )}
            {...rest}
        >
            {startIcon}
            {children ?? label}
            {endIcon}
        </div>
    )
}
