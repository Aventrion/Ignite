'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import Avatar from '@/components/user/Avatar'
import { Heart } from 'lucide-react'

interface MessageHeaderProps {
  name: string
  images: string[]
  backHref?: string
}

export default function MessageHeader({
  name,
  images,
  backHref = '/matches',
}: MessageHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
        <Link
          href={backHref}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-6 h-6 text-gray-600" />
        </Link>
        <Avatar
          src={images[0]}
          alt={name}
          size="sm"
          className="ring-2 ring-primary-100"
          fallbackIcon={<Heart className="w-6 h-6 text-gray-400" />}
        />
        <div>
          <h2 className="font-bold text-gray-900 text-lg">{name}</h2>
          <p className="text-xs text-gray-500">Online</p>
        </div>
      </div>
    </div>
  )
}

