'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

import { useRecipe, useDeleteRecipe, useToggleFavorite } from '../hooks/use-recipes'
import { type RecipeSummary } from '../types'
import { useTags } from '../hooks/use-tags'

import { DetailHeader } from '@/components/ui1/detail-header'
import { BottomActionBar } from '@/components/ui1/bottom-action-bar'
import { MacrosBar } from '@/components/ui1/macros-bar'
import { Chip } from '@/components/ui1/chip'
import { ConfirmationDialog } from '@/components/ui1/confirmation-dialog'
import { IconFavorite, IconFavoriteFilled } from '@/components/ui1/icons'

interface RecipeDetailProps {
    id: string
}

export function RecipeDetail({ id }: RecipeDetailProps) {
    const router = useRouter()
    const { data: recipe, isLoading, error } = useRecipe(id)
    const { data: tags } = useTags()
    const deleteMutation = useDeleteRecipe()
    const toggleFavoriteMutation = useToggleFavorite()

    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

    // Derived helpers
    const mostLovedTag = useMemo(() =>
        tags?.find(t => t.name.toLowerCase() === 'most loved'),
        [tags])

    const isFavourite = useMemo(() => {
        if (!recipe || !mostLovedTag) return false
        return recipe.recipe_tags.some(rt => rt.tag.id === mostLovedTag.id)
    }, [recipe, mostLovedTag])

    const handleDelete = async () => {
        try {
            await deleteMutation.mutateAsync(id)
            router.push('/recipes')
        } catch (error) {
            console.error('Failed to delete recipe:', error)
        }
    }

    const handleToggleFavorite = () => {
        if (!recipe || !mostLovedTag) return

        toggleFavoriteMutation.mutate({
            recipeId: recipe.id,
            tagId: mostLovedTag.id,
            isFavorite: isFavourite
        })
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-subtle-dark">Loading...</p>
            </div>
        )
    }

    if (error || !recipe) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-6 gap-4">
                <p className="text-danger">Failed to load recipe</p>
                <div onClick={() => router.back()} className="text-primary cursor-pointer hover:underline">
                    Go back
                </div>
            </div>
        )
    }

    const macros = {
        protein: recipe.protein_total ?? 0,
        carbs: recipe.carbs_total ?? 0,
        fats: recipe.fats_total ?? 0,
        fibre: recipe.fibre_total ?? 0,
        calories: recipe.calories ?? 0
    }

    return (
        <div className="bg-white min-h-screen pb-[112px]">
            {/* Header */}
            <DetailHeader
                title="Details"
                onBack={() => router.back()}
            />

            <div className="px-6">
                {/* Hero Image */}
                <div className="mt-6 relative h-[364px] w-full rounded-3xl overflow-hidden bg-layer-1">
                    {recipe.image_url ? (
                        <Image
                            src={recipe.image_url}
                            alt={recipe.name}
                            fill
                            className="object-cover"
                            priority
                            sizes="(max-width: 768px) 100vw, 50vw"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-zinc-100">
                            {/* Fallback pattern or icon could go here */}
                            <div className="text-subtle-dark">No Image</div>
                        </div>
                    )}

                    {/* Heart Button */}
                    <button
                        onClick={handleToggleFavorite}
                        className="absolute bottom-6 right-6 w-10 h-10 bg-white rounded-full border border-border flex items-center justify-center shadow-sm hover:bg-zinc-50 active:scale-95 transition-all"
                    >
                        <div className="w-6 h-6 text-danger [&>svg]:w-full [&>svg]:h-full">
                            {isFavourite ? <IconFavoriteFilled /> : <IconFavorite />}
                        </div>
                    </button>
                </div>

                {/* Dish Name */}
                <h1 className="mt-6 text-heading-1 text-subtle-dark">
                    {recipe.name}
                </h1>

                {/* Tags */}
                {recipe.recipe_tags.length > 0 && (
                    <div className="mt-4 grid grid-cols-4 gap-2">
                        {recipe.recipe_tags.map(({ tag }) => (
                            <Chip
                                key={tag.id}
                                label={tag.name}
                                active={false}
                                className="w-full justify-center pointer-events-none"
                            />
                        ))}
                    </div>
                )}

                {/* Macros */}
                <div className="mt-8">
                    {/* Spec says "Below tags", gap 8px? Spec says mt-2 in HTML snippet. I'll stick to mt-8 to separate sections visually or mt-4 if tags exist. */}
                    <MacrosBar
                        variant="small"
                        {...macros}
                        className="w-full"
                    />
                </div>

                {/* Ingredients */}
                <div className="mt-6">
                    <h3 className="text-body-l text-dark mb-2">Ingredients</h3>
                    <div>
                        {recipe.recipe_ingredients.length > 0 ? (
                            recipe.recipe_ingredients.map((ri, index) => (
                                <div
                                    key={ri.id || index}
                                    className="flex justify-between py-3 border-b border-border last:border-0"
                                >
                                    <span className="text-body text-dark">{ri.ingredient?.name}</span>
                                    <span className="text-body-s text-subtle-dark">
                                        {ri.quantity_grams} gms
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-body-s text-subtle-dark py-2">No ingredients added.</p>
                        )}
                    </div>
                </div>

                {/* Description */}
                {recipe.description && (
                    <div className="mt-6 prose prose-sm max-w-none text-dark">
                        <div dangerouslySetInnerHTML={{ __html: recipe.description }} />
                    </div>
                )}
            </div>

            {/* Bottom Action Bar */}
            <BottomActionBar
                onDelete={() => setIsDeleteDialogOpen(true)}
                onEdit={() => router.push(`/recipes/${id}/edit`)}
                editLabel="Edit details"
            />

            {/* Delete Confirmation */}
            <ConfirmationDialog
                open={isDeleteDialogOpen}
                title="Delete dish?"
                description="This will permanently delete this dish and all its data."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                variant="danger"
                onConfirm={handleDelete}
                onCancel={() => setIsDeleteDialogOpen(false)}
                isLoading={deleteMutation.isPending}
            />
        </div>
    )
}
