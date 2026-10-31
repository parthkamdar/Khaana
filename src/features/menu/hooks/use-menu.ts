import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { startOfWeek, format, subWeeks } from 'date-fns'
import { createClient } from '@/lib/supabase/client'
import { type WeeklyPlanWithSlots, type MealType, type DayValue } from '../types'

export const menuKeys = {
    all: ['menu'] as const,
    week: (weekStart: string) => [...menuKeys.all, 'week', weekStart] as const,
}

const PLAN_SELECT_QUERY = `
    *,
    meal_slots (
        *,
        meal_components (
            id,
            position,
            quantity_text,
            dish:dishes (
                id,
                name,
                image_url
            )
        )
    )
` as const

export function getCurrentWeekStart(): string {
    const monday = startOfWeek(new Date(), { weekStartsOn: 1 })
    return format(monday, 'yyyy-MM-dd')
}

async function fetchPlan(weekStart: string): Promise<WeeklyPlanWithSlots | null> {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { data: profile } = await supabase
        .from('users')
        .select('household_id')
        .eq('id', user.id)
        .single()

    if (!profile?.household_id) throw new Error('No household')

    const { data: plan, error } = await supabase
        .from('weekly_plans')
        .select(PLAN_SELECT_QUERY)
        .eq('household_id', profile.household_id)
        .eq('week_start', weekStart)
        .maybeSingle()

    if (error) throw error
    return plan as WeeklyPlanWithSlots | null
}

export function useWeeklyPlan(weekStart: string) {
    return useQuery({
        queryKey: menuKeys.week(weekStart),
        queryFn: () => fetchPlan(weekStart),
    })
}

/**
 * Creates a plan for `weekStart`. If the previous week has a plan, its slots and
 * components are copied forward — the app never shows a blank cold-start week.
 * See wireframe 1d: "Cold start and the seed picker are gone."
 */
export function useGetOrCreateWeeklyPlan() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (weekStart: string) => {
            const existing = await fetchPlan(weekStart)
            if (existing) return existing

            const supabase = createClient()
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('Not authenticated')

            const { data: profile } = await supabase
                .from('users')
                .select('household_id')
                .eq('id', user.id)
                .single()

            if (!profile?.household_id) throw new Error('No household')

            const { data: newPlan, error: planError } = await supabase
                .from('weekly_plans')
                .insert({ household_id: profile.household_id, week_start: weekStart })
                .select()
                .single()

            if (planError) throw planError

            const previousWeekStart = format(subWeeks(new Date(weekStart), 1), 'yyyy-MM-dd')
            const sourcePlan = await fetchPlan(previousWeekStart)

            if (sourcePlan) {
                for (const slot of sourcePlan.meal_slots) {
                    if (slot.meal_components.length === 0) continue

                    const { data: newSlot, error: slotError } = await supabase
                        .from('meal_slots')
                        .insert({ weekly_plan_id: newPlan.id, day: slot.day, meal_type: slot.meal_type })
                        .select('id')
                        .single()

                    if (slotError) throw slotError

                    const { error: componentsError } = await supabase
                        .from('meal_components')
                        .insert(
                            slot.meal_components.map((c) => ({
                                meal_slot_id: newSlot.id,
                                dish_id: c.dish.id,
                                quantity_text: c.quantity_text,
                                position: c.position,
                            }))
                        )

                    if (componentsError) throw componentsError
                }
            }

            const plan = await fetchPlan(weekStart)
            if (!plan) throw new Error('Failed to load plan after creation')
            return plan
        },
        onSuccess: (data, weekStart) => {
            queryClient.setQueryData(menuKeys.week(weekStart), data)
            queryClient.invalidateQueries({ queryKey: menuKeys.week(weekStart) })
        },
    })
}

export function useAddDishToSlot() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({
            planId,
            weekStart,
            day,
            mealType,
            dishId,
        }: {
            planId: string
            weekStart: string
            day: DayValue
            mealType: MealType
            dishId: string
        }) => {
            const supabase = createClient()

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
                    .insert({ weekly_plan_id: planId, day, meal_type: mealType })
                    .select('id')
                    .single()

                if (slotError) throw slotError
                slot = newSlot
            }

            const { data: components } = await supabase
                .from('meal_components')
                .select('position')
                .eq('meal_slot_id', slot.id)
                .order('position', { ascending: false })
                .limit(1)

            const nextPosition = components && components.length > 0 ? components[0].position + 1 : 1

            const { error } = await supabase
                .from('meal_components')
                .insert({ meal_slot_id: slot.id, dish_id: dishId, position: nextPosition })

            if (error) throw error

            return { weekStart }
        },
        onSuccess: ({ weekStart }) => {
            queryClient.invalidateQueries({ queryKey: menuKeys.week(weekStart) })
        },
    })
}

export function useUpdateComponentQuantity() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({
            mealComponentId,
            quantityText,
        }: {
            mealComponentId: string
            quantityText: string | null
            weekStart: string
        }) => {
            const supabase = createClient()
            const { error } = await supabase
                .from('meal_components')
                .update({ quantity_text: quantityText })
                .eq('id', mealComponentId)
            if (error) throw error
        },
        onSuccess: (_, { weekStart }) => {
            queryClient.invalidateQueries({ queryKey: menuKeys.week(weekStart) })
        },
    })
}

export function useRemoveDishFromSlot() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ mealComponentId }: { mealComponentId: string; weekStart: string }) => {
            const supabase = createClient()
            const { error } = await supabase.from('meal_components').delete().eq('id', mealComponentId)
            if (error) throw error
        },
        onSuccess: (_, { weekStart }) => {
            queryClient.invalidateQueries({ queryKey: menuKeys.week(weekStart) })
        },
    })
}
