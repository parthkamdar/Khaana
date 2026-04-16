'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { useIngredients } from '@/features/ingredients'
import { Button } from '@/components/ui1/button'
import { IconButton } from '@/components/ui1/icon-button'
import { IconExpandMore, IconSearch, IconDelete, IconAdd } from '@/components/ui1/icons'
import { cn } from '@/lib/utils'

export interface SelectedIngredient {
    ingredient_id: string
    name: string
    quantity_grams: number
}

interface IngredientPickerProps {
    selectedIngredients: SelectedIngredient[]
    onChange: (ingredients: SelectedIngredient[]) => void
}

export function IngredientPicker({ selectedIngredients, onChange }: IngredientPickerProps) {
    const addIngredient = () => {
        onChange([
            ...selectedIngredients,
            { ingredient_id: '', name: '', quantity_grams: 100 },
        ])
    }

    const removeIngredient = (index: number) => {
        onChange(selectedIngredients.filter((_, i) => i !== index))
    }

    const updateIngredient = (index: number, updates: Partial<SelectedIngredient>) => {
        onChange(
            selectedIngredients.map((ing, i) =>
                i === index ? { ...ing, ...updates } : ing
            )
        )
    }

    return (
        <div className="space-y-4">
            <h3 className="text-body-l text-dark">Ingredients</h3>

            <div className="space-y-3">
                {selectedIngredients.map((selected, index) => (
                    <div key={index} className="flex gap-3 items-start">
                        <div className="flex-1 min-w-0">
                            <IngredientDropdown
                                value={selected.ingredient_id}
                                onChange={(id, name) =>
                                    updateIngredient(index, { ingredient_id: id, name })
                                }
                            />
                        </div>
                        <div className="w-24 shrink-0">
                            <div className="relative">
                                <input
                                    type="number"
                                    placeholder="Qty"
                                    value={selected.quantity_grams || ''}
                                    onChange={(e) =>
                                        updateIngredient(index, {
                                            quantity_grams: parseFloat(e.target.value) || 0,
                                        })
                                    }
                                    className="w-full rounded-sm border border-border px-3 py-3 text-body text-dark placeholder:text-subtle-dark focus:outline-none focus:border-dark focus:ring-1 focus:ring-dark"
                                />
                                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-body-s text-subtle-dark pointer-events-none">
                                    g
                                </span>
                            </div>
                        </div>
                        <div className="pt-1">
                            <IconButton
                                icon={<IconDelete />}
                                ariaLabel="Remove ingredient"
                                onClick={() => removeIngredient(index)}
                                variant="default"
                                className="text-subtle-dark hover:text-danger hover:bg-danger/10"
                            />
                        </div>
                    </div>
                ))}
            </div>

            <Button
                variant="outline"
                size="small"
                label="Add more"
                icon={<IconAdd />}
                onClick={addIngredient}
                className="w-full sm:w-auto"
            />
        </div>
    )
}

function IngredientDropdown({
    value,
    onChange,
}: {
    value: string
    onChange: (id: string, name: string) => void
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [search, setSearch] = useState('')
    const wrapperRef = useRef<HTMLDivElement>(null)
    const { data: ingredients } = useIngredients()

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const filteredIngredients = useMemo(() => {
        if (!ingredients) return []
        if (!search) return ingredients
        return ingredients.filter(ing => ing.name.toLowerCase().includes(search.toLowerCase()))
    }, [ingredients, search])

    const selectedIngredient = useMemo(() => {
        return ingredients?.find(ing => ing.id === value)
    }, [ingredients, value])

    return (
        <div ref={wrapperRef} className="relative w-full">
            <div
                onClick={() => {
                    setIsOpen(!isOpen)
                    if (!isOpen) setSearch('')
                }}
                className={cn(
                    "flex w-full items-center justify-between rounded-sm border px-3 py-3 cursor-pointer bg-white transition-colors overflow-hidden",
                    isOpen ? "border-dark" : "border-border"
                )}
            >
                <span className={cn("text-body truncate", !selectedIngredient && "text-subtle-dark")}>
                    {selectedIngredient ? selectedIngredient.name : "Select ingredient"}
                </span>
                <IconExpandMore
                    className={cn(
                        "h-5 w-5 text-subtle-dark shrink-0 transition-transform duration-200",
                        isOpen && "rotate-180"
                    )}
                />
            </div>

            {isOpen && (
                <div className="absolute z-50 mt-1 w-full rounded-sm border border-border bg-white shadow-elevation-2 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                    <div className="p-2 border-b border-border">
                        <div className="relative">
                            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle-dark" />
                            <input
                                type="text"
                                placeholder="Search..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-body-s rounded-sm bg-layer-1 focus:outline-none focus:ring-1 focus:ring-dark"
                                autoFocus
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto p-1">
                        {filteredIngredients.length > 0 ? (
                            filteredIngredients.map(ing => (
                                <div
                                    key={ing.id}
                                    onClick={(e) => {
                                        e.stopPropagation()
                                        onChange(ing.id, ing.name)
                                        setIsOpen(false)
                                    }}
                                    className={cn(
                                        "px-3 py-2 rounded-sm cursor-pointer hover:bg-layer-2 text-body transition-colors truncate",
                                        value === ing.id && "bg-layer-2 font-medium"
                                    )}
                                >
                                    {ing.name}
                                </div>
                            ))
                        ) : (
                            <div className="p-3 text-center text-body-s text-subtle-dark">
                                No ingredients found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
