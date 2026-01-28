import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { startOfWeek, format } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { type WeeklyPlanWithSlots, type MealType, type DayValue } from '../types'

export const menuKeys = {
    all: ['menu'] as const,
    week: (weekStart: string) => [...menuKeys.all, 'week', weekStart] as const,
}

// Get Monday of current week
export function getCurrentWeekStart(): string {
    const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
    return format(monday, 'yyyy-MM-dd')
}

export function useWeeklyPlan() {
    const weekStart = getCurrentWeekStart()

    return useQuery({
        queryKey: menuKeys.week(weekStart),
        queryFn: async () => {
            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const { data: profile } = await supabase
                .from('users')
                .select('household_id')
                .eq('id', user.id)
                .single()

            if (!profile?.household_id) throw new Error('No household')

            // Try to get existing plan
            let { data: plan, error } = await supabase
                .from('weekly_plans')
                .select(`
          *,
          meal_slots (
            *,
            meal_dishes (
              id,
              position,
              recipe:recipes (
                id,
                name,
                image_url,
                recipe_ingredients (
                  quantity_grams,
                  ingredient:ingredients (
                    protein_per_100g,
                    carbs_per_100g,
                    fats_per_100g,
                    fibre_per_100g
                  )
                )
              )
            )
          )
        `)
                .eq('household_id', profile.household_id)
                .eq('week_start', weekStart)
                .single()

            // Create plan if it doesn't exist
            if (error?.code === 'PGRST116') {
                const { data: newPlan, error: createError } = await supabase
                    .from('weekly_plans')
                    .insert({
                        household_id: profile.household_id,
                        week_start: weekStart,
                    })
                    .select(`
            *,
            meal_slots (
              *,
              meal_dishes (
                id,
                position,
                recipe:recipes (
                  id,
                  name,
                  image_url,
                  recipe_ingredients (
                    quantity_grams,
                    ingredient:ingredients (
                      protein_per_100g,
                      carbs_per_100g,
                      fats_per_100g,
                      fibre_per_100g
                    )
                  )
                )
              )
            )
          `)
                    .single()

                if (createError) throw createError
                plan = newPlan
            } else if (error) {
                throw error
            }

            return plan as WeeklyPlanWithSlots
        },
    })
}

export function useAddDishToSlot() {
    const queryClient = useQueryClient()
    const weekStart = getCurrentWeekStart()

    return useMutation({
        mutationFn: async ({
            planId,
            day,
            mealType,
            recipeId,
        }: {
            planId: string
            day: DayValue
            mealType: MealType
            recipeId: string
        }) => {
            const supabase = createClient()

            // Get or create meal slot
            let { data: slot } = await supabase
                .from('meal_slots')
                .select('id')
                .eq('weekly_plan_id', planId)
                .eq('day', day)
                .eq('meal_type', mealType)
                .single()

            if (!slot) {
                const { data: newSlot, error: slotError } = await supabase
                    .from('meal_slots')
                    .insert({
                        weekly_plan_id: planId,
                        day,
                        meal_type: mealType,
                    })
                    .select('id')
                    .single()

                if (slotError) throw slotError
                slot = newSlot
            }

            // Get max position
            const { data: dishes } = await supabase
                .from('meal_dishes')
                .select('position')
                .eq('meal_slot_id', slot.id)
                .order('position', { ascending: false })
                .limit(1)

            const nextPosition = dishes && dishes.length > 0 ? dishes[0].position + 1 : 1

            // Add dish
            const { error } = await supabase
                .from('meal_dishes')
                .insert({
                    meal_slot_id: slot.id,
                    recipe_id: recipeId,
                    position: nextPosition,
                })

            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: menuKeys.week(weekStart) })
        },
    })
}

export function useRemoveDishFromSlot() {
    const queryClient = useQueryClient()
    const weekStart = getCurrentWeekStart()

    return useMutation({
        mutationFn: async (mealDishId: string) => {
            const supabase = createClient()
            const { error } = await supabase
                .from('meal_dishes')
                .delete()
                .eq('id', mealDishId)

            if (error) throw error
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: menuKeys.week(weekStart) })
        },
    })
}
