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

    return (
        <UI1MealSection
            title={title}
            onAdd={onAdd}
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
