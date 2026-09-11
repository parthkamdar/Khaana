import * as React from 'react'
import { cn } from '@/lib/utils'

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type ButtonVariant = 'fill' | 'soft' | 'outline' | 'ghost'
export type MoonContext = 'brand' | 'neutral' | 'positive' | 'negative' | 'caution' | 'info'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    label?: string
    size?: ButtonSize
    variant?: ButtonVariant
    context?: MoonContext
    fullWidth?: boolean
    startIcon?: React.ReactNode
    endIcon?: React.ReactNode
}

// Ported from the Moon design system project's components/actions/Button.jsx —
// class-generation logic verified against Moon's own getClasses.ts (default
// md/fill/brand emits no modifier class, matching upstream exactly).
export function Button({
    label,
    children,
    size = 'md',
    variant = 'fill',
    context = 'brand',
    fullWidth = false,
    disabled = false,
    startIcon,
    endIcon,
    className,
    ...rest
}: ButtonProps) {
    return (
        <button
            className={cn(
                'moon-button',
                size !== 'md' && `moon-button-${size}`,
                variant !== 'fill' && `moon-button-${variant}`,
                context !== 'brand' && `moon-button-${context}`,
                fullWidth && 'moon-button-full-width',
                className
            )}
            disabled={disabled}
            {...rest}
        >
            {startIcon}
            {children ?? label}
            {endIcon}
        </button>
    )
}
