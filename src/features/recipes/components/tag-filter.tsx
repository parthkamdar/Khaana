'use client'

import { cn } from '@/lib/utils'
import { useTags } from '../hooks/use-tags'

interface TagFilterProps {
    selectedTagIds: string[]
    onTagToggle: (tagId: string) => void
}

export function TagFilter({ selectedTagIds, onTagToggle }: TagFilterProps) {
    const { data: tags, isLoading } = useTags()

    if (isLoading || !tags) return null

    return (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {tags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id)
                return (
                    <button
                        key={tag.id}
                        onClick={() => onTagToggle(tag.id)}
                        className={cn(
                            'flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors',
                            isSelected
                                ? 'bg-zinc-900 text-white'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                        )}
                    >
                        {tag.emoji && <span className="mr-1">{tag.emoji}</span>}
                        {tag.name}
                    </button>
                )
            })}
        </div>
    )
}
