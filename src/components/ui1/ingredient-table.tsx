import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconButton } from '@/components/ui1/icon-button'
import { IconEdit, IconDelete } from '@/components/ui1/icons'

export interface IngredientTableRow {
    id: string
    name: string
    protein: number
    carbs: number
    fibre: number
    fats: number
}

export interface IngredientTableProps {
    rows: IngredientTableRow[]
    onEdit: (id: string) => void
    onDelete: (id: string) => void
    className?: string
}

export function IngredientTable({
    rows,
    onEdit,
    onDelete,
    className,
}: IngredientTableProps) {
    return (
        <div className={cn("w-full overflow-x-auto", className)}>
            <div className="min-w-max">
                {/* Header */}
                <div className="flex flex-row border-b border-border h-12 items-center">
                    <div className="sticky left-0 z-10 w-[160px] bg-white text-label font-medium text-subtle-dark px-2 shrink-0">
                        Name
                    </div>
                    <div className="w-[72px] text-label font-medium text-subtle-dark px-2 text-right shrink-0">
                        Protein
                    </div>
                    <div className="w-[72px] text-label font-medium text-subtle-dark px-2 text-right shrink-0">
                        Carbs
                    </div>
                    <div className="w-[72px] text-label font-medium text-subtle-dark px-2 text-right shrink-0">
                        Fibre
                    </div>
                    <div className="w-[72px] text-label font-medium text-subtle-dark px-2 text-right shrink-0">
                        Fats
                    </div>
                    <div className="w-[72px] text-label font-medium text-subtle-dark px-2 text-right shrink-0">
                        Actions
                    </div>
                </div>

                {/* Rows */}
                {rows.map((row) => (
                    <div
                        key={row.id}
                        className="flex flex-row border-b border-border h-[48px] items-center"
                    >
                        <div className="sticky left-0 z-10 w-[160px] bg-white text-body-s font-medium text-dark px-2 shrink-0 truncate border-r border-transparent">
                            {/* Note: sticky needs background to cover scrolled content. Added bg-white. */}
                            {row.name}
                        </div>
                        <div className="w-[72px] text-body-s font-medium text-dark px-2 text-right shrink-0">
                            {Math.round(row.protein)}
                        </div>
                        <div className="w-[72px] text-body-s font-medium text-dark px-2 text-right shrink-0">
                            {Math.round(row.carbs)}
                        </div>
                        <div className="w-[72px] text-body-s font-medium text-dark px-2 text-right shrink-0">
                            {Math.round(row.fibre)}
                        </div>
                        <div className="w-[72px] text-body-s font-medium text-dark px-2 text-right shrink-0">
                            {Math.round(row.fats)}
                        </div>
                        <div className="w-[72px] flex items-center justify-end px-2 gap-1 shrink-0">
                            <IconButton
                                icon={<IconEdit className="w-5 h-5" />}
                                ariaLabel="Edit"
                                onClick={() => onEdit(row.id)}
                                className="w-5 h-5"
                            />
                            <IconButton
                                icon={<IconDelete className="w-5 h-5" />}
                                ariaLabel="Delete"
                                onClick={() => onDelete(row.id)}
                                className="w-5 h-5"
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
