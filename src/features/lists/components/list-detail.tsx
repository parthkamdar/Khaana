'use client'

import { useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { useList, useDeleteOldCheckedItems } from '../hooks/use-lists'
import { useAddItem, useUpdateItem, useToggleItem, useDeleteItem } from '../hooks/use-items'
import { ListItem } from './list-item'
import { AddItemInput } from './add-item-input'

interface ListDetailProps {
    id: string
}

export function ListDetail({ id }: ListDetailProps) {
    const router = useRouter()
    const { data: list, isLoading, error } = useList(id)

    const addMutation = useAddItem()
    const updateMutation = useUpdateItem()
    const toggleMutation = useToggleItem()
    const deleteMutation = useDeleteItem()
    const deleteOldItems = useDeleteOldCheckedItems(id)

    useEffect(() => {
        deleteOldItems.mutate()
    }, [])

    const { uncheckedItems, checkedItems } = useMemo(() => {
        if (!list?.items) return { uncheckedItems: [], checkedItems: [] }

        const unchecked = list.items
            .filter((item) => !item.is_checked)
            .sort((a, b) => a.position - b.position)

        const checked = list.items
            .filter((item) => item.is_checked)
            .sort((a, b) => a.position - b.position)

        return { uncheckedItems: unchecked, checkedItems: checked }
    }, [list?.items])

    function handleToggle(itemId: string, isChecked: boolean): void {
        toggleMutation.mutate({ id: itemId, listId: id, isChecked })
    }

    function handleUpdate(itemId: string, text: string): void {
        updateMutation.mutate({ id: itemId, listId: id, text })
    }

    function handleDelete(itemId: string): void {
        deleteMutation.mutate({ id: itemId, listId: id })
    }

    function handleAdd(text: string): void {
        addMutation.mutate({ listId: id, text })
    }

    if (isLoading) {
        return (
            <div className="p-4">
                <p className="text-zinc-500">Loading...</p>
            </div>
        )
    }

    if (error || !list) {
        return (
            <div className="p-4">
                <p className="text-red-500">Failed to load list</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b">
                <button
                    onClick={() => router.back()}
                    className="mb-2 text-zinc-500 hover:text-zinc-700"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-semibold">{list.title}</h1>
                {list.description && (
                    <p className="text-sm text-zinc-500 mt-1">{list.description}</p>
                )}
            </div>

            <div className="flex-1 overflow-auto px-4">
                {uncheckedItems.map((item) => (
                    <ListItem
                        key={item.id}
                        item={item}
                        onToggle={handleToggle}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                ))}

                <AddItemInput onAdd={handleAdd} isAdding={addMutation.isPending} />

                {checkedItems.length > 0 && (
                    <div className="my-4 border-t border-zinc-200" />
                )}

                {checkedItems.map((item) => (
                    <ListItem
                        key={item.id}
                        item={item}
                        onToggle={handleToggle}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                ))}
            </div>
        </div>
    )
}
