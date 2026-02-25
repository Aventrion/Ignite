import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAuthenticatedUserId } from '@/lib/request-auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const matches = await prisma.match.findMany({
      where: {
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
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
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    })

    const formattedMatches = matches.map((match) => {
      const otherUser = match.user1Id === userId ? match.user2 : match.user1
      return {
        id: match.id,
        user: otherUser,
        lastMessage: match.messages[0] || null,
        createdAt: match.createdAt,
        lastMessageAt: match.lastMessageAt,
      }
    })

    return NextResponse.json(formattedMatches)
  } catch (error) {
    console.error('Get matches error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


