'use client'

import { DishCard } from '@/components/ui1/dish-card'
import { type RecipeWithMacros } from '../types'

interface MealDishCardProps {
    mealDishId: string
    recipe: RecipeWithMacros
    onRemove: (id: string) => void
}

export function MealDishCard({ mealDishId, recipe, onRemove }: MealDishCardProps) {
    return (
        <DishCard
            variant="meal-plan"
            name={recipe.name}
            imageUrl={recipe.image_url ?? undefined}
            macros={{
                protein: recipe.protein_total ?? 0,
                carbs: recipe.carbs_total ?? 0,
                fats: recipe.fats_total ?? 0,
                fibre: recipe.fibre_total ?? 0,
            }}
            onRemove={() => onRemove(mealDishId)}
        />
    )
}
