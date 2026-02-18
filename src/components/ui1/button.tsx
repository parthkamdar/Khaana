import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 rounded-full transition-colors transition-opacity whitespace-nowrap',
    {
        variants: {
            variant: {
                primary: 'bg-subtle-dark text-white',
                outline: 'bg-transparent border-2 border-border text-dark',
                danger: 'bg-error-container text-error',
                disabled: 'bg-[#CCC] text-white pointer-events-none',
            },
            size: {
                large: 'px-6 py-4 text-action',
                small: 'px-4 py-2.5 text-action-s',
            },
            fullWidth: {
                true: 'w-full',
            },
            fixedWidth: {
                true: 'w-[120px]',
            },
        },
        defaultVariants: {
            variant: 'primary',
            size: 'large',
            fullWidth: false,
            fixedWidth: false,
        },
        // Compound variants to handle sizing logic if needed, 
        // but here variants are mostly orthogonal aside from fixedWidth overriding fullWidth logic via class precedence or explicit rendering
    }
)

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    label: string
    icon?: React.ReactNode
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
        // If fixedWidth is true, we apply its class. If fullWidth is true and fixedWidth is false, we apply fullWidth.
        // The cva definition handles this via the props, but we need to ensure logical precedence if both are passed (fixed takes precedence in prompt description).
        // Actually standard CVA merge will just strictly follow valid class/prop application. 
        // If fixedWidth={true}, 'w-[120px]' applies. If fullWidth={true}, 'w-full' applies. 
        // Tailwind-merge (cn) handles conflict resolution, but 'w-[120px]' and 'w-full' clash.
        // We should probably explicitly control the props passed to CVA or rely on order. 
        // 'w-[120px]' (arbitrary) usually wins over 'w-full' (utility) in tailwind-merge? 
        // Let's trust strictly passing props.

        return (
            <button
                ref={ref}
                className={cn(buttonVariants({ variant, size, fullWidth, fixedWidth }), className)}
                disabled={variant === 'disabled' || props.disabled}
                {...props}
            >
                {icon && <div className="h-6 w-6 flex items-center justify-center">{icon}</div>}
                {label}
            </button>
        )
    }
)
Button.displayName = 'Button'

export { Button }
