'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLists, useDeleteList } from '../hooks/use-lists'
import { type List } from '../types'
import { ListCard } from './list-card'
import { ListSheet } from './list-sheet'

export function ListsView() {
    const [swipedId, setSwipedId] = useState<string | null>(null)
    const [sheetOpen, setSheetOpen] = useState(false)
    const [editingList, setEditingList] = useState<List | null>(null)

    const { data: lists, isLoading, error } = useLists()
    const deleteMutation = useDeleteList()

    const handleEdit = (list: List) => {
        setSwipedId(null)
        setEditingList(list)
        setSheetOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (confirm('Delete this list?')) {
            await deleteMutation.mutateAsync(id)
        }
        setSwipedId(null)
    }

    const handleAddNew = () => {
        setEditingList(null)
        setSheetOpen(true)
    }

    const handleContainerClick = () => {
        setSwipedId(null)
    }

    if (error) {
        return (
            <div className="p-4">
                <h1 className="text-xl font-semibold mb-4">Lists</h1>
                <p className="text-red-500">Failed to load lists</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full" onClick={handleContainerClick}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
                <h1 className="text-xl font-semibold">Lists</h1>
                <Button onClick={handleAddNew} size="sm" className="rounded-full">
                    <Plus className="w-4 h-4 mr-1" />
                    Add new
                </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-4">
                {isLoading ? (
                    <p className="text-zinc-500">Loading...</p>
                ) : lists?.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-zinc-500">No lists yet. Create your first list!</p>
                    </div>
                ) : (
                    lists?.map((list) => (
                        <ListCard
                            key={list.id}
                            list={list}
                            isOpen={swipedId === list.id}
                            onSwipeOpen={() => setSwipedId(list.id)}
                            onSwipeClose={() => setSwipedId(null)}
                            onEdit={() => handleEdit(list)}
                            onDelete={() => handleDelete(list.id)}
                        />
                    ))
                )}
            </div>

            {/* Add/Edit Sheet */}
            <ListSheet
                open={sheetOpen}
                onOpenChange={setSheetOpen}
                list={editingList}
            />
        </div>
    )
}
