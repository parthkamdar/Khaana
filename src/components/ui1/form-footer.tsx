import * as React from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui1/button'

export interface FormFooterProps {
    onCancel: () => void
    onSave: () => void
    saveLabel?: string
    cancelLabel?: string
    isLoading?: boolean
    disabled?: boolean
    className?: string
}

export function FormFooter({
    onCancel,
    onSave,
    saveLabel = 'Save',
    cancelLabel = 'Cancel',
    isLoading = false,
    disabled = false,
    className,
}: FormFooterProps) {
    return (
        <div
            className={cn(
                'sticky bottom-0 z-40 flex flex-row gap-4 bg-white px-6 py-4 pb-safe', // Uses sticky positioning
                className
            )}
        >
            <div className="flex-1">
                <Button
                    variant="outline"
                    size="large"
                    fullWidth={true}
                    label={cancelLabel}
                    onClick={onCancel}
                    disabled={isLoading}
                />
            </div>
            <div className="flex-1">
                <Button
                    variant={(isLoading || disabled) ? 'disabled' : 'primary'}
                    size="large"
                    fullWidth={true}
                    label={saveLabel}
                    onClick={onSave}
                    disabled={isLoading || disabled}
                />
            </div>
        </div>
    )
}
