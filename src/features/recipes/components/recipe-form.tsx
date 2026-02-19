'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import imageCompression from 'browser-image-compression'

import { useCreateRecipe, useUpdateRecipe, useRecipe } from '../hooks/use-recipes'
import { createClient } from '@/lib/supabase/client'
import { TagSelect } from './tag-select'
import { IngredientPicker, type SelectedIngredient } from './ingredient-picker'

import { DetailHeader } from '@/components/ui1/detail-header'
import { FormFooter } from '@/components/ui1/form-footer'
import { TextInput } from '@/components/ui1/text-input'
import { Button } from '@/components/ui1/button'
import { IconLandscape } from '@/components/ui1/icons'
// RichTextEditor might need updates to be fully ui1 compliant, but keeping wrapper for now
import { RichTextEditor } from '@/components/rich-text-editor'

interface RecipeFormProps {
    recipeId?: string
}

export function RecipeForm({ recipeId }: RecipeFormProps) {
    const router = useRouter()
    const isEditing = !!recipeId
    const supabase = createClient()

    const { data: existingRecipe, isLoading: isLoadingRecipe } = useRecipe(recipeId ?? '')
    const createMutation = useCreateRecipe()
    const updateMutation = useUpdateRecipe()

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [imageUrl, setImageUrl] = useState<string | null>(null)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
    const [ingredients, setIngredients] = useState<SelectedIngredient[]>([])
    const [isSubmitting, setIsSubmitting] = useState(false)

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
            const reader = new FileReader()
            reader.onload = (e) => setImageUrl(e.target?.result as string)
            reader.readAsDataURL(file)
        }
    }

    const uploadImage = async (recipeId: string): Promise<string | null> => {
        if (!imageFile) return imageUrl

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

    const handleSubmit = async () => {
        setIsSubmitting(true)

        try {
            const validIngredients = ingredients.filter(
                (ing) => ing.ingredient_id && ing.quantity_grams > 0
            )

            if (isEditing && recipeId) {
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
                const recipe = await createMutation.mutateAsync({
                    recipe: {
                        name,
                        description,
                        image_url: null,
                    },
                    ingredients: validIngredients.map((ing) => ({
                        ingredient_id: ing.ingredient_id,
                        quantity_grams: ing.quantity_grams,
                    })),
                    tag_ids: selectedTagIds,
                })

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
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-subtle-dark">Loading...</p>
            </div>
        )
    }

    return (
        <div className="bg-white min-h-screen pb-[120px]">
            {/* Header */}
            <DetailHeader
                title={isEditing ? 'Edit dish' : 'New Dish'}
                onBack={() => router.back()}
            />

            <div className="px-6 mt-6 flex flex-col gap-4">
                {/* Image Upload */}
                <div className="bg-layer-1 rounded-2xl flex flex-col items-center justify-center py-8 relative overflow-hidden">
                    {imageUrl ? (
                        <div className="w-full h-40 absolute inset-0">
                            <Image
                                src={imageUrl}
                                alt="Recipe Image"
                                fill
                                className="object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20" />
                        </div>
                    ) : (
                        <div className="w-12 h-12 text-subtle-dark mb-4">
                            <IconLandscape className="w-full h-full" />
                        </div>
                    )}

                    <label className="relative z-10 cursor-pointer">
                        <Button
                            variant="outline"
                            size="small"
                            label={imageUrl ? "Change photo" : "Upload a photo"}
                            // Button component doesn't forward onClick to label correctly if type=button, so we rely on label click
                            className="pointer-events-none"
                        />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageSelect}
                            className="hidden"
                        />
                    </label>
                </div>

                {/* Name */}
                <TextInput
                    label="Name"
                    value={name}
                    onChange={setName}
                    placeholder="Enter something..."
                />

                {/* Tags */}
                <div>
                    <label className="block text-body-s text-subtle-dark mb-1">Tags</label>
                    <TagSelect
                        selectedIds={selectedTagIds}
                        onChange={setSelectedTagIds}
                    />
                </div>

                {/* Ingredients */}
                <IngredientPicker
                    selectedIngredients={ingredients}
                    onChange={setIngredients}
                />

                {/* Description */}
                <div>
                    <h3 className="text-body-l text-dark mb-2">Description</h3>
                    <RichTextEditor
                        content={description}
                        onChange={setDescription}
                        placeholder="Add recipe steps, notes..."
                    />
                </div>
            </div>

            {/* Footer */}
            <FormFooter
                onCancel={() => router.back()}
                onSave={handleSubmit}
                isLoading={isSubmitting}
                saveLabel="Save"
                className={(!name) ? "opacity-50 pointer-events-none" : ""}
            // Note: FormFooter typically handles disabled state via isLoading or variant, but we can also disable via pointer-events if prop is missing
            // Better approach: FormFooter should accept disabled prop. Checking definition...
            // Definition has `disabled` on Button but FormFooter only exposes isLoading.
            // I will add disabled prop support to FormFooter or just rely on pointer-events/opacity for now to avoid modifying shared component if not strictly needed.
            // Actually, let's just pass `isLoading={isSubmitting || !name}` to disable it? No that shows loading spinner.
            // I'll stick to pointer-events for now or update FormFooter if needed.
            />
        </div>
    )
}
