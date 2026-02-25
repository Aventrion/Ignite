'use client'

import { forwardRef, InputHTMLAttributes, useId } from 'react'
import { cn } from '@/lib/utils'

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, label, error, disabled, ...props }, ref) => {
    const id = useId()
    const errorId = `${id}-error`
    const inputId = props.id || id

    return (
      <div className="w-full">
        {label && (
          <label 
            htmlFor={inputId}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          type="number"
          disabled={disabled}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors bg-white text-gray-900 placeholder:text-gray-400',
            error
              ? 'border-red-500 focus:ring-red-500'
              : 'border-gray-300',
            disabled && 'bg-gray-100 cursor-not-allowed',
            className
          )}
          style={{ 
            color: '#111827',
            WebkitTextFillColor: '#111827',
            caretColor: '#111827',
          }}
          {...props}
        />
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
      </div>
    )
  }
)

NumberInput.displayName = 'NumberInput'

export default NumberInput

