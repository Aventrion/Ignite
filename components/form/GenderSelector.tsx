'use client'

import { cn } from '@/lib/utils'

interface GenderSelectorProps {
  value: string
  onChange: (value: string) => void
  options?: readonly string[]
  disabled?: boolean
  error?: string
  className?: string
}

const defaultOptions = ['male', 'female', 'non-binary', 'other'] as const

export default function GenderSelector({
  value,
  onChange,
  options = defaultOptions,
  disabled = false,
  error,
  className,
  ...props
}: GenderSelectorProps) {
  return (
    <div className={cn('w-full', className)} {...props}>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Gender
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={cn(
          'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:bg-gray-100 bg-white',
          error ? 'border-red-500' : 'border-gray-300'
        )}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}

