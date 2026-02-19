'use client'

import { useState, useEffect } from 'react'
import { BottomSheet, TextInput, FormFooter, Button } from '@/components/ui1'
import { type Ingredient } from '../types'

interface IngredientSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    ingredient?: Ingredient | null
    onSave: (data: {
        name: string
        protein_per_100g: number
        carbs_per_100g: number
        fats_per_100g: number
        fibre_per_100g: number
    }) => void
    isLoading?: boolean
}

export function IngredientSheet({
    open,
    onOpenChange,
    ingredient,
    onSave,
    isLoading,
}: IngredientSheetProps) {
    const [name, setName] = useState('')
    const [protein, setProtein] = useState('')
    const [carbs, setCarbs] = useState('')
    const [fats, setFats] = useState('')
    const [fibre, setFibre] = useState('')
    const [errors, setErrors] = useState<Record<string, string>>({})

    useEffect(() => {
        if (open) {
            if (ingredient) {
                // Populate from ingredient
                setName(ingredient.name)
                setProtein(String(ingredient.protein_per_100g ?? ''))
                setCarbs(String(ingredient.carbs_per_100g ?? ''))
                setFats(String(ingredient.fats_per_100g ?? ''))
                setFibre(String(ingredient.fibre_per_100g ?? ''))
            } else {
                // Clear all fields
                setName('')
                setProtein('')
                setCarbs('')
                setFats('')
                setFibre('')
            }
            // Clear errors on open
            setErrors({})
        }
    }, [open, ingredient])

    const handleSave = () => {
        // Validation
        const newErrors: Record<string, string> = {}
        if (!name.trim()) {
            newErrors.name = 'Name is required'
        }

        // Validate numbers if needed, but per spec "Empty string is allowed and treated as 0"
        // and standard parseFloat handles numbers. 
        // We will just verify they are not NaN if non-empty, but parseFloat('') is NaN.
        // Spec: "Empty string is allowed and treated as 0."
        // So we can just safe parse.

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        onSave({
            name,
            protein_per_100g: protein ? parseFloat(protein) : 0,
            carbs_per_100g: carbs ? parseFloat(carbs) : 0,
            fats_per_100g: fats ? parseFloat(fats) : 0,
            fibre_per_100g: fibre ? parseFloat(fibre) : 0,
        })
    }

    return (
        <BottomSheet
            open={open}
            onClose={() => onOpenChange(false)}
            title={ingredient ? "Edit ingredient" : "Add ingredient"}
            showCloseButton={true}
        >
            {/* Name field */}
            <TextInput
                label="Name"
                value={name}
                onChange={(v) => {
                    setName(v)
                    if (errors.name) {
                        setErrors(prev => ({ ...prev, name: '' }))
                    }
                }}
                error={errors.name}
                placeholder="Enter something..."
            />

            {/* "Macros" section header */}
            <p className="text-label text-subtle-dark mt-4">Macros</p>

            {/* "Generate via AI" button — DISABLED, above macro fields */}
            <div className="mt-4">
                <Button
                    variant="disabled"
                    size="large"
                    fullWidth={true}
                    label="Generate via AI"
                    disabled={true}
                />
            </div>

            {/* Macro input fields — 16px gap between each */}
            <div className="mt-4 flex flex-col gap-4">
                <TextInput
                    label="Protein per 100gms"
                    value={protein}
                    onChange={setProtein}
                    type="number"
                    inputMode="decimal"
                />
                <TextInput
                    label="Carbs per 100gms"
                    value={carbs}
                    onChange={setCarbs}
                    type="number"
                    inputMode="decimal"
                />
                <TextInput
                    label="Fibre per 100gms"
                    value={fibre}
                    onChange={setFibre}
                    type="number"
                    inputMode="decimal"
                />
                <TextInput
                    label="Fats per 100gms"
                    value={fats}
                    onChange={setFats}
                    type="number"
                    inputMode="decimal"
                />
            </div>

            {/* FormFooter */}
            <div className="mt-6">
                <FormFooter
                    onCancel={() => onOpenChange(false)}
                    onSave={handleSave}
                    isLoading={isLoading}
                />
            </div>
        </BottomSheet>
    )
}
