import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { verifyMobileAccessToken } from '@/lib/mobile-auth'

export async function getAuthenticatedUserId(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim()
    const mobileUserId = verifyMobileAccessToken(token)
    if (mobileUserId) {
      return mobileUserId
    }
  }

  const session = await getServerSession(authOptions)
  return session?.user?.id || null
}
