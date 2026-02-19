import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconSearch } from './icons'

export interface SearchInputProps {
    placeholder?: string
    value: string
    onChange: (value: string) => void
    className?: string
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
    ({ className, placeholder = 'Search...', value, onChange, ...props }, ref) => {
        return (
            <div
                className={cn(
                    'flex h-[56px] items-center gap-4 rounded-full bg-layer-2 px-4',
                    className
                )}
            >
                <IconSearch className="h-5 w-5 text-subtle-dark" />
                <input
                    ref={ref}
                    type="text"
                    className="flex-1 bg-transparent text-body text-dark placeholder:text-subtle-dark focus:outline-none"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    {...props}
                />
            </div>
        )
    }
)
SearchInput.displayName = 'SearchInput'

export { SearchInput }
