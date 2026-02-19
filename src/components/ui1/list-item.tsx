import * as React from 'react'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui1/checkbox'

export interface ListItemProps {
    id: string
    text: string
    checked: boolean
    isNew?: boolean
    placeholder?: string
    onToggle: (id: string, checked: boolean) => void
    onTextChange: (id: string, text: string) => void
    onSubmitNew?: (text: string) => void
    className?: string
}

export function ListItem({
    id,
    text,
    checked,
    isNew,
    placeholder = "Type something here...",
    onToggle,
    onTextChange,
    onSubmitNew,
    className,
}: ListItemProps) {
    const [internalText, setInternalText] = React.useState(text)

    React.useEffect(() => {
        setInternalText(text)
    }, [text])

    const handleBlur = () => {
        if (internalText !== text) {
            onTextChange(id, internalText)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            if (isNew) {
                if (internalText.trim()) {
                    onSubmitNew?.(internalText)
                    setInternalText('')
                }
            } else {
                e.currentTarget.blur()
            }
        }
    }

    return (
        <div
            className={cn(
                'flex flex-row gap-3 items-center py-3 border-b border-border w-full',
                className
            )}
        >
            <Checkbox
                checked={checked}
                onChange={(newChecked) => onToggle(id, newChecked)}
                className="shrink-0"
            />

            {checked ? (
                <span
                    className="text-body flex-1 text-subtle-dark line-through decoration-subtle-dark cursor-pointer"
                    onClick={() => onToggle(id, false)}
                >
                    {text}
                </span>
            ) : (
                <input
                    type="text"
                    value={internalText}
                    onChange={(e) => setInternalText(e.target.value)}
                    onBlur={handleBlur}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className={cn(
                        "text-body flex-1 bg-transparent border-none outline-none p-0 placeholder:text-subtle-dark/50",
                        isNew ? "text-dark" : "text-dark" // Both are text-dark/body color usually? Spec: 
                        // unchecked -> color #212529 (text-dark usually or similar)
                        // checked -> color #495057 (subtle-dark?)
                        // empty/new -> placeholder color rgba(73,80,87,0.5)
                    )}
                />
            )}
        </div>
    )
}
