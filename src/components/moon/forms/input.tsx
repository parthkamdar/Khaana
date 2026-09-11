import * as React from 'react'
import { cn } from '@/lib/utils'

export type FieldSize = 'sm' | 'md' | 'lg' | 'xl'
export type FieldVariant = 'fill' | 'outline'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
    label?: string
    /** Helper text under the field; turns red in the error state. */
    hint?: string
    error?: boolean
    size?: FieldSize
    variant?: FieldVariant
}

// Ported from the Moon design system project's components/forms/Input.jsx —
// wraps in .moon-form-group only when a label or hint is supplied.
export function Input({
    label,
    hint,
    error = false,
    size = 'md',
    variant = 'outline',
    type = 'text',
    className,
    ...rest
}: InputProps) {
    const control = (
        <input
            type={type}
            className={cn(
                'moon-input',
                size !== 'md' && `moon-input-${size}`,
                variant !== 'outline' && `moon-input-${variant}`,
                !label && !hint && error && 'moon-input-error',
                className
            )}
            {...rest}
        />
    )

    if (!label && !hint) return control

    return (
        <div className={cn('moon-form-group', error && 'moon-form-group-error')}>
            {label && <label>{label}</label>}
            {control}
            {hint && <p className="moon-form-hint">{hint}</p>}
        </div>
    )
}
