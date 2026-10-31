'use client'

import { useState } from 'react'
import { BottomSheet, TextInput, FormFooter } from '@/components/ui1'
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
    const [prevOpen, setPrevOpen] = useState(false)
    const [prevList, setPrevList] = useState<List | null | undefined>(undefined)

    if (open !== prevOpen || list !== prevList) {
        setPrevOpen(open)
        setPrevList(list)
        if (open) {
            setTitle(list ? list.title : '')
            setDescription(list ? (list.description ?? '') : '')
        }
    }

    const createMutation = useCreateList()
    const updateMutation = useUpdateList()

    const handleSave = async () => {
        if (!title.trim()) return

        if (list) {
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
        <BottomSheet
            open={open}
            onClose={() => onOpenChange(false)}
            title={list ? "Edit list" : "New list"}
            showCloseButton={true}
        >
            <div className="flex flex-col gap-4">
                <TextInput
                    label="List name"
                    placeholder="Enter something..."
                    value={title}
                    onChange={setTitle}
                />
                <TextInput
                    label="Description"
                    placeholder="Enter something..."
                    value={description}
                    onChange={setDescription}
                />
            </div>

            <div className="mt-6">
                <FormFooter
                    onCancel={() => onOpenChange(false)}
                    onSave={handleSave}
                    isLoading={isPending}
                    disabled={!title.trim()}
                />
            </div>
        </BottomSheet>
    )
}
