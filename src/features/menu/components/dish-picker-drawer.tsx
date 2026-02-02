'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Plus } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useRecipes, TagFilter, type RecipeSummary } from '@/features/recipes'
import { useAddDishToSlot } from '../hooks/use-menu'
import { type DayValue, type MealType, DAYS } from '../types'

interface DishPickerDrawerProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    planId: string
    day: DayValue
    mealType: MealType
}

export function DishPickerDrawer({
    open,
    onOpenChange,
    planId,
    day,
    mealType,
}: DishPickerDrawerProps) {
    const router = useRouter()
    const [search, setSearch] = useState('')
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])

    const { data: recipes, isLoading } = useRecipes()
    const addMutation = useAddDishToSlot()

    const filteredRecipes = useMemo(() => {
        if (!recipes) return []

        return recipes
            .filter((recipe) => {
                const matchesSearch = recipe.name
                    .toLowerCase()
                    .includes(search.toLowerCase())

                const matchesTags =
                    selectedTagIds.length === 0 ||
                    recipe.recipe_tags.some((rt) => selectedTagIds.includes(rt.tag.id))

                return matchesSearch && matchesTags
            })
            .sort((a, b) => a.name.localeCompare(b.name))
    }, [recipes, search, selectedTagIds])

    const handleSelectRecipe = async (recipeId: string) => {
        await addMutation.mutateAsync({
            planId,
            day,
            mealType,
            recipeId,
        })
        onOpenChange(false)
    }

    const handleTagToggle = (tagId: string) => {
        setSelectedTagIds((prev) =>
            prev.includes(tagId)
                ? prev.filter((id) => id !== tagId)
                : [...prev, tagId]
        )
    }

    const handleAddNew = () => {
        onOpenChange(false)
        router.push('/recipes/new')
    }

    const dayLabel = DAYS.find((d) => d.value === day)?.label ?? ''

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="bottom" className="h-[85vh] rounded-t-xl">
                <SheetHeader className="text-left pb-4">
                    <SheetTitle>
                        Add dish to {dayLabel} {mealType}
                    </SheetTitle>
                </SheetHeader>


                <div className="flex gap-2 mb-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <Input
                            placeholder="Search Dishes"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-zinc-100 border-0"
                        />
                    </div>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={handleAddNew}
                        className="shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                    </Button>
                </div>


                <div className="mb-4">
                    <TagFilter
                        selectedTagIds={selectedTagIds}
                        onTagToggle={handleTagToggle}
                    />
                </div>


                <div className="overflow-auto h-[calc(100%-180px)] -mx-6 px-6">
                    <RecipeList
                        isLoading={isLoading}
                        recipes={filteredRecipes}
                        hasRecipes={(recipes?.length ?? 0) > 0}
                        isAdding={addMutation.isPending}
                        onSelectRecipe={handleSelectRecipe}
                        onViewRecipe={(recipeId) => {
                            onOpenChange(false)
                            router.push(`/recipes/${recipeId}`)
                        }}
                        onAddNew={handleAddNew}
                    />
                </div>
            </SheetContent>
        </Sheet>
    )
}

interface RecipeListProps {
    isLoading: boolean
    recipes: DishPickerItemProps['recipe'][]
    hasRecipes: boolean
    isAdding: boolean
    onSelectRecipe: (recipeId: string) => void
    onViewRecipe: (recipeId: string) => void
    onAddNew: () => void
}

function RecipeList({
    isLoading,
    recipes,
    hasRecipes,
    isAdding,
    onSelectRecipe,
    onViewRecipe,
    onAddNew,
}: RecipeListProps) {
    if (isLoading) {
        return <p className="text-zinc-500 text-center py-8">Loading...</p>
    }

    if (recipes.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-zinc-500">
                    {hasRecipes
                        ? 'No dishes match your search'
                        : 'No dishes yet. Create your first recipe!'}
                </p>
                <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={onAddNew}
                >
                    <Plus className="w-4 h-4 mr-1" />
                    Add new dish
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-2">
            {recipes.map((recipe) => (
                <DishPickerItem
                    key={recipe.id}
                    recipe={recipe}
                    onSelect={() => onSelectRecipe(recipe.id)}
                    onViewRecipe={() => onViewRecipe(recipe.id)}
                    isAdding={isAdding}
                />
            ))}
        </div>
    )
}

interface DishPickerItemProps {
    recipe: RecipeSummary
    onSelect: () => void
    onViewRecipe: () => void
    isAdding: boolean
}

function DishPickerItem({ recipe, onSelect, onViewRecipe, isAdding }: DishPickerItemProps) {
    const macros = {
        protein: recipe.protein_total ?? 0,
        carbs: recipe.carbs_total ?? 0,
        fats: recipe.fats_total ?? 0,
        fibre: recipe.fibre_total ?? 0,
        calories: recipe.calories ?? 0,
    }

    return (
        <div
            onClick={onSelect}
            className="flex gap-3 bg-zinc-50 rounded-xl p-3 cursor-pointer hover:bg-zinc-100 transition-colors"
        >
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
                    onClick={(e) => {
                        e.stopPropagation()
                        onViewRecipe()
                    }}
                >
                    View recipe
                </Button>
            </div>
        </div>
    )
}
