import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'

interface Match {
  id: string
  user: {
    id: string
    name: string
    images: string[]
    age: number
  }
  lastMessage: {
    content: string
    createdAt: string
  } | null
  createdAt: string
}

interface UseMatchesReturn {
  matches: Match[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useMatches(): UseMatchesReturn {
  const [matches, setMatches] = useState<Match[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchMatches = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch('/api/matches')
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to fetch matches')
      }
      
      const data = await response.json()
      setMatches(data)
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load matches'
      setError(errorMessage)
      toast.error(errorMessage)
      setMatches([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMatches()
  }, [fetchMatches])

  return {
    matches,
    isLoading,
    error,
    refetch: fetchMatches,
  }
}
