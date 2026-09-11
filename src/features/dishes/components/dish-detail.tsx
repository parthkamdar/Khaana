'use client'

import { useRouter } from 'next/navigation'
import Image from 'next/image'

import { useDish, useDeleteDish } from '../hooks/use-dishes'
import { dishCategoryLabel } from '../types'

import { Tag } from '@/components/moon/actions/tag'

interface DishDetailProps {
    id: string
}

export function DishDetail({ id }: DishDetailProps) {
    const router = useRouter()
    const { data: dish, isLoading, error } = useDish(id)
    const deleteMutation = useDeleteDish()

    const handleDelete = async () => {
        if (!window.confirm('Delete this dish? This cannot be undone.')) return
        await deleteMutation.mutateAsync(id)
        router.push('/dishes')
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen" style={{ color: 'var(--color-text-secondary)' }}>
                Loading...
            </div>
        )
    }

    if (error || !dish) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-6 gap-4">
                <p style={{ color: 'var(--color-text-negative)' }}>Failed to load dish</p>
                <button onClick={() => router.back()} style={{ color: 'var(--color-text-link)' }}>
                    Go back
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen pb-24" style={{ background: 'var(--color-background-primary)' }}>
            <div className="flex items-center justify-between px-5 py-4.5">
                <button onClick={() => router.back()} style={{ font: '500 14px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                    Back
                </button>
                <button onClick={() => router.push(`/dishes/${id}/edit`)} style={{ font: '500 14px/20px var(--font-default)', color: 'var(--color-text-link)' }}>
                    Edit
                </button>
            </div>

            <div
                className="relative w-full flex items-center justify-center shrink-0"
                style={{ height: 180, background: 'var(--color-background-ui)' }}
            >
                {dish.image_url ? (
                    <Image src={dish.image_url} alt={dish.name} fill className="object-cover" priority sizes="(max-width: 768px) 100vw, 50vw" />
                ) : (
                    <span style={{ font: '400 12px/16px var(--font-default)', color: 'var(--color-text-secondary)' }}>dish photo</span>
                )}
            </div>

            <div className="flex flex-col gap-4.5 px-5 pt-5">
                <div className="flex flex-col gap-2">
                    <span style={{ font: '600 24px/32px var(--font-default)', letterSpacing: '-0.01em', color: 'var(--color-text-primary)' }}>
                        {dish.name}
                    </span>
                    <div>
                        <Tag variant="soft" context="neutral">
                            {dishCategoryLabel(dish.type)}
                        </Tag>
                    </div>
                </div>

                {dish.description && (
                    <div className="flex flex-col gap-2.5">
                        <span
                            style={{
                                font: '500 10px/14px var(--font-default)',
                                letterSpacing: '.1em',
                                textTransform: 'uppercase',
                                color: 'var(--color-text-secondary)',
                            }}
                        >
                            Recipe
                        </span>
                        <div
                            className="tiptap"
                            style={{ font: '400 15px/24px var(--font-default)', color: 'var(--color-text-secondary)' }}
                            dangerouslySetInnerHTML={{ __html: dish.description }}
                        />
                    </div>
                )}

                <button
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    className="self-start mt-4"
                    style={{ font: '500 13px/20px var(--font-default)', color: 'var(--color-text-negative)' }}
                >
                    {deleteMutation.isPending ? 'Deleting...' : 'Delete dish'}
                </button>
            </div>
        </div>
    )
}
