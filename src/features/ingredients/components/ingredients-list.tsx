'use client'

import { useState } from 'react'
import { PageHeader, SearchInput, IngredientTable, ConfirmationDialog } from '@/components/ui1'
import { type Ingredient } from '../types'
import { useIngredients, useDeleteIngredient, useCreateIngredient, useUpdateIngredient } from '../hooks/use-ingredients'
import { IngredientSheet } from './ingredient-sheet'

export function IngredientsList() {
    const [search, setSearch] = useState('')
    const [sheetOpen, setSheetOpen] = useState(false)
    const [editingIngredient, setEditingIngredient] = useState<Ingredient | null>(null)
    const [deletingId, setDeletingId] = useState<string | null>(null)

    const { data: ingredients, isLoading, error } = useIngredients()
    const deleteMutation = useDeleteIngredient()
    const createMutation = useCreateIngredient()
    const updateMutation = useUpdateIngredient()

    const filteredIngredients = ingredients?.filter((ing) =>
        ing.name.toLowerCase().includes(search.toLowerCase())
    )

    const tableRows = filteredIngredients?.map(ing => ({
        id: ing.id,
        name: ing.name,
        protein: ing.protein_per_100g ?? 0,
        carbs: ing.carbs_per_100g ?? 0,
        fibre: ing.fibre_per_100g ?? 0,
        fats: ing.fats_per_100g ?? 0,
    })) || []

    const handleAdd = () => {
        setEditingIngredient(null)
        setSheetOpen(true)
    }

    const handleEdit = (id: string) => {
        const ingredient = ingredients?.find(i => i.id === id)
        if (ingredient) {
            setEditingIngredient(ingredient)
            setSheetOpen(true)
        }
    }

    const handleDeleteClick = (id: string) => {
        setDeletingId(id)
    }

    const handleDeleteConfirm = async () => {
        if (deletingId) {
            await deleteMutation.mutateAsync(deletingId)
            setDeletingId(null)
        }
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

    if (isLoading) {
        return <div className="p-6 text-subtle-dark">Loading ingredients...</div>
    }

    if (error) {
        return <div className="p-6 text-error">Failed to load ingredients</div>
    }

    return (
        <div className="flex flex-col h-full bg-white px-6 pt-6">
            <PageHeader title="Ingredients" onAdd={handleAdd} />

            <div className="mt-9">
                <SearchInput
                    placeholder="Find your ingredients"
                    value={search}
                    onChange={setSearch}
                />
            </div>

            <div className="mt-6 flex-1 overflow-hidden">
                {tableRows.length > 0 ? (
                    <IngredientTable
                        rows={tableRows}
                        onEdit={handleEdit}
                        onDelete={handleDeleteClick}
                    />
                ) : (
                    <p className="text-center text-subtle-dark py-8">No ingredients found</p>
                )}
            </div>

            <ConfirmationDialog
                open={!!deletingId}
                title="Delete ingredient"
                description="Are you sure you want to delete this ingredient? This cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                variant="danger"
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeletingId(null)}
                isLoading={deleteMutation.isPending}
            />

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
