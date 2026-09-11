'use client'

import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

export interface BottomSheetProps {
    open: boolean
    onClose: () => void
    children: React.ReactNode
    className?: string
}

// Matches the wireframes' own bottom-sheet markup (backdrop + slide-up panel with a
// drag handle), styled against Moon's --component-bottom-sheet-* / backdrop tokens.
export function BottomSheet({ open, onClose, children, className }: BottomSheetProps) {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
        return () => setMounted(false)
    }, [])

    React.useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : ''
        return () => {
            document.body.style.overflow = ''
        }
    }, [open])

    if (!mounted || !open) return null

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center">
            <div
                className="absolute inset-0"
                style={{ background: 'var(--component-backdrop-color)', backdropFilter: 'blur(var(--component-backdrop-blur))' }}
                onClick={onClose}
            />
            <div
                className={cn('relative w-full flex flex-col overflow-hidden', className)}
                style={{
                    background: 'var(--color-background-primary)',
                    borderRadius: 'var(--component-bottom-sheet-radius) var(--component-bottom-sheet-radius) 0 0',
                    minHeight: 'var(--component-bottom-sheet-min-height)',
                    maxHeight: '85vh',
                    padding: '10px 20px 20px',
                }}
            >
                <div
                    className="mx-auto shrink-0"
                    style={{ width: 36, height: 4, borderRadius: 9999, background: 'var(--color-background-ui)' }}
                />
                <div className="flex flex-col gap-3 mt-3 overflow-y-auto">{children}</div>
            </div>
        </div>,
        document.body
    )
}
