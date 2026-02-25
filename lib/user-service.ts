import bcrypt from 'bcryptjs'
import type { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { signUpSchema } from '@/lib/validations'

type SignUpInput = z.infer<typeof signUpSchema>

export async function createUserWithDefaults(data: SignUpInput) {
  const normalizedEmail = data.email.trim().toLowerCase()
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  })

  if (existingUser) {
    throw new Error('USER_ALREADY_EXISTS')
  }

  const hashedPassword = await bcrypt.hash(data.password, 12)

  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      password: hashedPassword,
      name: data.name,
      age: data.age,
      gender: data.gender,
      interestedIn: data.interestedIn,
      bio: data.bio,
      images: [],
      verified: process.env.NODE_ENV !== 'production',
    },
    select: {
      id: true,
      email: true,
      name: true,
      age: true,
      gender: true,
      interestedIn: true,
    },
  })

  await prisma.preferences.create({
    data: {
      userId: user.id,
      minAge: 18,
      maxAge: 100,
      maxDistance: 50,
    },
  })

  return user
}
