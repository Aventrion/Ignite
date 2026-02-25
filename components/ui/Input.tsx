'use client'

import { InputHTMLAttributes, forwardRef, useEffect, useRef, useId, useState, type CSSProperties, type MutableRefObject } from 'react'
import { cn } from '@/lib/utils'
import { Eye, EyeOff } from 'lucide-react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  showPasswordToggle?: boolean
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, type = 'text', style, showPasswordToggle, ...props }, ref) => {
    const id = useId()
    const errorId = `${id}-error`
    const inputId = props.id || id
    const inputRef = useRef<HTMLInputElement | null>(null)
    const [showPassword, setShowPassword] = useState(false)
    const isPassword = type === 'password'
    const inputType = isPassword && showPasswordToggle && showPassword ? 'text' : type
    
    // Combine refs using a callback ref
    const setRefs = (element: HTMLInputElement | null) => {
      inputRef.current = element
      if (typeof ref === 'function') {
        ref(element)
      } else if (ref) {
        ;(ref as MutableRefObject<HTMLInputElement | null>).current = element
      }
    }

    // Optimized text color application - only when needed
    useEffect(() => {
      const input = inputRef.current
      if (!input) return

      // Apply color once on mount
      const applyColor = () => {
        input.style.setProperty('color', '#000000', 'important')
        input.style.setProperty('-webkit-text-fill-color', '#000000', 'important')
        input.style.setProperty('caret-color', '#000000', 'important')
      }
      
      // Apply immediately
      applyColor()
      
      // Only apply on key input events (typing) - throttled
      let rafId: number | null = null
      const handleInput = () => {
        if (rafId) return
        rafId = requestAnimationFrame(() => {
          applyColor()
          rafId = null
        })
      }
      
      // Only listen to essential events
      input.addEventListener('input', handleInput, { passive: true })
      input.addEventListener('focus', applyColor, { passive: true })
      
      return () => {
        input.removeEventListener('input', handleInput)
        input.removeEventListener('focus', applyColor)
        if (rafId) cancelAnimationFrame(rafId)
      }
    }, [])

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
        <div className="relative">
          <input
            ref={setRefs}
            id={inputId}
            type={inputType}
            data-input-text="visible"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors bg-white text-gray-900 placeholder:text-gray-400 force-text-visible',
              error
                ? 'border-red-500 focus:ring-red-500'
                : 'border-gray-300',
              isPassword && showPasswordToggle && 'pr-10',
              className
            )}
            tabIndex={props.tabIndex ?? 0}
            onFocus={(e) => {
              props.onFocus?.(e)
            }}
            onClick={(e) => {
              props.onClick?.(e)
            }}
            onMouseDown={(e) => {
              props.onMouseDown?.(e)
            }}
            style={{
              color: '#000000',
              WebkitTextFillColor: '#000000',
              caretColor: '#000000',
            } as CSSProperties}
            {...props}
          />
          {isPassword && showPasswordToggle && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded p-1"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              tabIndex={-1}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5" />
              ) : (
                <Eye className="w-5 h-5" />
              )}
            </button>
          )}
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
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
