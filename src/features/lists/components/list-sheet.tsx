'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useCreateList, useUpdateList } from '../hooks/use-lists'
import { type List } from '../types'

interface ListSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    list?: List | null
}

export function ListSheet({ open, onOpenChange, list }: ListSheetProps) {
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')

    const createMutation = useCreateList()
    const updateMutation = useUpdateList()

    const isEditing = !!list

    useEffect(() => {
        if (list) {
            setTitle(list.title)
            setDescription(list.description ?? '')
        } else {
            setTitle('')
            setDescription('')
        }
    }, [list, open])

    async function handleSubmit(e: React.FormEvent): Promise<void> {
        e.preventDefault()

        if (!title.trim()) return

        if (isEditing && list) {
            await updateMutation.mutateAsync({
                id: list.id,
                title: title.trim(),
                description: description.trim() || null,
            })
        } else {
            await createMutation.mutateAsync({
                title: title.trim(),
                description: description.trim() || undefined,
            })
        }

        onOpenChange(false)
    }

    const isPending = createMutation.isPending || updateMutation.isPending

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="bottom" className="rounded-t-xl">
                <SheetHeader className="text-left">
                    <SheetTitle>{isEditing ? 'Edit list' : 'New list'}</SheetTitle>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                    <div>
                        <Label htmlFor="title">Name</Label>
                        <div className="relative mt-1">
                            <Input
                                id="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Grocery list, Weekly prep..."
                                required
                            />
                            {title && (
                                <button
                                    type="button"
                                    onClick={() => setTitle('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="description">Description</Label>
                        <div className="relative mt-1">
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Optional description..."
                                rows={3}
                            />
                            {description && (
                                <button
                                    type="button"
                                    onClick={() => setDescription('')}
                                    className="absolute right-2 top-2 text-zinc-400"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" className="flex-1" disabled={isPending || !title.trim()}>
                            {isPending ? 'Saving...' : 'Save'}
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    )
}
