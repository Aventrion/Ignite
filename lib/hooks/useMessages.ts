import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'

interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  createdAt: string
  sender: {
    id: string
    name: string
    images: string[]
  }
}

interface UseMessagesReturn {
  messages: Message[]
  isLoading: boolean
  error: string | null
  sendMessage: (content: string, matchId: string) => Promise<void>
  refetch: () => Promise<void>
}

export function useMessages(matchId: string | null, userId: string | undefined): UseMessagesReturn {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const fetchMessages = useCallback(async () => {
    if (!matchId) return

    try {
      setError(null)
      const response = await fetch(`/api/messages?matchId=${matchId}`)
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to fetch messages')
      }
      
      const data = await response.json()
      setMessages(data)
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load messages'
      setError(errorMessage)
      // Only show toast on initial load, not on polling errors
      if (isLoading) {
        toast.error(errorMessage)
      }
    } finally {
      setIsLoading(false)
    }
  }, [matchId, isLoading])

  const sendMessage = useCallback(async (content: string, matchId: string) => {
    if (!content.trim() || !userId) return

    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      content: content.trim(),
      senderId: userId,
      receiverId: '',
      createdAt: new Date().toISOString(),
      sender: {
        id: userId,
        name: 'You',
        images: [],
      },
    }

    // Optimistic update
    setMessages((prev) => [...prev, tempMessage])

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          matchId,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send message')
      }

      // Replace temp message with real one
      setMessages((prev) =>
        prev.map((m) => (m.id === tempMessage.id ? result : m))
      )
    } catch (err: any) {
      // Remove temp message on error
      setMessages((prev) => prev.filter((m) => !m.id.startsWith('temp-')))
      toast.error(err.message || 'Failed to send message')
      throw err
    }
  }, [userId])

  useEffect(() => {
    if (matchId) {
      fetchMessages()
      
      // Poll for new messages every 3 seconds
      intervalRef.current = setInterval(fetchMessages, 3000)
      
      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current)
        }
      }
    }
  }, [matchId, fetchMessages])

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    refetch: fetchMessages,
  }
}
