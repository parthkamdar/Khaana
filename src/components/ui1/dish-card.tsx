import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconButton } from '@/components/ui1/icon-button'
import { IconCancel, IconFavorite, IconFavoriteFilled } from '@/components/ui1/icons'
import { MacrosBar } from '@/components/ui1/macros-bar'

export interface DishCardMacros {
    protein: number
    carbs: number
    fibre: number
    fats: number
}

export interface DishCardProps {
    variant: 'meal-plan' | 'dish-list'
    name: string
    imageUrl?: string
    macros: DishCardMacros
    lastMadeAt?: string
    description?: string
    isFavourite?: boolean
    onRemove?: () => void
    onFavouriteToggle?: () => void
    onClick?: () => void
    className?: string
}

export function DishCard({
    variant,
    name,
    imageUrl,
    macros,
    lastMadeAt,
    description,
    isFavourite,
    onRemove,
    onFavouriteToggle,
    onClick,
    className,
}: DishCardProps) {
    const ImageComponent = (
        <div className="w-24 h-24 shrink-0 bg-layer-1 overflow-hidden">
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt={name}
                    className="w-full h-full object-cover"
                />
            ) : (
                <div className="w-full h-full bg-layer-1" />
            )}
        </div>
    )

    if (variant === 'meal-plan') {
        return (
            <div
                className={cn('flex flex-row gap-2 cursor-pointer', className)}
                onClick={onClick}
            >
                {ImageComponent}
                <div className="flex flex-1 flex-col justify-between py-1">
                    <span className="text-body font-medium text-dark truncate">
                        {name}
                    </span>
                    <div className="flex flex-row justify-between items-center mt-2">
                        <MacrosBar variant="small" {...macros} />
                        <IconButton
                            icon={<IconCancel className="w-5 h-5" />}
                            ariaLabel="Remove dish"
                            onClick={(e) => {
                                e.stopPropagation()
                                onRemove?.()
                            }}
                            className="w-5 h-5"
                        />
                    </div>
                </div>
            </div>
        )
    }

    // dish-list variant
    return (
        <div
            className={cn('flex flex-row gap-2 cursor-pointer', className)}
            onClick={onClick}
        >
            {ImageComponent}
            <div className="flex flex-1 flex-col overflow-hidden">
                {lastMadeAt && (
                    <span className="text-label text-dark truncate mb-1">
                        Last made: {lastMadeAt}
                    </span>
                )}
                <span className="text-body font-medium text-dark truncate">
                    {name}
                </span>
                {description && (
                    <span className="text-body-s text-dark truncate max-h-[20px] overflow-hidden">
                        {description}
                    </span>
                )}
                <div className="flex flex-row justify-between items-center mt-3">
                    <MacrosBar variant="small" {...macros} />
                    <IconButton
                        icon={isFavourite ? <IconFavoriteFilled className="w-5 h-5 text-favourite" /> : <IconFavorite className="w-5 h-5" />}
                        ariaLabel={isFavourite ? "Remove from favorites" : "Add to favorites"}
                        onClick={(e) => {
                            e.stopPropagation()
                            onFavouriteToggle?.()
                        }}
                        className={cn("w-5 h-5", isFavourite && "text-favourite")}
                    />
                </div>
            </div>
        </div>
    )
}
