'use client'

import { ReactNode } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { Heart } from 'lucide-react'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  const IconComponent = icon || <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />

  return (
    <Card className={`text-center py-12 shadow-lg ${className}`}>
      <div className="flex justify-center mb-4">{IconComponent}</div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
      {description && (
        <p className="text-gray-600 mb-6 max-w-md mx-auto">{description}</p>
      )}
      {action && (
        <div>
          {action.href ? (
            <a
              href={action.href}
              className="inline-block px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-semibold shadow-lg"
            >
              {action.label}
            </a>
          ) : action.onClick ? (
            <Button onClick={action.onClick}>{action.label}</Button>
          ) : null}
        </div>
      )}
    </Card>
  )
}

