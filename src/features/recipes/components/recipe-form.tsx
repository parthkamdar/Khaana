'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RichTextEditor } from '@/components/rich-text-editor'
import { TagSelect } from './tag-select'
import { IngredientPicker, type SelectedIngredient } from './ingredient-picker'
import { useCreateRecipe, useUpdateRecipe, useRecipe } from '../hooks/use-recipes'
import { type RecipeWithDetails } from '../types'
import imageCompression from 'browser-image-compression'
import { createClient } from '@/lib/supabase/client'

interface RecipeFormProps {
    recipeId?: string
}

export function RecipeForm({ recipeId }: RecipeFormProps) {
    const router = useRouter()
    const isEditing = !!recipeId

    const { data: existingRecipe, isLoading: isLoadingRecipe } = useRecipe(recipeId ?? '')
    const createMutation = useCreateRecipe()
    const updateMutation = useUpdateRecipe()

    // Form state
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [imageUrl, setImageUrl] = useState<string | null>(null)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
    const [ingredients, setIngredients] = useState<SelectedIngredient[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Populate form when editing
    useEffect(() => {
        if (existingRecipe) {
            setName(existingRecipe.name)
            setDescription(existingRecipe.description ?? '')
            setImageUrl(existingRecipe.image_url)
            setSelectedTagIds(existingRecipe.recipe_tags.map((rt) => rt.tag.id))
            setIngredients(
                existingRecipe.recipe_ingredients.map((ri) => ({
                    ingredient_id: ri.ingredient.id,
                    name: ri.ingredient.name,
                    quantity_grams: Number(ri.quantity_grams),
                }))
            )
        }
    }, [existingRecipe])

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setImageFile(file)
            // Preview
            const reader = new FileReader()
            reader.onload = (e) => setImageUrl(e.target?.result as string)
            reader.readAsDataURL(file)
        }
    }

    const uploadImage = async (recipeId: string): Promise<string | null> => {
        if (!imageFile) return imageUrl

        const supabase = createClient()

        // Compress image
        const compressed = await imageCompression(imageFile, {
            maxSizeMB: 0.5,
            maxWidthOrHeight: 1024,
        })

        const path = `recipes/${recipeId}/${Date.now()}.jpg`
        const { error } = await supabase.storage
            .from('recipe-images')
            .upload(path, compressed)

        if (error) {
            console.error('Image upload failed:', error)
            return null
        }

        const { data } = supabase.storage.from('recipe-images').getPublicUrl(path)
        return data.publicUrl
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            const validIngredients = ingredients.filter(
                (ing) => ing.ingredient_id && ing.quantity_grams > 0
            )

            if (isEditing && recipeId) {
                // Upload image first if changed
                let finalImageUrl = imageUrl
                if (imageFile) {
                    finalImageUrl = await uploadImage(recipeId)
                }

                await updateMutation.mutateAsync({
                    id: recipeId,
                    recipe: {
                        name,
                        description,
                        image_url: finalImageUrl,
                    },
                    ingredients: validIngredients.map((ing) => ({
                        ingredient_id: ing.ingredient_id,
                        quantity_grams: ing.quantity_grams,
                    })),
                    tag_ids: selectedTagIds,
                })

                router.push(`/recipes/${recipeId}`)
            } else {
                // Create recipe first to get ID
                const recipe = await createMutation.mutateAsync({
                    recipe: {
                        name,
                        description,
                        image_url: null, // Will update after upload
                    },
                    ingredients: validIngredients.map((ing) => ({
                        ingredient_id: ing.ingredient_id,
                        quantity_grams: ing.quantity_grams,
                    })),
                    tag_ids: selectedTagIds,
                })

                // Upload image if present
                if (imageFile && recipe) {
                    const uploadedUrl = await uploadImage(recipe.id)
                    if (uploadedUrl) {
                        await updateMutation.mutateAsync({
                            id: recipe.id,
                            recipe: { image_url: uploadedUrl },
                        })
                    }
                }

                router.push('/recipes')
            }
        } catch (error) {
            console.error('Failed to save recipe:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isEditing && isLoadingRecipe) {
        return (
            <div className="flex items-center justify-center h-screen">
                <p className="text-zinc-500">Loading...</p>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="min-h-screen pb-24">
            {/* Header */}
            <div className="p-4 border-b">
                <h1 className="text-xl font-semibold">
                    {isEditing ? 'Edit dish' : 'Add new dish'}
                </h1>
            </div>

            <div className="p-4 space-y-6">
                {/* Image Upload */}
                <div>
                    <label
                        htmlFor="image"
                        className="flex items-center justify-center w-full h-12 border border-dashed border-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-50 transition-colors"
                    >
                        <Upload className="w-4 h-4 mr-2 text-zinc-500" />
                        <span className="text-zinc-600">
                            {imageUrl ? 'Change image' : 'Add an image'}
                        </span>
                    </label>
                    <input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                    />
                    {imageUrl && (
                        <div className="mt-2 relative w-full h-40 rounded-lg overflow-hidden">
                            <img
                                src={imageUrl}
                                alt="Preview"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}
                </div>

                {/* Name */}
                <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Chole, Rajma, Paneer etc..."
                        className="mt-1"
                        required
                    />
                </div>

                {/* Tags */}
                <div>
                    <Label>Tags</Label>
                    <div className="mt-1">
                        <TagSelect
                            selectedIds={selectedTagIds}
                            onChange={setSelectedTagIds}
                        />
                    </div>
                </div>

                {/* Ingredients */}
                <div>
                    <IngredientPicker
                        selectedIngredients={ingredients}
                        onChange={setIngredients}
                    />
                </div>

                {/* Description */}
                <div>
                    <Label>Recipe description</Label>
                    <div className="mt-1">
                        <RichTextEditor
                            content={description}
                            onChange={setDescription}
                            placeholder="Add recipe steps, notes..."
                        />
                    </div>
                </div>
            </div>

            {/* Footer Buttons */}
            <div className="fixed bottom-16 left-0 right-0 p-4 bg-white border-t flex gap-3">
                <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => router.back()}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={isSubmitting || !name}
                    className="flex-1"
                >
                    {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
            </div>
        </form>
    )
}
