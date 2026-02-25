'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import PageLayout from '@/components/layout/PageLayout'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import EmptyState from '@/components/ui/EmptyState'
import Avatar from '@/components/user/Avatar'
import { MessageCircle } from 'lucide-react'
import { useMatches } from '@/lib/hooks/useMatches'

export default function MessagesInboxPage() {
  const { status } = useSession()
  const router = useRouter()
  const { matches, isLoading, error, refetch } = useMatches()

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    }
  }, [status, router])

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Loading conversations">
        <Loading size="lg" text="Loading conversations..." />
      </div>
    )
  }

  if (error && matches.length === 0) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <EmptyState
            title="Unable to load messages"
            description={error}
            action={{ label: 'Try Again', onClick: refetch }}
          />
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader
          title="Messages"
          subtitle={`${matches.length} ${matches.length === 1 ? 'conversation' : 'conversations'}`}
        />

        {matches.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="w-20 h-20 text-gray-300 mx-auto mb-6" aria-hidden="true" />}
            title="No conversations yet"
            description="Match with someone to start chatting."
            action={{ label: 'Find Matches', href: '/discover' }}
          />
        ) : (
          <div className="space-y-3">
            {matches.map((match) => (
              <Link
                key={match.id}
                href={`/messages/${match.id}`}
                className="block rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md hover:border-primary-200"
              >
                <div className="flex items-center gap-3">
                  <Avatar src={match.user.images[0]} alt={match.user.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 truncate">{match.user.name}</p>
                    <p className="text-sm text-gray-500 truncate">
                      {match.lastMessage?.content || 'Start the conversation'}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
