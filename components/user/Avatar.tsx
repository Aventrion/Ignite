'use client'

import { useState } from 'react'
import Image from 'next/image'
import { User } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AvatarProps {
  src?: string | null
  alt?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  fallbackIcon?: React.ReactNode
}

const sizes = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
}

export default function Avatar({
  src,
  alt = 'Avatar',
  size = 'md',
  className = '',
  fallbackIcon,
}: AvatarProps) {
  const [imageError, setImageError] = useState(false)
  const sizeClass = sizes[size]
  const iconSize = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }[size]

  const showImage = src && !imageError

  return (
    <div
      className={cn(
        'relative rounded-full overflow-hidden bg-gray-200 flex-shrink-0',
        sizeClass,
        className
      )}
      role="img"
      aria-label={alt}
    >
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 64px, 128px"
          quality={85}
          onError={() => setImageError(true)}
          loading="lazy"
        />
      ) : (
        <div className="flex items-center justify-center h-full" aria-hidden="true">
          {fallbackIcon || <User className={cn('text-gray-400', iconSize)} />}
        </div>
      )}
    </div>
  )
}

