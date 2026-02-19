'use client'

import { useState, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'

import { useRecipes, useToggleFavorite } from '../hooks/use-recipes'
import { type RecipeSummary } from '../types'
import { useTags } from '../hooks/use-tags'
import { stripHtml } from '../utils/string-utils'

import { PageHeader } from '@/components/ui1/page-header'
import { SearchInput } from '@/components/ui1/search-input'
import { IconButton } from '@/components/ui1/icon-button'
import { IconSort } from '@/components/ui1/icons'
import { SortMenu, type SortOption } from '@/components/ui1/sort-menu'
import { Chip } from '@/components/ui1/chip'
import { DishCard } from '@/components/ui1/dish-card'

export function RecipeList() {
    const router = useRouter()

    // State
    const [search, setSearch] = useState('')
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
    const [sortOption, setSortOption] = useState<SortOption>('alphabetical')
    const [isSortMenuOpen, setIsSortMenuOpen] = useState(false)
    const sortAnchorRef = useRef<HTMLButtonElement>(null)

    // Data
    const { data: recipes, isLoading: isLoadingRecipes } = useRecipes()
    const { data: tags, isLoading: isLoadingTags } = useTags()
    const toggleFavoriteMutation = useToggleFavorite()

    // Derived helpers
    const mostLovedTag = useMemo(() =>
        tags?.find(t => t.name.toLowerCase() === 'most loved'),
        [tags])

    // Filtering & Sorting
    const filteredRecipes = useMemo(() => {
        if (!recipes) return []

        let result = recipes.filter((recipe) => {
            // Search
            const matchesSearch = recipe.name.toLowerCase().includes(search.toLowerCase())

            // Tags (OR logic)
            // If tags selected, recipe must have at least one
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

    // Handlers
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
        <div className="flex flex-col min-h-screen">
            <PageHeader
                title="Dishes"
                onAdd={() => router.push('/recipes/new')}
            />

            <div className="mt-9 flex flex-col gap-6">
                {/* Search & Filter Row */}
                <div className="flex flex-col gap-4">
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

                    {/* Chips Row */}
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

                {/* Dish Grid */}
                <div>
                    {isLoadingRecipes ? (
                        <div className="text-center text-subtle-dark py-12">Loading dishes...</div>
                    ) : filteredRecipes.length > 0 ? (
                        <div className="flex flex-col gap-6">
                            {filteredRecipes.map(recipe => {
                                const isFavourite = mostLovedTag
                                    ? recipe.recipe_tags.some(rt => rt.tag.id === mostLovedTag.id)
                                    : false

                                // Calculate macros on the fly or use pre-calculated totals
                                // Schema has totals, types has totals.
                                // We can just map them.
                                const macros = {
                                    protein: recipe.protein_total ?? 0,
                                    carbs: recipe.carbs_total ?? 0,
                                    fats: recipe.fats_total ?? 0,
                                    fibre: recipe.fibre_total ?? 0
                                }

                                return (
                                    <DishCard
                                        key={recipe.id}
                                        variant="dish-list"
                                        name={recipe.name}
                                        imageUrl={recipe.image_url ?? undefined}
                                        description={recipe.description ? stripHtml(recipe.description).slice(0, 50) + (stripHtml(recipe.description).length > 50 ? '...' : '') : undefined}
                                        lastMadeAt={recipe.last_made_at ? new Date(recipe.last_made_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : undefined}
                                        macros={macros}
                                        isFavourite={isFavourite}
                                        onFavouriteToggle={() => handleToggleFavorite(recipe)}
                                        onClick={() => router.push(`/recipes/${recipe.id}`)}
                                    />
                                )
                            })}
                        </div>
                    ) : (
                        <div className="text-center text-subtle-dark py-12">
                            {recipes?.length === 0
                                ? 'No dishes yet. Add your first recipe!'
                                : 'No dishes match your filters'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
