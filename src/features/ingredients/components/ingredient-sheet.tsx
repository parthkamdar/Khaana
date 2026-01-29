'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import { type Ingredient } from '../types'

const ingredientSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    protein_per_100g: z.coerce.number().min(0).max(100),
    carbs_per_100g: z.coerce.number().min(0).max(100),
    fats_per_100g: z.coerce.number().min(0).max(100),
    fibre_per_100g: z.coerce.number().min(0).max(100),
})

type IngredientFormValues = z.infer<typeof ingredientSchema>

const EMPTY_FORM_VALUES: IngredientFormValues = {
    name: '',
    protein_per_100g: 0,
    carbs_per_100g: 0,
    fats_per_100g: 0,
    fibre_per_100g: 0,
}

interface IngredientSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    ingredient?: Ingredient | null
    onSave: (data: IngredientFormValues) => void
    isLoading?: boolean
}

export function IngredientSheet({
    open,
    onOpenChange,
    ingredient,
    onSave,
    isLoading,
}: IngredientSheetProps) {
    const isEditing = !!ingredient

    const form = useForm<IngredientFormValues>({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- z.coerce produces incompatible resolver types
        resolver: zodResolver(ingredientSchema) as any,
        defaultValues: EMPTY_FORM_VALUES,
    })

    useEffect(() => {
        if (ingredient) {
            form.reset({
                name: ingredient.name,
                protein_per_100g: ingredient.protein_per_100g ?? 0,
                carbs_per_100g: ingredient.carbs_per_100g ?? 0,
                fats_per_100g: ingredient.fats_per_100g ?? 0,
                fibre_per_100g: ingredient.fibre_per_100g ?? 0,
            })
        } else {
            form.reset(EMPTY_FORM_VALUES)
        }
    }, [ingredient, form])

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="bottom" className="h-auto max-h-[90vh] rounded-t-xl">
                <SheetHeader className="text-left">
                    <SheetTitle>{isEditing ? 'Edit ingredient' : 'New ingredient'}</SheetTitle>
                </SheetHeader>

                <form onSubmit={form.handleSubmit((data) => onSave(data))} className="mt-6 space-y-4">
                    <div>
                        <label className="text-sm font-medium">Name</label>
                        <Input
                            {...form.register('name')}
                            placeholder="Chole, Rajma, Paneer etc..."
                            className="mt-1"
                        />
                        {form.formState.errors.name && (
                            <p className="text-sm text-red-500 mt-1">
                                {form.formState.errors.name.message}
                            </p>
                        )}
                    </div>

                    <p className="text-sm font-medium text-zinc-700">Nutrition content (per 100g)</p>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Protein</label>
                            <Input
                                type="number"
                                step="0.1"
                                {...form.register('protein_per_100g')}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Carbohydrates</label>
                            <Input
                                type="number"
                                step="0.1"
                                {...form.register('carbs_per_100g')}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Fats</label>
                            <Input
                                type="number"
                                step="0.1"
                                {...form.register('fats_per_100g')}
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Fibre</label>
                            <Input
                                type="number"
                                step="0.1"
                                {...form.register('fibre_per_100g')}
                                className="mt-1"
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading} className="flex-1">
                            {isLoading ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    )
}
