import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui1/button'
import { IconAdd } from '@/components/ui1/icons'

export interface PageHeaderProps {
    title: string
    onAdd?: () => void
    className?: string
}

export function PageHeader({ title, onAdd, className }: PageHeaderProps) {
    return (
        <div
            className={cn(
                'flex h-14 flex-row items-center justify-between',
                className
            )}
        >
            <h1 className="text-heading-1 font-normal text-dark">
                {title}
            </h1>
            {onAdd && (
                <Button
                    variant="primary"
                    size="large"
                    fixedWidth={true}
                    label="Add"
                    icon={<IconAdd className="h-5 w-5" />}
                    onClick={onAdd}
                />
            )}
        </div>
    )
}
