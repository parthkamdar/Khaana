import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { IconButton } from '@/components/ui1/icon-button'
import { IconClose } from '@/components/ui1/icons'

export interface BottomSheetProps {
    open: boolean
    onClose: () => void
    title?: string
    showCloseButton?: boolean
    children: React.ReactNode
    className?: string
}

export function BottomSheet({
    open,
    onClose,
    title,
    showCloseButton = true,
    children,
    className,
}: BottomSheetProps) {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
        return () => setMounted(false)
    }, [])

    React.useEffect(() => {
        if (open) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = ''
        }
        return () => {
            document.body.style.overflow = ''
        }
    }, [open])

    if (!mounted) return null

    const content = (
        <div
            className={cn(
                "fixed inset-0 z-50 flex items-end justify-center pointer-events-none",
                open ? "pointer-events-auto" : ""
            )}
        >
            {/* Backdrop */}
            <div
                className={cn(
                    "absolute inset-0 bg-black/50 transition-opacity duration-200",
                    open ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
            />

            {/* Sheet */}
            <div
                className={cn(
                    "relative w-full bg-layer-1 rounded-t-lg shadow-elevation-2 p-4 pt-2 transition-transform duration-300 ease-out",
                    open ? "translate-y-0" : "translate-y-[100%]",
                    className
                )}
            >
                {/* Handle */}
                <div className="w-12 h-1 bg-subtle-dark rounded-xs mx-auto mb-4" />

                {title && (
                    <div className="text-center text-heading-3 font-medium text-dark mb-4">
                        {title}
                    </div>
                )}

                {showCloseButton && (
                    <div className="absolute top-2 right-2">
                        <IconButton
                            icon={<IconClose className="w-6 h-6" />}
                            ariaLabel="Close sheet"
                            onClick={onClose}
                            className="w-10 h-10" // bigger target
                        />
                    </div>
                )}

                <div className="mt-9">
                    {children}
                </div>
            </div>
        </div>
    )

    return createPortal(content, document.body)
}
