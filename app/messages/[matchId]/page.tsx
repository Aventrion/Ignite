'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Textarea from '@/components/ui/Textarea'
import PageLayout from '@/components/layout/PageLayout'
import Loading from '@/components/ui/Loading'
import MessageHeader from '@/components/messages/MessageHeader'
import MessageBubble from '@/components/messages/MessageBubble'
import { Send } from 'lucide-react'
import { useMessages } from '@/lib/hooks/useMessages'

interface MatchDetail {
  id: string
  otherUser: {
    id: string
    name: string
    images: string[]
    age: number
  }
}

export default function MessagesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const matchId = params.matchId as string
  const [newMessage, setNewMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [matchDetail, setMatchDetail] = useState<MatchDetail | null>(null)
  const [isMatchLoading, setIsMatchLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { messages, isLoading, sendMessage: sendMessageHook } = useMessages(
    matchId || null,
    session?.user?.id
  )

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }
  }, [status, router])

  useEffect(() => {
    if (!matchId) return

    let isMounted = true
    const fetchMatchDetail = async () => {
      try {
        setIsMatchLoading(true)
        const response = await fetch(`/api/matches/${matchId}`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || 'Failed to load conversation')
        }

        if (isMounted) {
          setMatchDetail(data)
        }
      } catch (error: any) {
        if (isMounted) {
          toast.error(error.message || 'Failed to load conversation')
          router.push('/messages')
        }
      } finally {
        if (isMounted) {
          setIsMatchLoading(false)
        }
      }
    }

    fetchMatchDetail()

    return () => {
      isMounted = false
    }
  }, [matchId, router])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const sendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || isSending || !matchId || !matchDetail) return

    const content = newMessage.trim()
    setNewMessage('')
    setIsSending(true)

    try {
      await sendMessageHook(content, matchId)
      // Focus back on input after sending
      setTimeout(() => {
        inputRef.current?.focus()
      }, 100)
    } catch (error) {
      setNewMessage(content)
    } finally {
      setIsSending(false)
    }
  }, [newMessage, isSending, matchId, matchDetail, sendMessageHook])

  if (status === 'loading' || isLoading || isMatchLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Loading messages">
        <Loading size="lg" text="Loading messages..." />
      </div>
    )
  }

  if (!matchDetail) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Loading size="lg" text="Loading conversation..." />
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout className="flex flex-col h-screen">
      <MessageHeader
        name={matchDetail.otherUser.name}
        images={matchDetail.otherUser.images}
      />

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 overflow-y-auto overscroll-contain">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500 text-center">
              No messages yet. Start the conversation!
            </p>
          </div>
        ) : (
          <div className="space-y-3" role="log" aria-live="polite" aria-atomic="false">
            {messages.map((message) => {
              const isOwn = message.senderId === session?.user?.id
              return (
                <MessageBubble
                  key={message.id}
                  content={message.content}
                  createdAt={message.createdAt}
                  isOwn={isOwn}
                />
              )
            })}
            <div ref={messagesEndRef} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="bg-white border-t border-gray-200 sticky bottom-16 shadow-lg z-10">
        <form
          onSubmit={sendMessage}
          className="max-w-4xl mx-auto px-4 py-4 flex gap-3"
          noValidate
        >
          <Textarea
            ref={inputRef}
            rows={1}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 resize-none rounded-2xl min-h-[48px] max-h-36"
            maxLength={1000}
            aria-label="Message input"
            autoComplete="off"
            disabled={isSending}
            onKeyDown={(e) => {
              // Allow Shift+Enter for new line, Enter alone sends
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void sendMessage(e)
              }
            }}
          />
          <Button
            type="submit"
            disabled={!newMessage.trim() || isSending}
            isLoading={isSending}
            className="rounded-full w-12 h-12 p-0 flex items-center justify-center flex-shrink-0"
            aria-label={isSending ? 'Sending message...' : 'Send message'}
          >
            <Send className="w-5 h-5" aria-hidden="true" />
          </Button>
        </form>
        {newMessage.length > 800 && (
          <div className="max-w-4xl mx-auto px-4 pb-2">
            <p className="text-xs text-gray-500 text-right" role="status" aria-live="polite">
              {newMessage.length} / 1000 characters
            </p>
          </div>
        )}
      </div>
    </PageLayout>
  )
}
