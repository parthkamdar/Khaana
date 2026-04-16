import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconButton } from '@/components/ui1/icon-button'
import { IconChevronLeft } from '@/components/ui1/icons'

export interface DetailHeaderProps {
    title: string
    onBack: () => void
    className?: string
}

export function DetailHeader({ title, onBack, className }: DetailHeaderProps) {
    return (
        <div
            className={cn(
                'flex h-14 flex-row items-center gap-2 bg-white px-0',
                className
            )}
        >
            <IconButton
                icon={<IconChevronLeft className="h-6 w-6" />}
                ariaLabel="Back"
                onClick={onBack}
                className="shrink-0"
            />
            <h1 className="text-heading-1 font-normal text-dark truncate">
                {title}
            </h1>
        </div>
    )
}
