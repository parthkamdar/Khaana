import * as React from 'react'
import { cn } from '@/lib/utils'

export interface EmptyStateProps {
    variant: 'lunch' | 'dinner'
    className?: string
}

function EmptyStateIllustration({ variant }: { variant: 'lunch' | 'dinner' }) {
    if (variant === 'lunch') {
        return (
            <div className="mx-auto flex h-[160px] w-[160px] items-center justify-center rounded-lg bg-white">
                <span className="text-[48px]">🍲</span>
                {/* TODO: Replace with actual illustrations from Figma */}
            </div>
        )
    }
    // dinner
    return (
        <div className="mx-auto flex h-[160px] w-[160px] items-center justify-center rounded-lg bg-layer-2">
            <span className="text-[48px]">🍝</span>
            {/* TODO: Replace with actual illustrations from Figma */}
        </div>
    )
}

export function EmptyState({
    variant,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex w-full flex-col items-center justify-center gap-2 py-4',
                className
            )}
        >
            <EmptyStateIllustration variant={variant} />
            <p className="text-body-s font-medium text-black text-center w-full">
                Nothing planned yet? Select dishes
            </p>
        </div>
    )
}
