import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { swipeSchema } from '@/lib/validations'
import { getAuthenticatedUserId } from '@/lib/request-auth'
import { sendPushToUser } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = swipeSchema.parse(body)

    // Check if already swiped
    const existingSwipe = await prisma.swipe.findUnique({
      where: {
        swipedBy_swipedOn: {
          swipedBy: userId,
          swipedOn: validatedData.swipedOnId,
        },
      },
    })

    if (existingSwipe) {
      return NextResponse.json(
        { error: 'Already swiped on this user' },
        { status: 400 }
      )
    }

    // Create swipe
    const swipe = await prisma.swipe.create({
      data: {
        swipedBy: userId,
        swipedOn: validatedData.swipedOnId,
        action: validatedData.action,
      },
    })

    // Check for mutual like (match)
    if (validatedData.action === 'like') {
      const mutualSwipe = await prisma.swipe.findUnique({
        where: {
          swipedBy_swipedOn: {
            swipedBy: validatedData.swipedOnId,
            swipedOn: userId,
          },
        },
      })

      if (mutualSwipe && mutualSwipe.action === 'like') {
        // Create match
        const user1Id = userId < validatedData.swipedOnId
          ? userId
          : validatedData.swipedOnId
        const user2Id = userId < validatedData.swipedOnId
          ? validatedData.swipedOnId 
          : userId

        const match = await prisma.match.upsert({
          where: {
            user1Id_user2Id: {
              user1Id,
              user2Id,
            },
          },
          update: {},
          create: {
            user1Id,
            user2Id,
          },
        })

        const [currentUser, otherUser] = await Promise.all([
          prisma.user.findUnique({
            where: { id: userId },
            select: { name: true },
          }),
          prisma.user.findUnique({
            where: { id: validatedData.swipedOnId },
            select: { name: true },
          }),
        ])

        await Promise.all([
          sendPushToUser(userId, {
            title: "It's a match!",
            body: `You matched with ${otherUser?.name || 'someone new'}.`,
            data: { type: 'match', matchId: match.id },
          }),
          sendPushToUser(validatedData.swipedOnId, {
            title: "It's a match!",
            body: `You matched with ${currentUser?.name || 'someone new'}.`,
            data: { type: 'match', matchId: match.id },
          }),
        ])

        return NextResponse.json({
          swipe,
          match,
          isMatch: true,
        })
      }
    }

    return NextResponse.json({
      swipe,
      isMatch: false,
    })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Swipe error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


