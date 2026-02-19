import * as React from 'react'
import { cn } from '@/lib/utils'
import { Dropdown } from '@/components/ui1/dropdown'
import { TextInput } from '@/components/ui1/text-input'
import { IconButton } from '@/components/ui1/icon-button'
import { IconClose } from '@/components/ui1/icons'

// View mode (dish detail page)
interface IngredientRowViewProps {
    mode: 'view'
    name: string
    quantity: number           // in grams
    className?: string
}

// Edit mode (add/edit dish form)
interface IngredientRowEditProps {
    mode: 'edit'
    ingredients: Array<{ label: string; value: string }>   // dropdown options
    selectedIngredientId: string | null
    quantity: string                                        // string for input
    onIngredientChange: (id: string) => void
    onQuantityChange: (qty: string) => void
    onRemove: () => void
    className?: string
}

export type IngredientRowProps = IngredientRowViewProps | IngredientRowEditProps

export function IngredientRow(props: IngredientRowProps) {
    if (props.mode === 'view') {
        const { name, quantity, className } = props
        return (
            <div className={cn("flex flex-row justify-between items-center py-3 border-b border-border", className)}>
                <span className="text-body font-medium text-dark">
                    {name}
                </span>
                <span className="text-body-s font-medium text-subtle-dark">
                    {quantity} gms
                </span>
            </div>
        )
    }

    // Edit mode
    const {
        ingredients,
        selectedIngredientId,
        quantity,
        onIngredientChange,
        onQuantityChange,
        onRemove,
        className,
    } = props

    return (
        <div className={cn("flex flex-row gap-2 items-center", className)}>
            <div className="flex-1">
                <Dropdown
                    label="Ingredient"
                    options={ingredients}
                    value={selectedIngredientId}
                    placeholder="Select ingredient"
                    onChange={onIngredientChange}
                    className="w-full"
                />
            </div>
            <TextInput
                value={quantity}
                onChange={onQuantityChange}
                label="gms"
                className="w-[80px]"
            />
            <IconButton
                icon={<IconClose className="w-5 h-5" />}
                ariaLabel="Remove ingredient"
                onClick={onRemove}
                className="w-5 h-5 shrink-0"
            />
        </div>
    )
}
