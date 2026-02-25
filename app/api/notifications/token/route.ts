import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedUserId } from '@/lib/request-auth'
import { prisma } from '@/lib/prisma'
import { notificationTokenSchema } from '@/lib/validations'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const tokens = await prisma.notificationToken.findMany({
      where: { userId },
      select: {
        id: true,
        platform: true,
        enabled: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(tokens)
  } catch (error) {
    console.error('List notification tokens error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = notificationTokenSchema.parse(body)

    const token = await prisma.notificationToken.upsert({
      where: { token: validatedData.token },
      create: {
        userId,
        token: validatedData.token,
        platform: validatedData.platform,
        enabled: validatedData.enabled ?? true,
      },
      update: {
        userId,
        platform: validatedData.platform,
        enabled: validatedData.enabled ?? true,
      },
      select: {
        id: true,
        platform: true,
        enabled: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(token, { status: 201 })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create notification token error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')
    if (!token) {
      return NextResponse.json({ error: 'token query param is required' }, { status: 400 })
    }

    await prisma.notificationToken.deleteMany({
      where: {
        userId,
        token,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete notification token error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
