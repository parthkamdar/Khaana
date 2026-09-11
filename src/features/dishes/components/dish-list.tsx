'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

import { useDishes } from '../hooks/use-dishes'
import { DISH_CATEGORIES, type Dish } from '../types'

import { Button } from '@/components/moon/actions/button'
import { Chip } from '@/components/moon/actions/chip'
import { Input } from '@/components/moon/forms/input'

export function DishList() {
    const router = useRouter()
    const { data: dishes, isLoading } = useDishes()

    const [search, setSearch] = useState('')
    const [activeCategory, setActiveCategory] = useState<string | null>(null)

    const groups = useMemo(() => {
        const filtered = (dishes ?? []).filter((d) =>
            d.name.toLowerCase().includes(search.toLowerCase())
        )

        const byCategory = new Map<string, Dish[]>()
        for (const category of DISH_CATEGORIES) {
            if (activeCategory && activeCategory !== category.value) continue
            const dishesInCategory = filtered.filter((d) => (d.type ?? 'other') === category.value)
            if (dishesInCategory.length > 0) byCategory.set(category.label, dishesInCategory)
        }
        return byCategory
    }, [dishes, search, activeCategory])

    return (
        <div className="flex flex-col min-h-screen">
            <div className="flex items-center justify-between px-5 pt-5">
                <span
                    style={{ font: '600 22px/28px var(--font-default)', letterSpacing: '-0.01em', color: 'var(--color-text-primary)' }}
                >
                    Dishes
                </span>
                <Button size="sm" onClick={() => router.push('/dishes/new')}>
                    Add
                </Button>
            </div>

            <div className="px-5 pt-3.5">
                <Input
                    placeholder="Search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="flex gap-1.5 px-5 pt-3 overflow-x-auto scrollbar-hide">
                <Chip size="sm" active={activeCategory === null} onClick={() => setActiveCategory(null)} className="shrink-0">
                    All
                </Chip>
                {DISH_CATEGORIES.map((category) => (
                    <Chip
                        key={category.value}
                        size="sm"
                        active={activeCategory === category.value}
                        onClick={() => setActiveCategory(category.value)}
                        className="shrink-0"
                    >
                        {category.label}
                    </Chip>
                ))}
            </div>

            <div className="flex-1 flex flex-col px-5 pt-1.5 pb-6">
                {isLoading ? (
                    <div className="text-center py-12" style={{ color: 'var(--color-text-secondary)' }}>
                        Loading dishes...
                    </div>
                ) : groups.size === 0 ? (
                    <div className="text-center py-12" style={{ color: 'var(--color-text-secondary)' }}>
                        {dishes?.length === 0 ? 'No dishes yet. Add your first one.' : 'No dishes match your search'}
                    </div>
                ) : (
                    Array.from(groups.entries()).map(([label, dishesInGroup]) => (
                        <div key={label}>
                            <span
                                style={{
                                    display: 'block',
                                    padding: '10px 0 4px',
                                    font: '500 10px/14px var(--font-default)',
                                    letterSpacing: '.1em',
                                    textTransform: 'uppercase',
                                    color: 'var(--color-text-secondary)',
                                }}
                            >
                                {label}
                            </span>
                            {dishesInGroup.map((dish) => (
                                <button
                                    key={dish.id}
                                    onClick={() => router.push(`/dishes/${dish.id}`)}
                                    className="flex items-center gap-3.5 py-2.5 w-full text-left"
                                    style={{ boxShadow: 'inset 0 -1px 0 var(--color-border-primary)' }}
                                >
                                    <div
                                        className="relative w-10 h-10 rounded shrink-0 overflow-hidden"
                                        style={{ borderRadius: 6, background: 'var(--color-background-ui)' }}
                                    >
                                        {dish.image_url && (
                                            <Image src={dish.image_url} alt={dish.name} fill className="object-cover" sizes="40px" />
                                        )}
                                    </div>
                                    <span style={{ font: '500 15px/22px var(--font-default)', color: 'var(--color-text-primary)' }}>
                                        {dish.name}
                                    </span>
                                </button>
                            ))}
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
