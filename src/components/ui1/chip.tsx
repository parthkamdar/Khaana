import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const chipVariants = cva(
    'inline-flex items-center rounded-sm px-3 py-1.5 transition-colors overflow-hidden',
    {
        variants: {
            variant: {
                default: 'bg-transparent text-subtle-dark border border-border',
                active: 'bg-dark text-white border border-border',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
)

export interface ChipProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chipVariants> {
    label: string
    active?: boolean
    hasDot?: boolean
}

const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
    ({ className, label, active = false, hasDot = false, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    chipVariants({ variant: active ? 'active' : 'default' }),
                    'h-8 text-action-s cursor-pointer',
                    className
                )}
                {...props}
            >
                <span className="truncate">{label}</span>
                {hasDot && !active && (
                    <span className="ml-[4px] h-2 w-2 rounded-full bg-favourite" />
                )}
            </div>
        )
    }
)
Chip.displayName = 'Chip'

export { Chip }
