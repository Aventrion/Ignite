'use client'

import { cn } from '@/lib/utils'

interface InterestedInSelectorProps {
  value: string[]
  onChange: (value: string[]) => void
  options?: readonly string[]
  disabled?: boolean
  error?: string
  className?: string
}

const defaultOptions = ['male', 'female', 'non-binary', 'other'] as const

export default function InterestedInSelector({
  value = [],
  onChange,
  options = defaultOptions,
  disabled = false,
  error,
  className,
  ...props
}: InterestedInSelectorProps) {
  const toggleOption = (option: string) => {
    if (disabled) return
    const newValue = value.includes(option)
      ? value.filter((v) => v !== option)
      : [...value, option]
    onChange(newValue)
  }

  const id = `interested-in-${Math.random().toString(36).substr(2, 9)}`
  const errorId = `${id}-error`

  return (
    <div className={cn('w-full', className)} {...props}>
      <label 
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        Interested In <span className="text-red-500">*</span>
      </label>
      <div 
        className="flex flex-wrap gap-2"
        role="group"
        aria-labelledby={id}
        aria-describedby={error ? errorId : undefined}
      >
        {options.map((option) => {
          const isSelected = value.includes(option)
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggleOption(option)}
              disabled={disabled}
              aria-pressed={isSelected}
              className={cn(
                'px-4 py-2 rounded-lg border transition-all font-medium',
                'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2',
                isSelected
                  ? 'bg-primary-600 text-white border-primary-600 shadow-md hover:bg-primary-700'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-primary-500 hover:bg-primary-50',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </button>
          )
        })}
      </div>
      {error && (
        <p 
          id={errorId}
          className="mt-1 text-sm text-red-600" 
          role="alert"
          aria-live="polite"
        >
          {error}
        </p>
      )}
      {value.length === 0 && !error && (
        <p className="text-sm text-gray-500 mt-2">
          Select at least one preference
        </p>
      )}
      {value.length > 0 && !error && (
        <p className="text-xs text-gray-500 mt-1">
          {value.length} {value.length === 1 ? 'preference' : 'preferences'} selected
        </p>
      )}
    </div>
  )
}

