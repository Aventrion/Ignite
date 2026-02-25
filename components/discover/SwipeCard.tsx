'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useMotionValue, useTransform, PanInfo } from 'framer-motion'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Image from 'next/image'
import { Heart, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SwipeCardProps {
  name: string
  age: number
  bio?: string | null
  images: string[]
  onLike: () => void
  onPass: () => void
  isSwiping?: boolean
  currentIndex: number
  totalCount: number
}

const SWIPE_THRESHOLD = 50
const ROTATION_MULTIPLIER = 0.1

export default function SwipeCard({
  name,
  age,
  bio,
  images,
  onLike,
  onPass,
  isSwiping = false,
  currentIndex,
  totalCount,
}: SwipeCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-300, 300], [-15, 15])
  const opacity = useTransform(x, [-300, -SWIPE_THRESHOLD, 0, SWIPE_THRESHOLD, 300], [0, 1, 1, 1, 0])
  const cardRef = useRef<HTMLDivElement>(null)

  const handleDragEnd = useCallback((_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setIsDragging(false)
    const offset = info.offset.x
    const velocity = info.velocity.x

    if (Math.abs(offset) > SWIPE_THRESHOLD || Math.abs(velocity) > 500) {
      if (offset > 0 || velocity > 0) {
        onLike()
      } else {
        onPass()
      }
    } else {
      // Snap back to center
      x.set(0)
    }
  }, [x, onLike, onPass])

  const handleNextImage = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev + 1) % images.length)
  }, [images.length])

  const handlePrevImage = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length)
  }, [images.length])

  // Reset image index when card changes
  useEffect(() => {
    setCurrentImageIndex(0)
    x.set(0)
  }, [currentIndex, x])

  const currentImage = images[currentImageIndex] || images[0]

  return (
    <>
      <div className="mb-4 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Discover</h1>
        <p className="text-sm text-gray-500" aria-live="polite">
          {currentIndex + 1} of {totalCount}
        </p>
      </div>
      <motion.div
        ref={cardRef}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        style={{ x, rotate, opacity }}
        whileTap={{ cursor: 'grabbing' }}
        className="touch-none"
        aria-label={`Profile card for ${name}, age ${age}`}
      >
        <Card className="overflow-hidden p-0 shadow-xl border-0 cursor-grab active:cursor-grabbing">
          <div className="relative h-[500px] bg-gradient-to-br from-gray-100 to-gray-200">
            {currentImage ? (
              <>
                <Image
                  src={currentImage}
                  alt={`${name}'s photo ${currentImageIndex + 1} of ${images.length}`}
                  fill
                  className="object-cover"
                  priority={currentImageIndex === 0}
                  sizes="(max-width: 768px) 100vw, 400px"
                  quality={85}
                />
                {images.length > 1 && (
                  <>
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-1">
                      {images.map((_, idx) => (
                        <div
                          key={idx}
                          className={cn(
                            'h-1.5 rounded-full transition-all',
                            idx === currentImageIndex
                              ? 'w-8 bg-white'
                              : 'w-1.5 bg-white/50'
                          )}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                      aria-label="Previous image"
                      disabled={isSwiping}
                    >
                      <ChevronLeft className="w-6 h-6 text-gray-900" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-2 shadow-lg transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                      aria-label="Next image"
                      disabled={isSwiping}
                    >
                      <ChevronRight className="w-6 h-6 text-gray-900" />
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                <div className="text-center">
                  <Heart className="w-16 h-16 mx-auto mb-2 opacity-50" aria-hidden="true" />
                  <p>No image</p>
                </div>
              </div>
            )}
          </div>
          <div className="p-6 bg-white">
            <div className="mb-3">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">
                {name}, {age}
              </h2>
              {bio && (
                <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">{bio}</p>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <Button
                variant="outline"
                className="flex-1 h-12 text-lg font-semibold hover:bg-red-50 hover:border-red-300 transition-colors"
                onClick={onPass}
                disabled={isSwiping || isDragging}
                aria-label={`Pass on ${name}`}
              >
                <X className="w-6 h-6" aria-hidden="true" />
              </Button>
              <Button
                variant="primary"
                className="flex-1 h-12 text-lg font-semibold shadow-lg hover:shadow-xl transition-shadow"
                onClick={onLike}
                disabled={isSwiping || isDragging}
                isLoading={isSwiping}
                aria-label={`Like ${name}`}
              >
                <Heart className="w-6 h-6" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
      {isDragging && (
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            {x.get() > 0 ? 'Release to like' : x.get() < 0 ? 'Release to pass' : ''}
          </p>
        </div>
      )}
    </>
  )
}

