import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAuthenticatedUserId } from '@/lib/request-auth'

export const dynamic = 'force-dynamic'

interface RouteContext {
  params: {
    matchId: string
  }
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const userId = await getAuthenticatedUserId(_request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const match = await prisma.match.findFirst({
      where: {
        id: context.params.matchId,
        OR: [{ user1Id: userId }, { user2Id: userId }],
      },
      include: {
        user1: {
          select: {
            id: true,
            name: true,
            images: true,
            age: true,
          },
        },
        user2: {
          select: {
            id: true,
            name: true,
            images: true,
            age: true,
          },
        },
      },
    })

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 })
    }

    const otherUser = match.user1Id === userId ? match.user2 : match.user1

    return NextResponse.json({
      id: match.id,
      otherUser,
      createdAt: match.createdAt,
      lastMessageAt: match.lastMessageAt,
    })
  } catch (error) {
    console.error('Get match detail error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
