import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 rounded-full transition-colors whitespace-nowrap',
    {
        variants: {
            variant: {
                primary: 'bg-subtle-dark',
                outline: 'bg-transparent border-2 border-border text-dark',
                danger: 'bg-error-container text-error',
                disabled: 'bg-[#CCC] text-white pointer-events-none',
            },
            size: {
                large: 'px-6 py-4 text-action',
                small: 'px-4 py-2.5 text-action-s',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'large',
        },
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    label: string
    icon?: React.ReactNode
    fullWidth?: boolean
    fixedWidth?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant,
            size,
            fullWidth,
            fixedWidth,
            label,
            icon,
            ...props
        },
        ref
    ) => {
        return (
            <button
                ref={ref}
                className={cn(
                    buttonVariants({ variant, size }),
                    fixedWidth ? 'w-[120px]' : fullWidth ? 'w-full' : '',
                    className
                )}
                style={(!variant || variant === 'primary') ? { color: '#ffffff' } : undefined}
                disabled={variant === 'disabled' || props.disabled}
                {...props}
            >
                {icon && <div className="h-6 w-6 flex items-center justify-center" style={(!variant || variant === 'primary') ? { color: '#ffffff' } : undefined}>{icon}</div>}
                {label}
            </button>
        )
    }
)
Button.displayName = 'Button'

export { Button }
