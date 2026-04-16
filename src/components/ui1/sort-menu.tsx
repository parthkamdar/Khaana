import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { IconSortByAlpha, IconTrendingDown, IconSchedule } from '@/components/ui1/icons'

export type SortOption = 'alphabetical' | 'protein' | 'recent'

export interface SortMenuProps {
    open: boolean
    onClose: () => void
    onSelect: (option: SortOption) => void
    anchorRef: React.RefObject<HTMLElement | null>
    className?: string
}

const MenuOption = ({
    icon,
    label,
    value,
    onSelect,
}: {
    icon: React.ReactNode
    label: string
    value: SortOption
    onSelect: (val: SortOption) => void
}) => (
    <div
        className="flex flex-row items-center gap-2 p-2 cursor-pointer hover:bg-layer-2 rounded-sm"
        onClick={(e) => {
            e.stopPropagation()
            onSelect(value)
        }}
    >
        {icon}
        <span className="text-body-s font-medium text-dark">
            {label}
        </span>
    </div>
)

export function SortMenu({
    open,
    onClose,
    onSelect,
    anchorRef,
    className,
}: SortMenuProps) {
    const [position, setPosition] = React.useState<{ top: number; right: number } | null>(null)
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
        setMounted(true)
    }, [])

    React.useEffect(() => {
        if (open && anchorRef.current) {
            const rect = anchorRef.current.getBoundingClientRect()
            // Position: anchored below and right-aligned to anchorRef
            // top = rect.bottom, right = window.width - rect.right (distance from right edge)
            // Or just left = rect.right - menuWidth?
            // Spec says: "Position: absolute, anchored below and right-aligned to anchorRef"

            // Position: anchored below and right-aligned to anchorRef
            // Since container is fixed, use viewport coordinates (rect) directly
            const top = rect.bottom
            const right = window.innerWidth - rect.right

            setPosition({ top, right })
        }
    }, [open, anchorRef])

    if (!mounted || !open) return null

    const handleSelect = (val: SortOption) => {
        onSelect(val)
        onClose()
    }

    const content = (
        <div
            className="fixed inset-0 z-50"
            onClick={onClose}
        >
            {/* Invisible backdrop to catch clicks */}
            <div
                className={cn(
                    "absolute bg-layer-1 border border-border rounded-md shadow-elevation-2-alt p-4 flex flex-col gap-[17px] w-[240px]",
                    className
                )}
                style={{
                    top: position ? `${position.top}px` : '3rem',
                    right: position ? `${position.right}px` : '0',
                    position: 'absolute'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                <MenuOption
                    icon={<IconSortByAlpha className="w-6 h-6 text-dark" />}
                    label="Alphabetical (A-Z)"
                    value="alphabetical"
                    onSelect={handleSelect}
                />
                <MenuOption
                    icon={<IconTrendingDown className="w-6 h-6 text-dark" />}
                    label="Protein (High - Low)"
                    value="protein"
                    onSelect={handleSelect}
                />
                <MenuOption
                    icon={<IconSchedule className="w-6 h-6 text-dark" />}
                    label="Recently made"
                    value="recent"
                    onSelect={handleSelect}
                />
            </div>
        </div>
    )

    return createPortal(content, document.body)
}
