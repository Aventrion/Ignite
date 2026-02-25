'use client'

import { format, isToday, isYesterday } from 'date-fns'
import { memo } from 'react'

interface MessageBubbleProps {
  content: string
  createdAt: string
  isOwn: boolean
}

function MessageBubble({
  content,
  createdAt,
  isOwn,
}: MessageBubbleProps) {
  const date = new Date(createdAt)
  let timeString: string

  if (isToday(date)) {
    timeString = format(date, 'HH:mm')
  } else if (isYesterday(date)) {
    timeString = `Yesterday ${format(date, 'HH:mm')}`
  } else {
    timeString = format(date, 'MMM d, HH:mm')
  }

  return (
    <div 
      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
      role="listitem"
    >
      <div
        className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm break-words ${
          isOwn
            ? 'bg-primary-600 text-white rounded-br-md'
            : 'bg-white text-gray-900 rounded-bl-md border border-gray-100'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{content}</p>
        <p
          className={`text-xs mt-2 ${
            isOwn ? 'text-primary-100' : 'text-gray-400'
          }`}
          aria-label={`Sent at ${timeString}`}
        >
          {timeString}
        </p>
      </div>
    </div>
  )
}

export default memo(MessageBubble)
