'use client'

import { useState, useRef, useEffect } from 'react'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { type Item } from '../types'

interface ListItemProps {
    item: Item
    onToggle: (id: string, isChecked: boolean) => void
    onUpdate: (id: string, text: string) => void
    onDelete: (id: string) => void
}

export function ListItem({ item, onToggle, onUpdate, onDelete }: ListItemProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [editText, setEditText] = useState(item.text)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus()
            inputRef.current.select()
        }
    }, [isEditing])

    const handleTextClick = () => {
        if (!item.is_checked) {
            setIsEditing(true)
            setEditText(item.text)
        }
    }

    const handleBlur = () => {
        setIsEditing(false)
        const trimmedText = editText.trim()

        if (trimmedText !== item.text) {
            if (trimmedText === '') {
                // If empty, delete the item
                onDelete(item.id)
            } else {
                onUpdate(item.id, trimmedText)
            }
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            inputRef.current?.blur()
        }
        if (e.key === 'Escape') {
            setEditText(item.text)
            setIsEditing(false)
        }
    }

    return (
        <div className="flex items-center gap-3 py-3">
            <Checkbox
                id={item.id}
                checked={item.is_checked ?? false}
                onCheckedChange={(checked) => onToggle(item.id, checked as boolean)}
                className={cn(
                    'h-5 w-5 rounded border-2',
                    item.is_checked && 'bg-purple-600 border-purple-600'
                )}
            />

            {isEditing ? (
                <input
                    ref={inputRef}
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-transparent border-b border-purple-400 outline-none py-1"
                />
            ) : (
                <label
                    htmlFor={item.id}
                    onClick={(e) => {
                        e.preventDefault()
                        handleTextClick()
                    }}
                    className={cn(
                        'flex-1 cursor-pointer',
                        item.is_checked && 'line-through text-zinc-400'
                    )}
                >
                    {item.text}
                </label>
            )}
        </div>
    )
}
