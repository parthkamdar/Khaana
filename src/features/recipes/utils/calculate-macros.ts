import { type Macros } from '../types'

// Minimal interface required for macro calculation
interface IngredientForMacros {
    quantity_grams: number
    ingredient: {
        protein_per_100g: number | null
        carbs_per_100g: number | null
        fats_per_100g: number | null
        fibre_per_100g: number | null
    }
}

export function calculateMacros(ingredients: IngredientForMacros[]): Macros {
    const macros = ingredients.reduce(
        (acc, { ingredient, quantity_grams }) => {
            const multiplier = Number(quantity_grams) / 100
            return {
                protein: acc.protein + (ingredient.protein_per_100g ?? 0) * multiplier,
                carbs: acc.carbs + (ingredient.carbs_per_100g ?? 0) * multiplier,
                fats: acc.fats + (ingredient.fats_per_100g ?? 0) * multiplier,
                fibre: acc.fibre + (ingredient.fibre_per_100g ?? 0) * multiplier,
            }
        },
        { protein: 0, carbs: 0, fats: 0, fibre: 0 }
    )

    return {
        ...macros,
        calories: Math.round(macros.protein * 4 + macros.carbs * 4 + macros.fats * 9),
    }
}

export function formatMacroValue(value: number): string {
    return Math.round(value).toString() + 'g'
}
