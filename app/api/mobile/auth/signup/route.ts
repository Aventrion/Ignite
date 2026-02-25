import { NextRequest, NextResponse } from 'next/server'
import { signUpSchema } from '@/lib/validations'
import { createUserWithDefaults } from '@/lib/user-service'
import { signMobileAccessToken } from '@/lib/mobile-auth'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = signUpSchema.parse(body)
    const user = await createUserWithDefaults(validatedData)
    const token = signMobileAccessToken(user.id)

    return NextResponse.json({ token, user }, { status: 201 })
  } catch (error: any) {
    if (error.message === 'USER_ALREADY_EXISTS') {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    console.error('Mobile sign up error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
