import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const iconButtonVariants = cva(
    'inline-flex items-center justify-center rounded-sm transition-colors',
    {
        variants: {
            variant: {
                default: 'bg-transparent',
                pressed: 'bg-[rgba(73,69,79,0.08)]',
                disabled: 'opacity-50 pointer-events-none',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
)

export interface IconButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
    icon: React.ReactNode
    ariaLabel: string
}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
    ({ className, variant, icon, ariaLabel, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    iconButtonVariants({ variant }),
                    'h-[43px] w-[42px]',
                    className
                )}
                aria-label={ariaLabel}
                {...props}
            >
                <div className="flex w-8 items-center justify-center">{icon}</div>
            </button>
        )
    }
)
IconButton.displayName = 'IconButton'

export { IconButton }
