'use client'

import React, { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useRecipes } from '../hooks/use-recipes'
import { TagFilter } from './tag-filter'
import { RecipeCard } from './recipe-card'

export function RecipeList() {
    const router = useRouter()
    const [search, setSearch] = useState('')
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])

    const { data: recipes, isLoading, error } = useRecipes()

    const filteredRecipes = useMemo(() => {
        if (!recipes) return []

        return recipes.filter((recipe) => {
            const matchesSearch = recipe.name
                .toLowerCase()
                .includes(search.toLowerCase())

            const matchesTags =
                selectedTagIds.length === 0 ||
                recipe.recipe_tags.some((rt) => selectedTagIds.includes(rt.tag.id))

            return matchesSearch && matchesTags
        })
    }, [recipes, search, selectedTagIds])

    const handleTagToggle = (tagId: string) => {
        setSelectedTagIds((prev) =>
            prev.includes(tagId)
                ? prev.filter((id) => id !== tagId)
                : [...prev, tagId]
        )
    }

    if (error) {
        return (
            <div className="p-4">
                <p className="text-red-500">Failed to load recipes</p>
            </div>
        )
    }

    function renderRecipeGrid(): React.ReactNode {
        if (isLoading) {
            return <p className="text-zinc-500">Loading...</p>
        }

        if (filteredRecipes.length === 0) {
            return (
                <div className="text-center py-12">
                    <p className="text-zinc-500">
                        {recipes?.length === 0
                            ? 'No dishes yet. Add your first recipe!'
                            : 'No dishes match your filters'}
                    </p>
                </div>
            )
        }

        return (
            <div className="grid grid-cols-2 gap-3">
                {filteredRecipes.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4">
                <h1 className="text-xl font-semibold">Dishes</h1>
                <Button
                    onClick={() => router.push('/recipes/new')}
                    size="sm"
                    className="rounded-full"
                >
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                </Button>
            </div>

            <div className="px-4 pb-3">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                    <Input
                        placeholder="Search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 bg-zinc-100 border-0"
                    />
                </div>
            </div>

            <div className="px-4 pb-4">
                <TagFilter
                    selectedTagIds={selectedTagIds}
                    onTagToggle={handleTagToggle}
                />
            </div>

            <div className="flex-1 overflow-auto px-4 pb-4">
                {renderRecipeGrid()}
            </div>
        </div>
    )
}
