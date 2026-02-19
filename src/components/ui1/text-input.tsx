import * as React from 'react'
import { cn } from '@/lib/utils'

export interface TextInputProps
    extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    label: string
    value: string
    onChange: (value: string) => void
    error?: string
    className?: string
    suffix?: React.ReactNode
}

const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
    ({ className, label, value, onChange, error, suffix, ...props }, ref) => {
        const hasValue = value.length > 0;

        return (
            <div className={cn('relative w-full', className)}>
                <div className="relative">
                    <input
                        ref={ref}
                        type="text"
                        className={cn(
                            'peer block w-full rounded-sm border p-4 text-body text-dark placeholder-transparent focus:outline-none transition-colors',
                            suffix && 'pr-12',
                            error
                                ? 'border-error focus:border-error'
                                : 'border-border focus:border-dark'
                        )}
                        placeholder={label} // Required for peer-placeholder-shown to work if value is empty, but we manage state via JS too or just rely on peer
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        {...props}
                    />
                    <label
                        className={cn(
                            'absolute left-4 transition-all pointer-events-none',
                            // Default state (mimicking placeholder)
                            'text-subtle-dark',
                            // Float state condition: has focus (peer-focus) OR has value (not peer-placeholder-shown)
                            'peer-focus:top-[-10px] peer-focus:bg-white peer-focus:px-1 peer-focus:text-label peer-focus:text-subtle-dark',
                            // If value is present, float it
                            hasValue
                                ? 'top-[-10px] bg-white px-1 text-label text-subtle-dark'
                                : 'top-4 text-body peer-focus:top-[-10px] peer-focus:text-label'
                        )}
                    >
                        {label}
                    </label>
                    {suffix && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {suffix}
                        </div>
                    )}
                </div>

                {
                    error && (
                        <span className="mt-1 text-label text-error block">
                            {error}
                        </span>
                    )
                }
            </div >
        )
    }
)
TextInput.displayName = 'TextInput'

export { TextInput }
