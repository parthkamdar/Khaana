'use client'

import { X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { calculateMacros } from '@/features/recipes'

interface MealDishCardProps {
    mealDishId: string
    recipe: {
        id: string
        name: string
        image_url: string | null
        recipe_ingredients: {
            quantity_grams: number
            ingredient: {
                protein_per_100g: number | null
                carbs_per_100g: number | null
                fats_per_100g: number | null
                fibre_per_100g: number | null
            }
        }[]
    }
    onRemove: (id: string) => void
}

export function MealDishCard({ mealDishId, recipe, onRemove }: MealDishCardProps) {
    const router = useRouter()

    const ingredients = recipe.recipe_ingredients.map((ri) => ({
        quantity_grams: ri.quantity_grams,
        ingredient: {
            id: '',
            name: '',
            protein_per_100g: ri.ingredient.protein_per_100g,
            carbs_per_100g: ri.ingredient.carbs_per_100g,
            fats_per_100g: ri.ingredient.fats_per_100g,
            fibre_per_100g: ri.ingredient.fibre_per_100g,
        },
    }))
    const macros = calculateMacros(ingredients)

    return (
        <div className="flex gap-3 bg-zinc-50 rounded-xl p-3 mb-2">
            {/* Image */}
            <div className="w-20 h-20 bg-zinc-200 rounded-lg flex-shrink-0 overflow-hidden">
                {recipe.image_url ? (
                    <img
                        src={recipe.image_url}
                        alt={recipe.name}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <div className="flex gap-1">
                            <div className="w-4 h-4 bg-zinc-300 rounded-full" />
                            <div className="w-4 h-4 bg-zinc-300 rounded-lg rotate-45" />
                        </div>
                    </div>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-sm truncate">{recipe.name}</h4>
                <p className="text-xs text-zinc-500 mt-0.5">
                    {macros.calories} Kcal | {Math.round(macros.protein)}g | {Math.round(macros.carbs)}g | {Math.round(macros.fats)}g | {Math.round(macros.fibre)}g
                </p>
                <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 h-7 text-xs rounded-full"
                    onClick={() => router.push(`/recipes/${recipe.id}`)}
                >
                    View recipe
                </Button>
            </div>

            {/* Remove Button */}
            <button
                onClick={() => onRemove(mealDishId)}
                className="self-start p-1 text-zinc-400 hover:text-zinc-600"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    )
}
