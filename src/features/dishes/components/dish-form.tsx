'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import imageCompression from 'browser-image-compression'

import { useCreateDish, useUpdateDish, useDish } from '../hooks/use-dishes'
import { DISH_CATEGORIES, type DishCategory } from '../types'
import { createClient } from '@/lib/supabase/client'

import { Chip } from '@/components/moon/actions/chip'
import { Input } from '@/components/moon/forms/input'
import { RichTextEditor } from '@/components/rich-text-editor'

interface DishFormProps {
    dishId?: string
}

export function DishForm({ dishId }: DishFormProps) {
    const router = useRouter()
    const isEditing = !!dishId
    const supabase = createClient()

    const { data: existingDish, isLoading: isLoadingDish } = useDish(dishId ?? '')
    const createMutation = useCreateDish()
    const updateMutation = useUpdateDish()

    const [name, setName] = useState('')
    const [category, setCategory] = useState<DishCategory | null>(null)
    const [description, setDescription] = useState('')
    const [imageUrl, setImageUrl] = useState<string | null>(null)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (existingDish) {
            setName(existingDish.name)
            setCategory((existingDish.type as DishCategory | null) ?? null)
            setDescription(existingDish.description ?? '')
            setImageUrl(existingDish.image_url)
        }
    }, [existingDish])

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setImageFile(file)
            const reader = new FileReader()
            reader.onload = (event) => setImageUrl(event.target?.result as string)
            reader.readAsDataURL(file)
        }
    }

    const uploadImage = async (id: string): Promise<string | null> => {
        if (!imageFile) return imageUrl

        const compressed = await imageCompression(imageFile, {
            maxSizeMB: 0.5,
            maxWidthOrHeight: 1024,
        })

        const path = `dishes/${id}/${Date.now()}.jpg`
        const { error } = await supabase.storage.from('dish-images').upload(path, compressed)

        if (error) {
            console.error('Image upload failed:', error)
            return null
        }

        const { data } = supabase.storage.from('dish-images').getPublicUrl(path)
        return data.publicUrl
    }

    const handleSubmit = async () => {
        setIsSubmitting(true)

        try {
            if (isEditing && dishId) {
                let finalImageUrl = imageUrl
                if (imageFile) finalImageUrl = await uploadImage(dishId)

                await updateMutation.mutateAsync({
                    id: dishId,
                    dish: { name, type: category, description, image_url: finalImageUrl },
                })

                router.push(`/dishes/${dishId}`)
            } else {
                const dish = await createMutation.mutateAsync({
                    name,
                    type: category,
                    description,
                    image_url: null,
                })

                if (imageFile && dish) {
                    const uploadedUrl = await uploadImage(dish.id)
                    if (uploadedUrl) {
                        await updateMutation.mutateAsync({ id: dish.id, dish: { image_url: uploadedUrl } })
                    }
                }

                router.push('/dishes')
            }
        } catch (error) {
            console.error('Failed to save dish:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isEditing && isLoadingDish) {
        return (
            <div className="flex items-center justify-center min-h-screen" style={{ color: 'var(--color-text-secondary)' }}>
                Loading...
            </div>
        )
    }

    const canSave = name.trim().length > 0 && !isSubmitting

    return (
        <div className="min-h-screen" style={{ background: 'var(--color-background-primary)' }}>
            <div className="flex items-center justify-between px-5 py-4.5">
                <button onClick={() => router.back()} style={{ font: '500 14px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                    Cancel
                </button>
                <span style={{ font: '600 15px/20px var(--font-default)', color: 'var(--color-text-primary)' }}>
                    {isEditing ? 'Edit dish' : 'New dish'}
                </span>
                <button
                    onClick={handleSubmit}
                    disabled={!canSave}
                    style={{
                        font: '500 14px/20px var(--font-default)',
                        color: canSave ? 'var(--color-text-link)' : 'var(--color-text-secondary)',
                        opacity: canSave ? 1 : 0.64,
                    }}
                >
                    {isSubmitting ? 'Saving...' : 'Save'}
                </button>
            </div>

            <div className="flex flex-col gap-4.5 px-5 pt-2 pb-8">
                <label className="flex items-center gap-3.5 cursor-pointer">
                    <div
                        className="relative flex items-center justify-center shrink-0 overflow-hidden"
                        style={{ width: 64, height: 64, borderRadius: 8, background: 'var(--color-background-ui)' }}
                    >
                        {imageUrl ? (
                            <Image src={imageUrl} alt="Dish" fill className="object-cover" />
                        ) : (
                            <span style={{ font: '400 20px/1 var(--font-default)', color: 'var(--color-text-secondary)' }}>+</span>
                        )}
                    </div>
                    <span style={{ font: '400 13px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                        {imageUrl ? 'Change photo' : 'Add a photo — optional'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleImageSelect} className="hidden" />
                </label>

                <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Kadhi chawal" />

                <div className="flex flex-col gap-2.5">
                    <span style={{ font: '500 13px/18px var(--font-default)', color: 'var(--color-text-primary)' }}>Category</span>
                    <div className="flex gap-1.5 flex-wrap">
                        {DISH_CATEGORIES.map((c) => (
                            <Chip key={c.value} size="sm" active={category === c.value} onClick={() => setCategory(c.value)}>
                                {c.label}
                            </Chip>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <span style={{ font: '500 13px/18px var(--font-default)', color: 'var(--color-text-primary)' }}>
                        Recipe{' '}
                        <span style={{ color: 'var(--color-text-secondary)', fontWeight: 400 }}>optional</span>
                    </span>
                    <RichTextEditor
                        content={description}
                        onChange={setDescription}
                        placeholder="Steps, quantities, whatever you would tell someone on the phone."
                    />
                </div>
            </div>
        </div>
    )
}
