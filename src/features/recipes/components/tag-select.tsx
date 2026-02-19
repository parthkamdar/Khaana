'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { useTags } from '../hooks/use-tags'
import { Chip } from '@/components/ui1/chip'
import { IconExpandMore, IconSearch, IconCheck } from '@/components/ui1/icons'
import { cn } from '@/lib/utils'

interface TagSelectProps {
    selectedIds: string[]
    onChange: (ids: string[]) => void
}

export function TagSelect({ selectedIds, onChange }: TagSelectProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [search, setSearch] = useState('')
    const wrapperRef = useRef<HTMLDivElement>(null)
    const { data: tags } = useTags()

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const filteredTags = useMemo(() => {
        if (!tags) return []
        if (!search) return tags
        return tags.filter(tag => tag.name.toLowerCase().includes(search.toLowerCase()))
    }, [tags, search])

    const selectedTags = useMemo(() => {
        return tags?.filter(tag => selectedIds.includes(tag.id)) || []
    }, [tags, selectedIds])

    const toggleTag = (tagId: string) => {
        if (selectedIds.includes(tagId)) {
            onChange(selectedIds.filter(id => id !== tagId))
        } else {
            onChange([...selectedIds, tagId])
        }
    }

    return (
        <div ref={wrapperRef} className="space-y-3">
            {/* Dropdown Trigger */}
            <div className="relative">
                <div
                    onClick={() => {
                        setIsOpen(!isOpen)
                        if (!isOpen) setSearch('') // Reset search on open
                    }}
                    className={cn(
                        "flex w-full items-center justify-between rounded-sm border px-4 py-3 cursor-pointer bg-white transition-colors",
                        isOpen ? "border-dark" : "border-border"
                    )}
                >
                    <span className="text-body text-subtle-dark">
                        {selectedTags.length > 0
                            ? `${selectedTags.length} tag${selectedTags.length === 1 ? '' : 's'} selected`
                            : "Select some..."}
                    </span>
                    <IconExpandMore
                        className={cn(
                            "h-5 w-5 text-subtle-dark transition-transform duration-200",
                            isOpen && "rotate-180"
                        )}
                    />
                </div>

                {/* Dropdown Content */}
                {isOpen && (
                    <div className="absolute z-50 mt-1 w-full rounded-sm border border-border bg-white shadow-elevation-2 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                        {/* Search Input */}
                        <div className="p-2 border-b border-border">
                            <div className="relative">
                                <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-subtle-dark" />
                                <input
                                    type="text"
                                    placeholder="Search tags..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 text-body-s rounded-sm bg-layer-1 focus:outline-none focus:ring-1 focus:ring-dark"
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        </div>

                        {/* Tag List */}
                        <div className="max-h-60 overflow-y-auto p-1">
                            {filteredTags.length > 0 ? (
                                filteredTags.map(tag => {
                                    const isSelected = selectedIds.includes(tag.id)
                                    return (
                                        <div
                                            key={tag.id}
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                toggleTag(tag.id)
                                            }}
                                            className={cn(
                                                "flex items-center justify-between px-3 py-2 rounded-sm cursor-pointer hover:bg-layer-2 transition-colors",
                                                isSelected && "bg-layer-2"
                                            )}
                                        >
                                            <div className="flex items-center gap-2">
                                                {tag.emoji && <span>{tag.emoji}</span>}
                                                <span className={cn("text-body", isSelected ? "text-dark font-medium" : "text-dark")}>
                                                    {tag.name}
                                                </span>
                                            </div>
                                            {isSelected && (
                                                <IconCheck className="w-4 h-4 text-primary" />
                                            )}
                                        </div>
                                    )
                                })
                            ) : (
                                <div className="p-3 text-center text-body-s text-subtle-dark">
                                    No tags found
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Selected Chips */}
            {selectedTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {selectedTags.map(tag => (
                        <Chip
                            key={tag.id}
                            label={tag.name}
                            active={false}
                            onDelete={() => toggleTag(tag.id)}
                            className="bg-layer-2"
                        />
                    ))}
                </div>
            )}
        </div>
    )
}
