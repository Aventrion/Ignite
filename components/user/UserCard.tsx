'use client'

import Link from 'next/link'
import { memo } from 'react'
import { format, isToday, isYesterday } from 'date-fns'
import Card from '@/components/ui/Card'
import Avatar from '@/components/user/Avatar'
import { MessageCircle, Heart } from 'lucide-react'

interface UserCardProps {
  id: string
  name: string
  age: number
  images: string[]
  lastMessage?: {
    content: string
    createdAt: string
  } | null
  href?: string
  showMessageIcon?: boolean
}

function UserCard({
  id,
  name,
  age,
  images,
  lastMessage,
  href,
  showMessageIcon = true,
}: UserCardProps) {
  const formatLastMessageTime = (dateString: string) => {
    const date = new Date(dateString)
    if (isToday(date)) {
      return format(date, 'HH:mm')
    } else if (isYesterday(date)) {
      return 'Yesterday'
    } else {
      return format(date, 'MMM d')
    }
  }

  const content = (
    <Card className="hover:shadow-xl transition-all duration-300 cursor-pointer border-0 shadow-md hover:scale-[1.02] focus-within:ring-2 focus-within:ring-primary-500">
      <div className="flex items-center gap-4">
        <Avatar
          src={images[0]}
          alt={`${name}'s profile picture`}
          size="md"
          className="ring-2 ring-primary-100"
          fallbackIcon={<Heart className="w-8 h-8 text-gray-400" aria-hidden="true" />}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h3 className="font-bold text-gray-900 truncate text-lg">
              {name}, {age}
            </h3>
            {lastMessage && (
              <span className="text-xs text-gray-400 flex-shrink-0" aria-label={`Last message at ${formatLastMessageTime(lastMessage.createdAt)}`}>
                {formatLastMessageTime(lastMessage.createdAt)}
              </span>
            )}
          </div>
          {lastMessage ? (
            <p className="text-sm text-gray-600 truncate" title={lastMessage.content}>
              {lastMessage.content}
            </p>
          ) : (
            <p className="text-sm text-primary-600 font-medium">
              New match! Say hello 👋
            </p>
          )}
        </div>
        {showMessageIcon && (
          <MessageCircle className="w-6 h-6 text-primary-600 flex-shrink-0" aria-hidden="true" />
        )}
      </div>
    </Card>
  )

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-lg">
        {content}
      </Link>
    )
  }

  return content
}

export default memo(UserCard)
