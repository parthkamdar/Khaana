import * as React from 'react'
import { createPortal } from 'react-dom'
import { Button } from '@/components/ui1/button'
import { cn } from '@/lib/utils'

export interface ConfirmationDialogProps {
    open: boolean
    title: string
    description: string
    confirmLabel?: string
    cancelLabel?: string
    variant?: 'danger' | 'primary'
    onConfirm: () => void
    onCancel: () => void
    isLoading?: boolean
}

export function ConfirmationDialog({
    open,
    title,
    description,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'danger',
    onConfirm,
    onCancel,
    isLoading = false,
}: ConfirmationDialogProps) {
    if (!open) return null

    // Portal to body
    if (typeof document === 'undefined') return null

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-xl flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
                <div className="text-center space-y-2">
                    <h3 className="text-heading-s font-bold text-dark">{title}</h3>
                    <p className="text-body-s text-subtle-dark">{description}</p>
                </div>

                <div className="flex flex-col gap-3">
                    <Button
                        variant={variant}
                        size="large"
                        fullWidth
                        label={isLoading ? "Loading..." : confirmLabel}
                        onClick={onConfirm}
                        disabled={isLoading}
                    />
                    <Button
                        variant="outline"
                        size="large"
                        fullWidth
                        label={cancelLabel}
                        onClick={onCancel}
                        disabled={isLoading}
                    />
                </div>
            </div>
        </div>,
        document.body
    )
}
