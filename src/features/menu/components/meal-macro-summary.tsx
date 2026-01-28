'use client'

import { type MealSlotWithDishes } from '../types'
import { calculateMacros } from '@/features/recipes'

interface MealMacroSummaryProps {
    slot: MealSlotWithDishes | undefined
}

export function MealMacroSummary({ slot }: MealMacroSummaryProps) {
    const totals = { calories: 0, protein: 0, carbs: 0, fats: 0, fibre: 0 }

    if (slot?.meal_dishes) {
        slot.meal_dishes.forEach(({ recipe }) => {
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
            totals.calories += macros.calories
            totals.protein += macros.protein
            totals.carbs += macros.carbs
            totals.fats += macros.fats
            totals.fibre += macros.fibre
        })
    }

    return (
        <div className="grid grid-cols-5 gap-2 text-xs bg-purple-50 rounded-lg p-2 mb-3">
            <div>
                <p className="text-purple-600 font-medium">Calories</p>
                <p className="font-semibold">{Math.round(totals.calories)} Kcal</p>
            </div>
            <div>
                <p className="text-purple-600 font-medium">Proteins</p>
                <p className="font-semibold">{Math.round(totals.protein)}g</p>
            </div>
            <div>
                <p className="text-purple-600 font-medium">Carbs</p>
                <p className="font-semibold">{Math.round(totals.carbs)}g</p>
            </div>
            <div>
                <p className="text-purple-600 font-medium">Fats</p>
                <p className="font-semibold">{Math.round(totals.fats)}g</p>
            </div>
            <div>
                <p className="text-purple-600 font-medium">Fibre</p>
                <p className="font-semibold">{Math.round(totals.fibre)}g</p>
            </div>
        </div>
    )
}
