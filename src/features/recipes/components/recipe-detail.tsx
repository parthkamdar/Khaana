'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useRecipe, useDeleteRecipe, calculateMacros } from '../'
import { type RecipeWithDetails } from '../types'

interface RecipeDetailProps {
    id: string
}

export function RecipeDetail({ id }: RecipeDetailProps) {
    const router = useRouter()
    const { data: recipe, isLoading, error } = useRecipe(id)
    const deleteMutation = useDeleteRecipe()

    const handleDelete = async () => {
        if (confirm('Delete this recipe?')) {
            await deleteMutation.mutateAsync(id)
            router.push('/recipes')
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <p className="text-zinc-500">Loading...</p>
            </div>
        )
    }

    if (error || !recipe) {
        return (
            <div className="p-4">
                <p className="text-red-500">Failed to load recipe</p>
            </div>
        )
    }

    const macros = calculateMacros(recipe.recipe_ingredients)

    return (
        <div className="min-h-screen pb-20">
            {/* Hero Image */}
            <div className="relative h-64 bg-zinc-200">
                {recipe.image_url ? (
                    <img
                        src={recipe.image_url}
                        alt={recipe.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="flex gap-4">
                            <div className="w-16 h-16 bg-zinc-300 rounded-full" />
                            <div className="w-16 h-16 bg-zinc-300 rounded-lg rotate-45" />
                            <div className="w-16 h-16 bg-zinc-300 rounded" />
                        </div>
                    </div>
                )}

                {/* Back Button */}
                <button
                    onClick={() => router.back()}
                    className="absolute top-4 left-4 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>

                {/* Title Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                    <h1 className="text-2xl font-bold text-white">{recipe.name}</h1>
                    <p className="text-white/80 text-sm mt-1">
                        {macros.calories} Kcal | {Math.round(macros.protein)}g | {Math.round(macros.carbs)}g | {Math.round(macros.fats)}g | {Math.round(macros.fibre)}g
                    </p>
                </div>

                {/* Delete Button */}
                <button
                    onClick={handleDelete}
                    className="absolute bottom-4 right-4 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-red-500"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
            </div>

            {/* Tags */}
            {recipe.recipe_tags.length > 0 && (
                <div className="flex flex-wrap gap-2 p-4">
                    {recipe.recipe_tags.map(({ tag }) => (
                        <span
                            key={tag.id}
                            className="px-3 py-1 bg-zinc-100 rounded-full text-sm text-zinc-700"
                        >
                            {tag.emoji && <span className="mr-1">{tag.emoji}</span>}
                            {tag.name}
                        </span>
                    ))}
                </div>
            )}

            {/* Ingredients Section */}
            <div className="p-4">
                <h2 className="font-semibold mb-3">Ingredients</h2>

                {recipe.recipe_ingredients.length > 0 ? (
                    <>
                        {/* Table Header */}
                        <div className="grid grid-cols-6 gap-2 text-xs font-medium text-zinc-500 pb-2 border-b">
                            <div className="col-span-2">Name</div>
                            <div>Qty</div>
                            <div>Protein</div>
                            <div>Carbs</div>
                            <div>Fats</div>
                        </div>

                        {/* Table Rows */}
                        {recipe.recipe_ingredients.map(({ ingredient, quantity_grams }) => {
                            const multiplier = Number(quantity_grams) / 100
                            return (
                                <div
                                    key={ingredient.id}
                                    className="grid grid-cols-6 gap-2 text-sm py-3 border-b border-zinc-100"
                                >
                                    <div className="col-span-2 font-medium">{ingredient.name}</div>
                                    <div>{Number(quantity_grams)}</div>
                                    <div>{Math.round((ingredient.protein_per_100g ?? 0) * multiplier)}</div>
                                    <div>{Math.round((ingredient.carbs_per_100g ?? 0) * multiplier)}</div>
                                    <div>{Math.round((ingredient.fats_per_100g ?? 0) * multiplier)}</div>
                                </div>
                            )
                        })}
                    </>
                ) : (
                    <p className="text-zinc-500 text-sm">No ingredients added</p>
                )}

                {/* Add Ingredients Button */}
                <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 rounded-full"
                    onClick={() => router.push(`/recipes/${id}/edit`)}
                >
                    <span className="mr-1">+</span> Add ingredients
                </Button>
            </div>

            {/* Description Section */}
            <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold">Recipe description</h2>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/recipes/${id}/edit`)}
                    >
                        Edit
                    </Button>
                </div>

                {recipe.description ? (
                    <div
                        className="prose prose-sm max-w-none bg-zinc-50 rounded-lg p-4"
                        dangerouslySetInnerHTML={{ __html: recipe.description }}
                    />
                ) : (
                    <p className="text-zinc-500 text-sm bg-zinc-50 rounded-lg p-4">
                        No description added
                    </p>
                )}
            </div>
        </div>
    )
}
