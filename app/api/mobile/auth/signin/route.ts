import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { signInSchema } from '@/lib/validations'
import { signMobileAccessToken } from '@/lib/mobile-auth'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = signInSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { email: validatedData.email.trim().toLowerCase() },
      select: {
        id: true,
        email: true,
        name: true,
        age: true,
        bio: true,
        gender: true,
        interestedIn: true,
        images: true,
        password: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const isPasswordValid = await bcrypt.compare(validatedData.password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    const token = signMobileAccessToken(user.id)
    const { password: _password, ...safeUser } = user
    return NextResponse.json({ token, user: safeUser })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Mobile sign in error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
