export interface User {
  id: string
  email?: string
  name: string
  age: number
  bio?: string | null
  gender?: string
  interestedIn?: string[]
  images: string[]
}

export interface Match {
  id: string
  user: User
  lastMessage: { content: string; createdAt: string } | null
  createdAt: string
}

export interface Message {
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
