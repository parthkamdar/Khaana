'use client'

import { useState, useEffect } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useTags } from '../hooks/use-tags'

interface TagSelectProps {
    selectedIds: string[]
    onChange: (ids: string[]) => void
}

export function TagSelect({ selectedIds, onChange }: TagSelectProps) {
    const [open, setOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [mounted, setMounted] = useState(false)
    const { data: tags } = useTags()

    useEffect(() => {
        setMounted(true)
    }, [])

    const filteredTags = tags?.filter((tag) =>
        tag.name.toLowerCase().includes(search.toLowerCase())
    )

    const selectedTags = tags?.filter((tag) => selectedIds.includes(tag.id))

    const toggleTag = (tagId: string) => {
        if (selectedIds.includes(tagId)) {
            onChange(selectedIds.filter((id) => id !== tagId))
        } else {
            onChange([...selectedIds, tagId])
        }
    }

    if (!mounted) {
        return (
            <Button
                variant="outline"
                role="combobox"
                className="w-full justify-between font-normal"
                disabled
            >
                Select all relevant tags
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
        )
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between font-normal"
                >
                    {selectedTags && selectedTags.length > 0
                        ? `${selectedTags.length} tag${selectedTags.length > 1 ? 's' : ''} selected`
                        : 'Select all relevant tags'}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0" align="start">
                <div className="p-2 border-b">
                    <div className="relative">
                        <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <Input
                            placeholder="Search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8 h-9"
                        />
                    </div>
                </div>
                <div className="max-h-60 overflow-auto p-1">
                    {filteredTags?.map((tag) => {
                        const isSelected = selectedIds.includes(tag.id)
                        return (
                            <button
                                key={tag.id}
                                onClick={() => toggleTag(tag.id)}
                                className={cn(
                                    'flex items-center w-full px-2 py-2 text-sm rounded hover:bg-zinc-100',
                                    isSelected && 'bg-zinc-50'
                                )}
                            >
                                <div
                                    className={cn(
                                        'w-4 h-4 border rounded mr-2 flex items-center justify-center',
                                        isSelected ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-300'
                                    )}
                                >
                                    {isSelected && <Check className="w-3 h-3 text-white" />}
                                </div>
                                {tag.emoji && <span className="mr-1">{tag.emoji}</span>}
                                {tag.name}
                            </button>
                        )
                    })}
                </div>
            </PopoverContent>
        </Popover>
    )
}
