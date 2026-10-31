'use client'

import { useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DetailHeader, ListItem as UI1ListItem } from '@/components/ui1'
import { useList, useDeleteOldCheckedItems } from '../hooks/use-lists'
import { useAddItem, useUpdateItem, useToggleItem, useDeleteItem } from '../hooks/use-items'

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

    const listItems = list?.items
    const { uncheckedItems, checkedItems } = useMemo(() => {
        if (!listItems) return { uncheckedItems: [], checkedItems: [] }

        // Sort by position (assuming position exists based on previous file content)
        // If items don't have position in the type definition yet, we might need to check that.
        // But assuming generic Item type has it from supabase types.
        const sortedItems = [...listItems].sort((a, b) => (a.position || 0) - (b.position || 0))

        const unchecked = sortedItems.filter((item) => !item.is_checked)
        const checked = sortedItems.filter((item) => item.is_checked)

        return { uncheckedItems: unchecked, checkedItems: checked }
    }, [listItems])

    function handleToggle(itemId: string, isChecked: boolean): void {
        toggleMutation.mutate({ id: itemId, listId: id, isChecked })
    }

    function handleTextChange(itemId: string, text: string): void {
        if (text.trim() === '') {
            deleteMutation.mutate({ id: itemId, listId: id })
        } else {
            updateMutation.mutate({ id: itemId, listId: id, text })
        }
    }

    function handleAdd(text: string): void {
        if (!text.trim()) return
        addMutation.mutate({ listId: id, text })
    }

    if (isLoading) {
        return (
            <div className="p-6 text-subtle-dark">Loading...</div>
        )
    }

    if (error || !list) {
        return (
            <div className="p-6 text-error">Failed to load list</div>
        )
    }

    const emptyRowCount = uncheckedItems.length === 0 ? 3 : 1
    const emptyRows = Array.from({ length: emptyRowCount })

    return (
        <div className="flex flex-col h-full bg-white px-6 pt-6">
            {/* Header */}
            <DetailHeader title={list.title} onBack={() => router.back()} />

            {/* Description — below title */}
            {list.description && (
                <p className="text-body-s text-subtle-dark mt-1 truncate">
                    {list.description}
                </p>
            )}

            {/* Items area — scrollable */}
            <div className="flex-1 overflow-auto mt-6">

                {/* Unchecked items */}
                {uncheckedItems.map((item) => (
                    <UI1ListItem
                        key={item.id}
                        id={item.id}
                        text={item.text}
                        checked={false}
                        onToggle={handleToggle}
                        onTextChange={handleTextChange}
                    />
                ))}

                {/* Empty input rows — show 3 when NO unchecked items exist, otherwise show 1 */}
                {emptyRows.map((_, i) => (
                    <UI1ListItem
                        key={`new-${i}`}
                        id={`new-${i}`}
                        text=""
                        checked={false}
                        isNew={true}
                        placeholder="Type something here..."
                        onToggle={() => { }}
                        onTextChange={() => { }}
                        onSubmitNew={handleAdd}
                    />
                ))}

                {/* Completed section */}
                {checkedItems.length > 0 && (
                    <>
                        <div className="mt-4 mb-2">
                            <p className="text-label-xs font-semibold text-subtle-dark">
                                Completed items
                            </p>
                            <p className="text-label-xs font-semibold text-subtle-dark">
                                Items will disappear after 24hrs
                            </p>
                        </div>
                        {checkedItems.map((item) => (
                            <UI1ListItem
                                key={item.id}
                                id={item.id}
                                text={item.text}
                                checked={true}
                                onToggle={handleToggle}
                                onTextChange={() => { }}
                            />
                        ))}
                    </>
                )}
            </div>
        </div>
    )
}
