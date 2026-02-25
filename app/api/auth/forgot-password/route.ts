import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { forgotPasswordSchema } from '@/lib/validations'
import {
  PASSWORD_RESET_TOKEN_TTL_MINUTES,
  generatePasswordResetToken,
  hashPasswordResetToken,
} from '@/lib/password-reset'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = forgotPasswordSchema.parse(body)
    const normalizedEmail = validatedData.email.trim().toLowerCase()

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true },
    })

    // Always return the same response to prevent email enumeration.
    if (!user) {
      return NextResponse.json({
        message: 'If an account exists for this email, a reset link has been sent.',
      })
    }

    const rawToken = generatePasswordResetToken()
    const tokenHash = hashPasswordResetToken(rawToken)
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MINUTES * 60 * 1000)

    await prisma.$transaction([
      prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
      }),
      prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      }),
    ])

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    const resetUrl = `${baseUrl}/auth/reset-password?token=${encodeURIComponent(rawToken)}`

    // Placeholder for email provider integration.
    console.log(`Password reset link for ${user.email}: ${resetUrl}`)

    return NextResponse.json({
      message: 'If an account exists for this email, a reset link has been sent.',
      ...(process.env.NODE_ENV !== 'production' ? { resetUrl } : {}),
    })
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Forgot password error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
