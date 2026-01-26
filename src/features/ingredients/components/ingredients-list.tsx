'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useIngredients, useCreateIngredient, useUpdateIngredient, useDeleteIngredient } from '../hooks/use-ingredients'
import { IngredientSheet } from './ingredient-sheet'
import { type Ingredient } from '../types'
import { cn } from '@/lib/utils'

interface SwipeableRowProps {
    ingredient: Ingredient
    isOpen: boolean
    onOpen: () => void
    onClose: () => void
    onEdit: (ing: Ingredient) => void
    onDelete: (id: string) => void
}

function SwipeableRow({ ingredient, isOpen, onOpen, onClose, onEdit, onDelete }: SwipeableRowProps) {
    const [offset, setOffset] = useState(0)
    const [isDragging, setIsDragging] = useState(false)
    const startX = useRef<number | null>(null)
    const isClick = useRef(true)

    // Snap open/closed based on isOpen prop or drag end
    useEffect(() => {
        if (!isDragging) {
            setOffset(isOpen ? -100 : 0)
        }
    }, [isOpen, isDragging])

    const handleStart = (clientX: number) => {
        // If another row is open, close it (handled by parent logic typically, but we can just track start)
        // If THIS row is open, we might be dragging to close. 
        startX.current = clientX
        setIsDragging(true)
        isClick.current = true
    }

    const handleMove = (clientX: number) => {
        if (startX.current === null) return

        const currentX = clientX
        const delta = currentX - startX.current

        // Track total movement to distinguish click vs drag
        if (Math.abs(delta) > 5) {
            isClick.current = false
        }

        // Logic:
        // If closed (isOpen=false): allow negative delta (left swipe) up to -100
        // If open (isOpen=true): allow positive delta (right swipe) up to 100 which brings it back to 0

        if (!isOpen) {
            // Swiping left to open
            if (delta < 0) {
                setOffset(Math.max(delta, -100))
            }
        } else {
            // Swiping right to close
            if (delta > 0) {
                setOffset(Math.max(-100 + delta, -100)) // start at -100, add delta
                // actually easier: target is 0. current is -100.
                // -100 + delta. Max 0.
                setOffset(Math.min(-100 + delta, 0))
            }
        }
    }

    const handleEnd = () => {
        if (startX.current === null) return
        setIsDragging(false)
        startX.current = null

        // Threshold to snap
        if (!isOpen) {
            // Opening
            if (offset < -50) {
                onOpen()
            } else {
                setOffset(0)
            }
        } else {
            // Closing
            if (offset > -50) { // e.g. -40 is > -50. Closer to 0.
                onClose()
            } else {
                setOffset(-100)
            }
        }
    }

    // Touch handlers
    const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX)
    const onTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX)
    const onTouchEnd = () => handleEnd()

    // Mouse handlers (simple fallback)
    const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX)
    const onMouseMove = (e: React.MouseEvent) => {
        if (isDragging) handleMove(e.clientX)
    }
    const onMouseUp = () => {
        if (isDragging) handleEnd()
    }
    const onMouseLeave = () => {
        if (isDragging) handleEnd()
    }

    // Prevent click if we dragged
    const onClick = (e: React.MouseEvent) => {
        if (!isClick.current) {
            e.stopPropagation()
            e.preventDefault()
        }
    }

    return (
        <div className="relative overflow-hidden border-b border-zinc-100 last:border-0">
            {/* Action buttons - positioned on the right, behind the row */}
            <div className="absolute right-0 top-0 bottom-0 flex items-center gap-1 px-2 bg-zinc-50 z-0">
                <Button
                    size="icon"
                    variant="ghost"
                    onClick={(e) => {
                        e.stopPropagation()
                        onEdit(ingredient)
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
                        onDelete(ingredient.id)
                    }}
                    className="h-8 w-8 rounded-full text-red-500 hover:text-red-600 hover:bg-red-50"
                >
                    <Trash2 className="w-4 h-4" />
                </Button>
            </div>

            {/* Swipeable row content */}
            <div
                className={cn(
                    "relative z-10 grid grid-cols-[1fr_repeat(4,3.5rem)] gap-2 items-center py-3 px-4 bg-white transition-transform touch-pan-y",
                    !isDragging && "duration-300 ease-out"
                )}
                style={{ transform: `translateX(${offset}px)` }}
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onMouseDown={onMouseDown}
                onMouseMove={onMouseMove}
                onMouseUp={onMouseUp}
                onMouseLeave={onMouseLeave}
                onClick={onClick}
            >
                <div className="font-medium truncate pr-2">{ingredient.name}</div>
                <div className="text-left text-sm text-zinc-600 truncate">{ingredient.protein_per_100g ?? 0}</div>
                <div className="text-left text-sm text-zinc-600 truncate">{ingredient.carbs_per_100g ?? 0}</div>
                <div className="text-left text-sm text-zinc-600 truncate">{ingredient.fats_per_100g ?? 0}</div>
                <div className="text-left text-sm text-zinc-600 truncate">{ingredient.fibre_per_100g ?? 0}</div>
            </div>
        </div>
    )
}

