'use client'

import { MealSection as UI1MealSection } from '@/components/ui1/meal-section'
import { EmptyState } from '@/components/ui1/empty-state'
import { type MealSlotWithDishes } from '../types'
import { MealDishCard } from './meal-dish-card'

interface MealSectionProps {
    title: 'Lunch' | 'Dinner'
    slot: MealSlotWithDishes | undefined
    onAdd: () => void
    onRemoveDish: (mealDishId: string) => void
}

export function MealSection({ title, slot, onAdd, onRemoveDish }: MealSectionProps) {
    const dishes = slot?.meal_dishes ?? []

    // Calculate total macros
    const macros = dishes.reduce(
        (acc, dish) => ({
            calories: acc.calories + (dish.recipe.calories ?? 0),
            protein: acc.protein + (dish.recipe.protein_total ?? 0),
            carbs: acc.carbs + (dish.recipe.carbs_total ?? 0),
            fibre: acc.fibre + (dish.recipe.fibre_total ?? 0),
            fats: acc.fats + (dish.recipe.fats_total ?? 0),
        }),
        { calories: 0, protein: 0, carbs: 0, fibre: 0, fats: 0 }
    )

    const addButtonSize = title === 'Lunch' ? 'large' : 'small'

    return (
        <UI1MealSection
            title={title}
            macros={macros}
            onAdd={onAdd}
            addButtonSize={addButtonSize}
        >
            {dishes.length > 0 ? (
                dishes
                    .sort((a, b) => a.position - b.position)
                    .map((dish) => (
                        <MealDishCard
                            key={dish.id}
                            mealDishId={dish.id}
                            recipe={dish.recipe}
                            onRemove={onRemoveDish}
                        />
                    ))
            ) : (
                <EmptyState variant={title.toLowerCase() as 'lunch' | 'dinner'} />
            )}
        </UI1MealSection>
    )
}
