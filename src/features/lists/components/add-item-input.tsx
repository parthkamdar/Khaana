'use client'

import { useState } from 'react'
import { Checkbox } from '@/components/ui/checkbox'

interface AddItemInputProps {
    onAdd: (text: string) => void
    isAdding: boolean
}

export function AddItemInput({ onAdd, isAdding }: AddItemInputProps) {
    const [text, setText] = useState('')

    function handleKeyDown(e: React.KeyboardEvent): void {
        if (e.key === 'Enter' && text.trim()) {
            e.preventDefault()
            onAdd(text.trim())
            setText('')
        }
    }

    return (
        <div className="flex items-center gap-3 py-3">
            <Checkbox disabled className="h-5 w-5 rounded border-2 opacity-50" />
            <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Add new item"
                disabled={isAdding}
                className="flex-1 bg-transparent outline-none placeholder:text-zinc-400 placeholder:italic"
            />
        </div>
    )
}
