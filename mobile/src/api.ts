import { API_BASE_URL } from './config'
import type { Match, Message, User } from './types'

interface ApiOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  token?: string | null
  body?: unknown
}

async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = 'GET', token, body } = options
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const json = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(json.error || 'Request failed')
  }
  return json as T
}

export async function mobileSignIn(email: string, password: string) {
  return apiRequest<{ token: string; user: User }>('/api/mobile/auth/signin', {
    method: 'POST',
    body: { email, password },
  })
}

export async function mobileSignUp(payload: {
  email: string
  password: string
  name: string
  age: number
  gender: string
  interestedIn: string[]
  bio?: string
}) {
  return apiRequest<{ token: string; user: User }>('/api/mobile/auth/signup', {
    method: 'POST',
    body: payload,
  })
}

export async function getDiscoverUsers(token: string) {
  return apiRequest<User[]>('/api/users/discover', { token })
}

export async function swipeUser(token: string, swipedOnId: string, action: 'like' | 'pass') {
  return apiRequest<{ isMatch: boolean }>('/api/swipes', {
    method: 'POST',
    token,
    body: { swipedOnId, action },
  })
}

export async function getMatches(token: string) {
  return apiRequest<Match[]>('/api/matches', { token })
}

export async function getMatchDetail(token: string, matchId: string) {
  return apiRequest<{ id: string; otherUser: User }>(`/api/matches/${matchId}`, { token })
}

export async function getMessages(token: string, matchId: string) {
  return apiRequest<Message[]>(`/api/messages?matchId=${encodeURIComponent(matchId)}`, { token })
}

export async function sendMessage(token: string, matchId: string, content: string) {
  return apiRequest<Message>('/api/messages', {
    method: 'POST',
    token,
    body: { matchId, content },
  })
}

export async function getMyProfile(token: string) {
  return apiRequest<User>('/api/users/me', { token })
}

export async function updateMyProfile(token: string, patch: Partial<User>) {
  return apiRequest<User>('/api/users/me', {
    method: 'PATCH',
    token,
    body: patch,
  })
}

export async function registerNotificationToken(token: string, pushToken: string) {
  return apiRequest<{ id: string }>('/api/notifications/token', {
    method: 'POST',
    token,
    body: {
      platform: 'expo',
      token: pushToken,
      enabled: true,
    },
  })
}

export async function removeNotificationToken(token: string, pushToken: string) {
  return apiRequest<{ success: boolean }>(
    `/api/notifications/token?token=${encodeURIComponent(pushToken)}`,
    {
      method: 'DELETE',
      token,
    }
  )
}
