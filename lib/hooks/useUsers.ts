import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'

interface User {
  id: string
  name: string
  age: number
  bio: string | null
  images: string[]
  location: any
  gender: string
}

interface UseUsersReturn {
  users: User[]
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useUsers(): UseUsersReturn {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch('/api/users/discover')
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to fetch users')
      }
      
      const data = await response.json()
      setUsers(data)
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to load users'
      setError(errorMessage)
      toast.error(errorMessage)
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  return {
    users,
    isLoading,
    error,
    refetch: fetchUsers,
  }
}
