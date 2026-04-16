import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const chipVariants = cva(
    'inline-flex items-center rounded-sm px-3 py-1.5 transition-colors overflow-hidden',
    {
        variants: {
            variant: {
                default: 'bg-transparent text-subtle-dark border border-border',
                active: 'bg-dark border border-border',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    }
)

import { IconClose } from './icons'

export interface ChipProps
    extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chipVariants> {
    label: string
    active?: boolean
    hasDot?: boolean
    onDelete?: (e: React.MouseEvent) => void
}

const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
    ({ className, label, active = false, hasDot = false, onDelete, onClick, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={cn(
                    chipVariants({ variant: active ? 'active' : 'default' }),
                    'h-8 text-action-s cursor-pointer flex items-center gap-1',
                    className
                )}
                style={active ? { color: '#ffffff' } : undefined}
                onClick={onClick}
                {...props}
            >
                <span className="truncate">{label}</span>
                {hasDot && !active && (
                    <span className="ml-[4px] h-2 w-2 rounded-full bg-favourite" />
                )}
                {onDelete && (
                    <div
                        role="button"
                        onClick={(e) => {
                            e.stopPropagation()
                            onDelete(e)
                        }}
                        className="ml-1 p-0.5 rounded-full hover:bg-black/10 transition-colors"
                    >
                        <IconClose className="w-3 h-3" />
                    </div>
                )}
            </div>
        )
    }
)
Chip.displayName = 'Chip'

export { Chip }
