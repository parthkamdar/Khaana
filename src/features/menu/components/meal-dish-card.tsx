'use client'

import { DishCard } from '@/components/ui1/dish-card'
import { type SlotDish } from '../types'

interface MealDishCardProps {
    mealDishId: string
    recipe: SlotDish
    onRemove: (id: string) => void
}

export function MealDishCard({ mealDishId, recipe, onRemove }: MealDishCardProps) {
    return (
        <DishCard
            variant="meal-plan"
            name={recipe.name}
            imageUrl={recipe.image_url ?? undefined}
            onRemove={() => onRemove(mealDishId)}
        />
    )
}
