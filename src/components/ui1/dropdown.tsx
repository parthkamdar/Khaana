import * as React from 'react'
import { cn } from '@/lib/utils'
import { IconExpandMore } from './icons'

export interface DropdownOption {
    label: string
    value: string
}

export interface DropdownProps {
    label: string
    placeholder?: string
    options: DropdownOption[]
    value: string | null
    onChange: (value: string) => void
    className?: string
    error?: string
}

const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
    ({ label, placeholder, options, value, onChange, className, error }, ref) => {
        const [isOpen, setIsOpen] = React.useState(false)
        const dropdownRef = React.useRef<HTMLDivElement>(null)

        // Handle click outside to close
        React.useEffect(() => {
            const handleClickOutside = (event: MouseEvent) => {
                if (
                    dropdownRef.current &&
                    !dropdownRef.current.contains(event.target as Node)
                ) {
                    setIsOpen(false)
                }
            }
            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        }, [])

        const selectedOption = options.find((opt) => opt.value === value)
        const hasValue = !!value

        return (
            <div
                ref={dropdownRef}
                className={cn('relative w-full', className)}
            >
                {/* Trigger Area matching TextInput */}
                <div
                    className="relative cursor-pointer"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <div
                        className={cn(
                            'flex w-full items-center justify-between rounded-sm border p-4 text-body text-dark transition-colors',
                            error
                                ? 'border-error'
                                : isOpen
                                    ? 'border-dark'
                                    : 'border-border'
                        )}
                    >
                        <span className={cn(!selectedOption && 'text-transparent')}>
                            {selectedOption ? selectedOption.label : placeholder || label}
                        </span>
                        <IconExpandMore
                            className={cn(
                                'h-5 w-5 text-subtle-dark transition-transform',
                                isOpen && 'rotate-180'
                            )}
                        />
                    </div>

                    <label
                        className={cn(
                            'absolute left-4 transition-all pointer-events-none bg-white px-1',
                            // Float if open or has value
                            isOpen || hasValue
                                ? 'top-[-10px] text-label text-subtle-dark'
                                : 'top-4 text-body text-subtle-dark'
                        )}
                    >
                        {label}
                    </label>
                </div>

                {error && (
                    <span className="mt-1 text-label text-error block">
                        {error}
                    </span>
                )}

                {/* Dropdown Menu */}
                {isOpen && (
                    <div className="absolute z-50 mt-1 max-h-[240px] w-full overflow-auto rounded-sm border border-border bg-layer-1 shadow-elevation-2">
                        {options.map((option) => (
                            <div
                                key={option.value}
                                className={cn(
                                    'cursor-pointer px-4 py-3 text-body text-dark hover:bg-layer-2',
                                    option.value === value && 'bg-layer-2 font-semibold'
                                )}
                                onClick={() => {
                                    onChange(option.value)
                                    setIsOpen(false)
                                }}
                            >
                                {option.label}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )
    }
)
Dropdown.displayName = 'Dropdown'

export { Dropdown }