export function IngredientsList() {
    const [search, setSearch] = useState('')
    const [sheetOpen, setSheetOpen] = useState(false)
    const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null)

    // Track which row is swiped open
    const [swipedId, setSwipedId] = useState<string | null>(null)

    const { data: ingredients, isLoading, error } = useIngredients()
    const createMutation = useCreateIngredient()
    const updateMutation = useUpdateIngredient()
    const deleteMutation = useDeleteIngredient()

    const filteredIngredients = ingredients?.filter((ing) =>
        ing.name.toLowerCase().includes(search.toLowerCase())
    )

    const handleAdd = () => {
        setEditingIngredient(null)
        setSheetOpen(true)
        setSwipedId(null)
    }

    const handleEdit = (ingredient: Ingredient) => {
        setEditingIngredient(ingredient)
        setSheetOpen(true)
        setSwipedId(null)
    }

    const handleDelete = async (id: string) => {
        if (confirm('Delete this ingredient?')) {
            await deleteMutation.mutateAsync(id)
        }
        setSwipedId(null)
    }

    const handleSave = async (data: {
        name: string
        protein_per_100g: number
        carbs_per_100g: number
        fats_per_100g: number
        fibre_per_100g: number
    }) => {
        if (editingIngredient) {
            await updateMutation.mutateAsync({ id: editingIngredient.id, ...data })
        } else {
            await createMutation.mutateAsync(data)
        }
        setSheetOpen(false)
        setEditingIngredient(null)
    }

    // Close swipe when clicking anywhere else
    const handleContainerClick = () => {
        if (swipedId) {
            setSwipedId(null)
        }
    }

    if (isLoading) {
        return <div className="p-4 text-zinc-500">Loading ingredients...</div>
    }

    if (error) {
        return <div className="p-4 text-red-500">Failed to load ingredients</div>
    }

    return (
        <div className="flex flex-col h-full bg-white" onClick={handleContainerClick}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-white z-20">
                <h1 className="text-xl font-semibold">Ingredients</h1>
                <Button onClick={handleAdd} size="sm" className="rounded-full">
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                </Button>
            </div>

            {/* Search */}
            <div className="px-4 pb-4 bg-white z-20">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <Input
                        placeholder="Search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 bg-zinc-50 border-0"
                    />
                </div>
            </div>

            {/* List Header */}
            <div className="grid grid-cols-[1fr_repeat(4,3.5rem)] gap-2 px-4 py-2 bg-zinc-50 border-y border-zinc-100 text-xs font-semibold text-zinc-500 uppercase tracking-wider z-20">
                <div className="pl-1">Name</div>
                <div className="text-left">Protein</div>
                <div className="text-left">Carbs</div>
                <div className="text-left">Fats</div>
                <div className="text-left">Fibre</div>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-auto">
                {filteredIngredients?.map((ingredient) => (
                    <SwipeableRow
                        key={ingredient.id}
                        ingredient={ingredient}
                        isOpen={swipedId === ingredient.id}
                        onOpen={() => setSwipedId(ingredient.id)}
                        onClose={() => setSwipedId(null)}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                ))}

                {filteredIngredients?.length === 0 && (
                    <p className="text-center text-zinc-500 py-8">No ingredients found</p>
                )}
            </div>

            {/* Sheet */}
            <IngredientSheet
                open={sheetOpen}
                onOpenChange={(open) => {
                    setSheetOpen(open)
                    if (!open) setEditingIngredient(null)
                }}
                ingredient={editingIngredient}
                onSave={handleSave}
                isLoading={createMutation.isPending || updateMutation.isPending}
            />
        </div>
    )
}
