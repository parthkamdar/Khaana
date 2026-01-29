'use client'

import { X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { calculateMacros } from '@/features/recipes'
import { type RecipeWithMacros } from '../types'

interface MealDishCardProps {
    mealDishId: string
    recipe: RecipeWithMacros
    onRemove: (id: string) => void
}

export function MealDishCard({ mealDishId, recipe, onRemove }: MealDishCardProps) {
    const router = useRouter()

    const macros = calculateMacros(recipe.recipe_ingredients)

    return (
        <div className="flex gap-3 bg-zinc-50 rounded-xl p-3 mb-2">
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

            <button
                onClick={() => onRemove(mealDishId)}
                className="self-start p-1 text-zinc-400 hover:text-zinc-600"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    )
}
