import Link from 'next/link'
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { Compass, Heart, MessageCircle, User } from 'lucide-react'
import { authOptions } from '@/lib/auth'
import PageLayout from '@/components/layout/PageLayout'
import PageHeader from '@/components/layout/PageHeader'
import Card from '@/components/ui/Card'

const quickActions = [
  {
    href: '/discover',
    title: 'Discover People',
    description: 'Swipe through new profiles and find potential matches.',
    icon: Compass,
  },
  {
    href: '/matches',
    title: 'View Matches',
    description: 'See people you matched with and open conversations.',
    icon: Heart,
  },
  {
    href: '/messages',
    title: 'Open Messages',
    description: 'Continue chats with your matches in one place.',
    icon: MessageCircle,
  },
  {
    href: '/profile',
    title: 'Edit Profile',
    description: 'Update your profile details and preferences.',
    icon: User,
  },
]

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    redirect('/auth/signin')
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader
          title={`Welcome, ${session.user.name || 'there'}`}
          subtitle="Use Home as your starting point for the app."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.href} href={action.href} className="block">
                <Card className="h-full transition-all hover:shadow-lg hover:-translate-y-0.5">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-primary-700" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">{action.title}</h2>
                      <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </PageLayout>
  )
}
