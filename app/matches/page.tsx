'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import PageLayout from '@/components/layout/PageLayout'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import UserCard from '@/components/user/UserCard'
import { Heart } from 'lucide-react'
import { useMatches } from '@/lib/hooks/useMatches'

export default function MatchesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { matches, isLoading, error } = useMatches()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
  }, [status, router])

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Loading matches">
        <Loading size="lg" text="Loading matches..." />
      </div>
    )
  }

  if (error && matches.length === 0) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <EmptyState
            title="Unable to load matches"
            description={error}
            action={{
              label: 'Try Again',
              onClick: () => window.location.reload(),
            }}
          />
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader
          title="Your Matches"
          subtitle={`${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`}
        />

        {matches.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-20 h-20 text-gray-300 mx-auto mb-6" aria-hidden="true" />}
            title="No matches yet"
            description="Start swiping to find your perfect match!"
            action={{
              label: 'Start Discovering',
              href: '/discover',
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" role="list">
            {matches.map((match) => (
              <div key={match.id} role="listitem">
                <UserCard
                  id={match.user.id}
                  name={match.user.name}
                  age={match.user.age}
                  images={match.user.images}
                  lastMessage={match.lastMessage}
                  href={`/messages/${match.id}`}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}

