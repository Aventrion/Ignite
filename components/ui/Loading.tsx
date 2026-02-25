'use client'

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  ariaLabel?: string
}

export default function Loading({ size = 'md', text, ariaLabel }: LoadingProps) {
  const sizes = {
    sm: 'h-6 w-6',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  }

  const label = ariaLabel || text || 'Loading'

  return (
    <div 
      className="flex flex-col items-center justify-center gap-4"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div
        className={`animate-spin rounded-full border-b-2 border-primary-600 ${sizes[size]}`}
        aria-hidden="true"
      />
      {text && (
        <p className="text-gray-600" aria-live="polite">
          {text}
        </p>
      )}
      <span className="sr-only">{label}</span>
    </div>
  )
}


