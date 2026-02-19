'use client'

import { useState, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import {
    useRecipes,
    useToggleFavorite,
    type RecipeSummary
} from '@/features/recipes'
import { useTags } from '@/features/recipes/hooks/use-tags'
import { useAddDishToSlot } from '../hooks/use-menu'
import { type DayValue, type MealType } from '../types'

import { BottomSheet } from '@/components/ui1/bottom-sheet'
import { SearchInput } from '@/components/ui1/search-input'
import { IconButton } from '@/components/ui1/icon-button'
import { SortMenu, type SortOption } from '@/components/ui1/sort-menu'
import { Chip } from '@/components/ui1/chip'
import { DishCard } from '@/components/ui1/dish-card'
import { IconSort } from '@/components/ui1/icons'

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
    // 1. State
    const [search, setSearch] = useState('')
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
    const [sortOption, setSortOption] = useState<SortOption>('alphabetical')
    const [isSortMenuOpen, setIsSortMenuOpen] = useState(false)
    const sortAnchorRef = useRef<HTMLButtonElement>(null)

    // 2. Data
    const { data: recipes, isLoading: isLoadingRecipes } = useRecipes()
    const { data: tags, isLoading: isLoadingTags } = useTags()

    // Mutations
    const addMutation = useAddDishToSlot()
    const toggleFavoriteMutation = useToggleFavorite()

    // 3. Derived Helpers
    const mostLovedTag = useMemo(() =>
        tags?.find(t => t.name.toLowerCase() === 'most loved'),
        [tags])

    // 4. Filtering & Sorting
    const filteredRecipes = useMemo(() => {
        if (!recipes) return []

        let result = recipes.filter((recipe) => {
            // Search
            const matchesSearch = recipe.name.toLowerCase().includes(search.toLowerCase())

            // Tags (OR logic)
            const matchesTags = selectedTagIds.length === 0 ||
                recipe.recipe_tags.some(rt => selectedTagIds.includes(rt.tag.id))

            return matchesSearch && matchesTags
        })

        // Sort
        result = [...result].sort((a, b) => {
            switch (sortOption) {
                case 'alphabetical':
                    return a.name.localeCompare(b.name)
                case 'protein':
                    return (b.protein_total ?? 0) - (a.protein_total ?? 0)
                case 'recent':
                    // last_made_at desc (nulls last)
                    if (!a.last_made_at && !b.last_made_at) return 0
                    if (!a.last_made_at) return 1
                    if (!b.last_made_at) return -1
                    return new Date(b.last_made_at).getTime() - new Date(a.last_made_at).getTime()
                default:
                    return 0
            }
        })

        return result
    }, [recipes, search, selectedTagIds, sortOption])


    // 5. Handlers
    const handleAddDish = async (recipeId: string) => {
        await addMutation.mutateAsync({
            planId,
            day,
            mealType,
            recipeId,
        })
        onOpenChange(false)
        setSearch('')
        setSelectedTagIds([])
    }

    const handleToggleFavorite = (recipe: RecipeSummary) => {
        if (!mostLovedTag) return

        const isFavorite = recipe.recipe_tags.some(rt => rt.tag.id === mostLovedTag.id)

        toggleFavoriteMutation.mutate({
            recipeId: recipe.id,
            tagId: mostLovedTag.id,
            isFavorite
        })
    }

    const handleTagToggle = (tagId: string) => {
        setSelectedTagIds(prev => {
            if (prev.includes(tagId)) {
                return prev.filter(id => id !== tagId)
            }
            return [...prev, tagId]
        })
    }

    const handleClearTags = () => {
        setSelectedTagIds([])
    }

    return (
        <BottomSheet
            open={open}
            onClose={() => onOpenChange(false)}
            showCloseButton={false}
        >
            <div className="flex flex-col h-[80vh]">
                {/* Header Section */}
                <div className="flex flex-col gap-4 pb-4">
                    {/* Search Row */}
                    <div className="flex flex-row items-center gap-2">
                        <SearchInput
                            value={search}
                            onChange={setSearch}
                            placeholder="Find your dishes"
                            className="flex-1"
                        />
                        <IconButton
                            ref={sortAnchorRef}
                            icon={<IconSort className="w-6 h-6" />}
                            ariaLabel="Sort dishes"
                            onClick={() => setIsSortMenuOpen(true)}
                        />
                        <SortMenu
                            open={isSortMenuOpen}
                            onClose={() => setIsSortMenuOpen(false)}
                            onSelect={setSortOption}
                            anchorRef={sortAnchorRef}
                        />
                    </div>

                    {/* Tags Row */}
                    <div className="flex flex-row gap-2 overflow-x-auto scrollbar-hide py-1">
                        <Chip
                            label="All"
                            active={selectedTagIds.length === 0}
                            onClick={handleClearTags}
                            className="shrink-0"
                        />
                        {tags?.map(tag => (
                            <Chip
                                key={tag.id}
                                label={tag.name}
                                active={selectedTagIds.includes(tag.id)}
                                onClick={() => handleTagToggle(tag.id)}
                                className="shrink-0"
                            />
                        ))}
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px w-full bg-border shrink-0" />

                {/* Dish List */}
                <div className="flex-1 overflow-y-auto pt-6 -mx-4 px-4 pb-12">
                    {isLoadingRecipes ? (
                        <div className="text-center text-subtle-dark py-8">Loading dishes...</div>
                    ) : filteredRecipes.length > 0 ? (
                        <div className="flex flex-col gap-6">
                            {filteredRecipes.map(recipe => {
                                const isFavourite = mostLovedTag
                                    ? recipe.recipe_tags.some(rt => rt.tag.id === mostLovedTag.id)
                                    : false

                                return (
                                    <DishCard
                                        key={recipe.id}
                                        variant="dish-list"
                                        name={recipe.name}
                                        imageUrl={recipe.image_url ?? undefined}
                                        description={recipe.description ? recipe.description.replace(/<[^>]*>?/gm, '').slice(0, 50) + (recipe.description.length > 50 ? '...' : '') : undefined}
                                        lastMadeAt={recipe.last_made_at ? new Date(recipe.last_made_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }) : undefined}
                                        macros={{
                                            protein: recipe.protein_total ?? 0,
                                            carbs: recipe.carbs_total ?? 0,
                                            fats: recipe.fats_total ?? 0,
                                            fibre: recipe.fibre_total ?? 0
                                        }}
                                        isFavourite={isFavourite}
                                        onFavouriteToggle={() => handleToggleFavorite(recipe)}
                                        onClick={() => handleAddDish(recipe.id)}
                                    />
                                )
                            })}
                        </div>
                    ) : (
                        <div className="text-center text-subtle-dark py-8">
                            No dishes found.
                        </div>
                    )}
                </div>
            </div>
        </BottomSheet>
    )
}
