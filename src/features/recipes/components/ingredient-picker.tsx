'use client'

import { useState, useEffect } from 'react'
import { Plus, X, ChevronDown, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { useIngredients } from '@/features/ingredients'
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
        <div className="space-y-3">
            <label className="text-sm font-medium">Select primary ingredients</label>

            {selectedIngredients.map((selected, index) => (
                <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1">
                        <IngredientDropdown
                            value={selected.ingredient_id}
                            onChange={(id, name) =>
                                updateIngredient(index, { ingredient_id: id, name })
                            }
                        />
                    </div>
                    <div className="w-28">
                        <Input
                            type="number"
                            placeholder="Qty (g)"
                            value={selected.quantity_grams || ''}
                            onChange={(e) =>
                                updateIngredient(index, {
                                    quantity_grams: parseFloat(e.target.value) || 0,
                                })
                            }
                            className="h-10"
                        />
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeIngredient(index)}
                        className="h-10 w-10 shrink-0"
                    >
                        <X className="w-4 h-4" />
                    </Button>
                </div>
            ))}

            <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addIngredient}
                className="text-zinc-600"
            >
                <Plus className="w-4 h-4 mr-1" />
                Add
            </Button>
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
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [mounted, setMounted] = useState(false)
    const { data: ingredients } = useIngredients()

    useEffect(() => {
        setMounted(true)
    }, [])

    const filtered = ingredients?.filter((ing) =>
        ing.name.toLowerCase().includes(search.toLowerCase())
    )

    const selected = ingredients?.find((ing) => ing.id === value)

    if (!mounted) {
        return (
            <Button
                variant="outline"
                role="combobox"
                className="w-full justify-between font-normal h-10"
                disabled
            >
                {selected?.name || 'Select ingredient'}
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
        )
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    className="w-full justify-between font-normal h-10"
                >
                    {selected?.name || 'Select ingredient'}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-0" align="start">
                <div className="p-2 border-b">
                    <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <Input
                            placeholder="Search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8 h-9"
                        />
                    </div>
                </div>
                <div className="max-h-48 overflow-auto p-1">
                    {filtered?.map((ing) => (
                        <button
                            key={ing.id}
                            onClick={() => {
                                onChange(ing.id, ing.name)
                                setOpen(false)
                                setSearch('')
                            }}
                            className={cn(
                                'flex items-center w-full px-2 py-2 text-sm rounded hover:bg-zinc-100 text-left',
                                value === ing.id && 'bg-zinc-100'
                            )}
                        >
                            {ing.name}
                        </button>
                    ))}
                    {filtered?.length === 0 && (
                        <p className="text-sm text-zinc-500 p-2">No ingredients found</p>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
