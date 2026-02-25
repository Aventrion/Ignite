'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import PageLayout from '@/components/layout/PageLayout'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import SwipeCard from '@/components/discover/SwipeCard'
import { useUsers } from '@/lib/hooks/useUsers'

export default function DiscoverPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { users, isLoading, error, refetch } = useUsers()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
  }, [status, router])

  const handleSwipe = useCallback(async (action: 'like' | 'pass') => {
    if (currentIndex >= users.length || isSwiping) return

    const user = users[currentIndex]
    setIsSwiping(true)

    try {
      const response = await fetch('/api/swipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          swipedOnId: user.id,
          action,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Swipe failed')
      }

      if (result.isMatch && action === 'like') {
        toast.success(`It's a match with ${user.name}! 🎉`, {
          duration: 3000,
          icon: '🎉',
        })
        setTimeout(() => {
          router.push('/matches')
        }, 2000)
      } else {
        setCurrentIndex((prev) => prev + 1)
        if (currentIndex + 1 >= users.length) {
          toast.success('No more users to show. Check back later!', {
            duration: 2000,
          })
        }
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to process swipe')
    } finally {
      setIsSwiping(false)
    }
  }, [currentIndex, users, isSwiping, router])

  // Reset index when users change
  useEffect(() => {
    setCurrentIndex(0)
  }, [users.length])

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Loading profiles">
        <Loading size="lg" text="Loading profiles..." />
      </div>
    )
  }

  if (error && users.length === 0) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <EmptyState
            title="Unable to load profiles"
            description={error}
            action={{
              label: 'Try Again',
              onClick: refetch,
            }}
          />
        </div>
      </PageLayout>
    )
  }

  if (users.length === 0 || currentIndex >= users.length) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <EmptyState
            title="No more profiles"
            description="Check back later for new matches!"
            action={{
              label: 'Refresh',
              onClick: refetch,
            }}
          />
        </div>
      </PageLayout>
    )
  }

  const currentUser = users[currentIndex]

  return (
    <PageLayout>
      <div className="max-w-md mx-auto px-4 py-6">
        <SwipeCard
          name={currentUser.name}
          age={currentUser.age}
          bio={currentUser.bio}
          images={currentUser.images}
          onLike={() => handleSwipe('like')}
          onPass={() => handleSwipe('pass')}
          isSwiping={isSwiping}
          currentIndex={currentIndex}
          totalCount={users.length}
        />
      </div>
    </PageLayout>
  )
}

