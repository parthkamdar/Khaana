'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { PageHeader, ConfirmationDialog, ListCard as UI1ListCard, IconButton } from '@/components/ui1'
import { IconEdit, IconDelete } from '@/components/ui1/icons'
import { useLists, useDeleteList } from '../hooks/use-lists'
import { type List } from '../types'
import { ListSheet } from './list-sheet'

// --- SwipeableListCard Component ---

interface SwipeableListCardProps {
    list: List
    itemCount: number
    isOpen: boolean
    onOpen: () => void
    onClose: () => void
    onEdit: () => void
    onDelete: () => void
    onTap: () => void
}

function SwipeableListCard({
    list,
    itemCount,
    isOpen,
    onOpen,
    onClose,
    onEdit,
    onDelete,
    onTap,
}: SwipeableListCardProps) {
    const startX = useRef(0)
    const currentX = useRef(0)
    const isDraggingRef = useRef(false)
    const isClick = useRef(true)
    const [isDragging, setIsDragging] = useState(false)
    const [translateX, setTranslateX] = useState(0)
    const [prevIsOpen, setPrevIsOpen] = useState(isOpen)

    if (isOpen !== prevIsOpen) {
        setPrevIsOpen(isOpen)
        setTranslateX(isOpen ? -100 : 0)
    }

    function handleStart(clientX: number): void {
        startX.current = clientX
        currentX.current = clientX
        isDraggingRef.current = true
        setIsDragging(true)
        isClick.current = true
    }

    function handleMove(clientX: number): void {
        if (!isDraggingRef.current) return
        currentX.current = clientX
        const delta = currentX.current - startX.current

        if (Math.abs(delta) > 5) {
            isClick.current = false
        }

        if (delta < 0) {
            setTranslateX(Math.max(delta, -100))
        } else if (isOpen) {
            setTranslateX(Math.min(0, -100 + delta))
        }
    }

    function handleEnd(): void {
        isDraggingRef.current = false
        setIsDragging(false)
        const delta = currentX.current - startX.current

        if (delta < -50) {
            setTranslateX(-100)
            onOpen()
        } else {
            setTranslateX(0)
            if (isOpen) onClose()
        }
    }

    return (
        <div className="relative overflow-hidden rounded-md">
            {/* Revealed action buttons behind */}
            <div className="absolute right-0 top-0 bottom-0 flex items-center gap-1 px-3 bg-layer-1 z-0">
                <IconButton
                    icon={<IconEdit className="w-5 h-5" />}
                    ariaLabel="Edit list"
                    onClick={(e) => {
                        e.stopPropagation()
                        onEdit()
                    }}
                />
                <IconButton
                    icon={<IconDelete className="w-5 h-5 text-danger" />}
                    ariaLabel="Delete list"
                    onClick={(e) => {
                        e.stopPropagation()
                        onDelete()
                    }}
                />
            </div>

            {/* Sliding card */}
            <div
                className={cn(
                    "relative z-10 transition-transform touch-pan-y",
                    !isDragging && "duration-200 ease-out"
                )}
                style={{ transform: `translateX(${translateX}px)` }}
                onTouchStart={(e) => handleStart(e.touches[0].clientX)}
                onTouchMove={(e) => handleMove(e.touches[0].clientX)}
                onTouchEnd={handleEnd}
                onMouseDown={(e) => handleStart(e.clientX)}
                onMouseMove={(e) => isDraggingRef.current && handleMove(e.clientX)}
                onMouseUp={handleEnd}
                onMouseLeave={() => isDraggingRef.current && handleEnd()}
                onClick={() => {
                    if (isClick.current) onTap()
                }}
            >
                <UI1ListCard
                    title={list.title}
                    description={list.description ?? undefined}
                    itemCount={itemCount}
                    isSelected={false}
                />
            </div>
        </div>
    )
}

// --- Main ListsView Component ---

export function ListsView() {
    const router = useRouter()
    const [swipedId, setSwipedId] = useState<string | null>(null)
    const [sheetOpen, setSheetOpen] = useState(false)
    const [editingList, setEditingList] = useState<List | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const { data: lists, isLoading, error } = useLists()
    const deleteMutation = useDeleteList()

    function handleEdit(list: List): void {
        setSwipedId(null)
        setEditingList(list)
        setSheetOpen(true)
    }

    function handleDeleteClick(id: string): void {
        setDeletingId(id)
        setSwipedId(null)
    }

    function handleDeleteConfirm(): void {
        if (deletingId) {
            deleteMutation.mutate(deletingId)
            setDeletingId(null)
        }
    }

    function handleAddNew(): void {
        setEditingList(null)
        setSheetOpen(true)
    }

    function handleContainerClick(): void {
        setSwipedId(null)
    }

    if (error) {
        return (
            <div className="p-6 text-error">Failed to load lists</div>
        )
    }

    return (
        <div className="flex flex-col h-full bg-white px-6 pt-6" onClick={handleContainerClick}>
            <PageHeader title="Lists" onAdd={handleAddNew} />

            <div className="mt-9 flex-1 overflow-auto flex flex-col gap-4">
                {isLoading && (
                    <div className="p-6 text-subtle-dark">Loading...</div>
                )}

                {!isLoading && lists?.length === 0 && (
                    <p className="text-center text-subtle-dark py-8">No lists yet. Create your first list!</p>
                )}

                {!isLoading && lists?.map((list) => (
                    <SwipeableListCard
                        key={list.id}
                        list={list}
                        itemCount={list.items.length}
                        isOpen={swipedId === list.id}
                        onOpen={() => setSwipedId(list.id)}
                        onClose={() => setSwipedId(null)}
                        onEdit={() => handleEdit(list)}
                        onDelete={() => handleDeleteClick(list.id)}
                        onTap={() => router.push(`/lists/${list.id}`)}
                    />
                ))}
            </div>

            <ConfirmationDialog
                open={!!deletingId}
                onCancel={() => setDeletingId(null)}
                onConfirm={handleDeleteConfirm}
                title="Delete list?"
                description="This action cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                variant="danger"
            />

            <ListSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                list={editingList}
            />
        </div>
    )
}
