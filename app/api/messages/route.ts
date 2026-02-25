import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { messageSchema } from '@/lib/validations'
import { getAuthenticatedUserId } from '@/lib/request-auth'
import { sendPushToUser } from '@/lib/notifications'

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

    const { searchParams } = new URL(request.url)
    const matchId = searchParams.get('matchId')

    if (!matchId) {
      return NextResponse.json(
        { error: 'Match ID is required' },
        { status: 400 }
      )
    }

    // Verify user is part of the match
    const match = await prisma.match.findFirst({
      where: {
        id: matchId,
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
    })

    if (!match) {
      return NextResponse.json(
        { error: 'Match not found' },
        { status: 404 }
      )
    }

    const messages = await prisma.message.findMany({
      where: { matchId },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            images: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    })

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        matchId,
        receiverId: userId,
        read: false,
      },
      data: { read: true },
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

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
    const validatedData = messageSchema.parse(body)

    // Verify match exists and user is part of it
    const match = await prisma.match.findFirst({
      where: {
        id: validatedData.matchId,
        OR: [
          { user1Id: userId },
          { user2Id: userId },
        ],
      },
    })

    if (!match) {
      return NextResponse.json(
        { error: 'Match not found' },
        { status: 404 }
      )
    }

    // Always derive receiver from the authenticated user's match membership.
    const receiverId = match.user1Id === userId ? match.user2Id : match.user1Id

    // Create message
    const message = await prisma.message.create({
      data: {
        matchId: validatedData.matchId,
        senderId: userId,
        receiverId,
        content: validatedData.content,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            images: true,
          },
        },
      },
    })

    // Update match lastMessageAt
    await prisma.match.update({
      where: { id: validatedData.matchId },
      data: { lastMessageAt: new Date() },
    })

    await sendPushToUser(receiverId, {
      title: `New message from ${message.sender.name}`,
      body: message.content.length > 80 ? `${message.content.slice(0, 80)}...` : message.content,
      data: { type: 'message', matchId: validatedData.matchId },
    })

    return NextResponse.json(message, { status: 201 })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


