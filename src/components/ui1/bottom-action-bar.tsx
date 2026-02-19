import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui1/button'
import { IconDelete, IconEdit } from '@/components/ui1/icons'

export interface BottomActionBarProps {
    onDelete: () => void
    onEdit: () => void
    editLabel?: string
    className?: string
}

export function BottomActionBar({
    onDelete,
    onEdit,
    editLabel = 'Edit details',
    className,
}: BottomActionBarProps) {
    return (
        <div
            className={cn(
                'fixed bottom-0 left-0 right-0 z-40 flex flex-row gap-4 bg-white px-6 py-4 pb-safe shadow-elevation-2-alt',
                className
            )}
        >
            <div className="flex-1">
                <Button
                    variant="danger"
                    size="large"
                    fullWidth={true}
                    label="Delete"
                    icon={<IconDelete className="h-5 w-5" />}
                    onClick={onDelete}
                />
            </div>
            <div className="flex-1">
                <Button
                    variant="outline"
                    size="large"
                    fullWidth={true}
                    label={editLabel}
                    icon={<IconEdit className="h-5 w-5" />}
                    onClick={onEdit}
                />
            </div>
        </div>
    )
}
