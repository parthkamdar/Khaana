import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconCheck } from './icons'

export interface CheckboxProps {
    checked: boolean
    onChange: (checked: boolean) => void
    className?: string
}

export const Checkbox = ({ checked, onChange, className }: CheckboxProps) => {
    return (
        <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={cn(
                'flex h-5 w-5 items-center justify-center rounded-[4px] border-2 transition-colors',
                checked
                    ? 'border-subtle-dark bg-subtle-dark text-white'
                    : 'border-checkbox-border bg-transparent',
                className
            )}
        >
            {checked && <IconCheck className="h-4 w-4" />}
        </button>
    )
}
