'use client'

import { Button } from '@/components/moon/actions/button'
import { type MealSlotWithComponents, type MealType } from '../types'
import { useUpdateComponentQuantity } from '../hooks/use-menu'

interface MealSectionProps {
    title: 'Lunch' | 'Dinner'
    mealType: MealType
    slot: MealSlotWithComponents | undefined
    weekStart: string
    isEditing: boolean
    dimmed: boolean
    onEditToggle: () => void
    onAdd: () => void
    onRemove: (mealComponentId: string) => void
}

const capStyle: React.CSSProperties = {
    font: '500 10px/14px var(--font-default)',
    letterSpacing: '.1em',
    textTransform: 'uppercase',
    color: 'var(--color-text-secondary)',
}

export function MealSection({
    title,
    mealType,
    slot,
    weekStart,
    isEditing,
    dimmed,
    onEditToggle,
    onAdd,
    onRemove,
}: MealSectionProps) {
    const updateQuantity = useUpdateComponentQuantity()
    const components = [...(slot?.meal_components ?? [])].sort((a, b) => a.position - b.position)

    const handleQuantityClick = (mealComponentId: string, current: string | null) => {
        const next = window.prompt('Quantity (e.g. "1 bowl", "8")', current ?? '')
        if (next === null) return
        updateQuantity.mutate({ mealComponentId, quantityText: next.trim() || null, weekStart })
    }

    if (dimmed) {
        return (
            <div className="flex flex-col gap-2.5 p-4 rounded-lg" style={{ opacity: 0.64 }}>
                <span style={capStyle}>{title}</span>
                {components.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                        {components.map((c) => (
                            <div key={c.id} className="flex items-center gap-3">
                                <div className="w-7 h-7 rounded shrink-0" style={{ background: 'var(--color-background-ui)' }} />
                                <span style={{ font: '500 15px/22px var(--font-default)', color: 'var(--color-text-primary)' }}>
                                    {c.dish.name}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )
    }

    if (isEditing) {
        return (
            <div
                className="flex flex-col gap-3.5 p-4 rounded-lg"
                style={{ boxShadow: 'inset 0 0 0 2px var(--color-border-brand)' }}
            >
                <div className="flex items-center justify-between">
                    <span style={capStyle}>{title}</span>
                    <button onClick={onEditToggle} style={{ font: '500 12px/16px var(--font-default)', color: 'var(--color-text-link)' }}>
                        Done
                    </button>
                </div>

                <div className="flex flex-col gap-1">
                    {components.map((c) => (
                        <div key={c.id} className="flex items-center gap-3 py-1.5">
                            <div className="flex flex-col gap-0.5 w-3 shrink-0">
                                <div className="h-0.5 rounded-full" style={{ background: 'var(--color-border-secondary)' }} />
                                <div className="h-0.5 rounded-full" style={{ background: 'var(--color-border-secondary)' }} />
                                <div className="h-0.5 rounded-full" style={{ background: 'var(--color-border-secondary)' }} />
                            </div>
                            <div className="w-7 h-7 rounded shrink-0" style={{ background: 'var(--color-background-ui)' }} />
                            <span className="flex-1" style={{ font: '500 15px/22px var(--font-default)', color: 'var(--color-text-primary)' }}>
                                {c.dish.name}
                            </span>
                            <button
                                onClick={() => handleQuantityClick(c.id, c.quantity_text)}
                                style={{ font: '400 13px/22px var(--font-default)', color: 'var(--color-text-secondary)' }}
                            >
                                {c.quantity_text || 'add qty'}
                            </button>
                            <button
                                onClick={() => onRemove(c.id)}
                                className="flex items-center justify-center shrink-0"
                                style={{
                                    width: 24,
                                    height: 24,
                                    borderRadius: 9999,
                                    boxShadow: 'inset 0 0 0 1px var(--color-border-primary)',
                                    color: 'var(--color-text-secondary)',
                                }}
                            >
                                −
                            </button>
                        </div>
                    ))}
                </div>

                <Button variant="outline" context="neutral" size="sm" fullWidth onClick={onAdd}>
                    Add an item
                </Button>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-2.5 p-4 rounded-lg" style={{ boxShadow: 'inset 0 0 0 1px var(--color-border-primary)' }}>
            <div className="flex items-center justify-between">
                <span style={capStyle}>{title}</span>
                <button onClick={onEditToggle} style={{ font: '500 12px/16px var(--font-default)', color: 'var(--color-text-link)' }}>
                    Edit
                </button>
            </div>

            {components.length > 0 ? (
                <div className="flex flex-col gap-2">
                    {components.map((c) => (
                        <div key={c.id} className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded shrink-0" style={{ background: 'var(--color-background-ui)' }} />
                            <span className="flex-1" style={{ font: '500 15px/22px var(--font-default)', color: 'var(--color-text-primary)' }}>
                                {c.dish.name}
                            </span>
                            {c.quantity_text && (
                                <span style={{ font: '400 13px/22px var(--font-default)', color: 'var(--color-text-secondary)' }}>
                                    {c.quantity_text}
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <button
                    onClick={onEditToggle}
                    className="py-3 text-center"
                    style={{ font: '400 13px/20px var(--font-default)', color: 'var(--color-text-secondary)' }}
                >
                    Nothing planned yet — tap Edit to add {mealType}
                </button>
            )}
        </div>
    )
}
