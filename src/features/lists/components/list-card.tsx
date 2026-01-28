'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { type List } from '../types'

interface ListCardProps {
    list: List
    isOpen: boolean
    onSwipeOpen: () => void
    onSwipeClose: () => void
    onEdit: () => void
    onDelete: () => void
}

export function ListCard({
    list,
    isOpen,
    onSwipeOpen,
    onSwipeClose,
    onEdit,
    onDelete,
}: ListCardProps) {
    const router = useRouter()
    const startX = useRef(0)
    const currentX = useRef(0)
    const isDragging = useRef(false)
    const isClick = useRef(true)
    const [translateX, setTranslateX] = useState(0)

    const handleStart = (clientX: number) => {
        startX.current = clientX
        currentX.current = clientX
        isDragging.current = true
        isClick.current = true
    }

    const handleMove = (clientX: number) => {
        if (!isDragging.current) return
        currentX.current = clientX
        const delta = currentX.current - startX.current

        if (Math.abs(delta) > 5) {
            isClick.current = false
        }

        // Only allow swiping left (negative delta)
        if (delta < 0) {
            setTranslateX(Math.max(delta, -100))
        } else if (isOpen) {
            setTranslateX(Math.min(0, -100 + delta))
        }
    }

    const handleEnd = () => {
        isDragging.current = false
        const delta = currentX.current - startX.current

        if (delta < -50) {
            setTranslateX(-100)
            onSwipeOpen()
        } else {
            setTranslateX(0)
            if (isOpen) onSwipeClose()
        }
    }

    const handleClick = () => {
        if (isClick.current) {
            if (isOpen) {
                setTranslateX(0)
                onSwipeClose()
            } else {
                router.push(`/lists/${list.id}`)
            }
        }
    }

    // Sync with external open state
    if (isOpen && translateX === 0) {
        setTranslateX(-100)
    } else if (!isOpen && translateX !== 0 && !isDragging.current) {
        setTranslateX(0)
    }

    return (
        <div className="relative overflow-hidden rounded-xl mb-2">
            {/* Action buttons (behind card) */}
            <div className="absolute right-0 top-0 bottom-0 flex items-center gap-1 px-2 bg-zinc-50 z-0">
                <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                        e.stopPropagation()
                        onEdit()
                    }}
                    className="h-8 w-8 rounded-full"
                >
                    <Pencil className="w-4 h-4 text-zinc-600" />
                </Button>
                <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                        e.stopPropagation()
                        onDelete()
                    }}
                    className="h-8 w-8 rounded-full text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>

            {/* Card content */}
            <div
                className={cn(
                    'relative bg-zinc-100 p-4 flex items-center justify-between cursor-pointer transition-transform',
                    !isDragging.current && 'duration-200'
                )}
                style={{ transform: `translateX(${translateX}px)` }}
                onTouchStart={(e) => handleStart(e.touches[0].clientX)}
                onTouchMove={(e) => handleMove(e.touches[0].clientX)}
                onTouchEnd={handleEnd}
                onMouseDown={(e) => handleStart(e.clientX)}
                onMouseMove={(e) => isDragging.current && handleMove(e.clientX)}
                onMouseUp={handleEnd}
                onMouseLeave={() => isDragging.current && handleEnd()}
                onClick={handleClick}
            >
                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-zinc-900">{list.title}</h3>
                    {list.description && (
                        <p className="text-sm text-zinc-500 truncate mt-0.5">
                            {list.description}
                        </p>
                    )}
                </div>
                <ChevronRight className="w-5 h-5 text-purple-400 ml-2 flex-shrink-0" />
            </div>
        </div>
    )
}
