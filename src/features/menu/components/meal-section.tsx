'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { type MealSlotWithDishes, type MealType } from '../types'
import { MealMacroSummary } from './meal-macro-summary'
import { MealDishCard } from './meal-dish-card'

interface MealSectionProps {
    title: string
    slot: MealSlotWithDishes | undefined
    onAddDish: () => void
    onRemoveDish: (mealDishId: string) => void
}

export function MealSection({ title, slot, onAddDish, onRemoveDish }: MealSectionProps) {
    const dishes = slot?.meal_dishes ?? []

    return (
        <div className="mb-6">
            <h3 className="font-semibold mb-2">{title}</h3>

            <MealMacroSummary slot={slot} />

            {dishes
                .sort((a, b) => a.position - b.position)
                .map((dish) => (
                    <MealDishCard
                        key={dish.id}
                        mealDishId={dish.id}
                        recipe={dish.recipe}
                        onRemove={onRemoveDish}
                    />
                ))}

            <Button
                variant="outline"
                size="sm"
                className="rounded-full mt-2"
                onClick={onAddDish}
            >
                <Plus className="w-4 h-4 mr-1" />
                Add a dish
            </Button>
        </div>
    )
}
