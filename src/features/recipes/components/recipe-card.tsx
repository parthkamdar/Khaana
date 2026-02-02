'use client'

import Link from 'next/link'
import Image from 'next/image'
import { type RecipeSummary } from '../types'

interface RecipeCardProps {
    recipe: RecipeSummary
}

export function RecipeCard({ recipe }: RecipeCardProps) {
    const macros = {
        protein: recipe.protein_total ?? 0,
        carbs: recipe.carbs_total ?? 0,
        fats: recipe.fats_total ?? 0,
        fibre: recipe.fibre_total ?? 0,
        calories: recipe.calories ?? 0,
    }

    return (
        <Link href={`/recipes/${recipe.id}`} className="block">
            <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="aspect-[4/3] bg-zinc-100 relative">
                    {recipe.image_url ? (
                        <Image
                            src={recipe.image_url}
                            alt={recipe.name}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <div className="flex gap-2">
                                <div className="w-8 h-8 bg-zinc-200 rounded-full" />
                                <div className="w-8 h-8 bg-zinc-200 rounded-lg rotate-45" />
                                <div className="w-8 h-8 bg-zinc-200 rounded" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-3">
                    <h3 className="font-semibold text-zinc-900 truncate">{recipe.name}</h3>

                    <p className="text-xs text-zinc-500 mt-1">
                        {macros.calories} Kcal | {Math.round(macros.protein)}g | {Math.round(macros.carbs)}g | {Math.round(macros.fats)}g | {Math.round(macros.fibre)}g
                    </p>

                    {recipe.description && (
                        <p className="text-sm text-zinc-600 mt-2 line-clamp-2">
                            {recipe.description.replace(/<[^>]*>/g, '')}
                        </p>
                    )}
                </div>
            </div>
        </Link>
    )
}
