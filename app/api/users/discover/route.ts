import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateDistance } from '@/lib/utils'
import { getAuthenticatedUserId } from '@/lib/request-auth'

export const dynamic = 'force-dynamic'

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function normalizeLocation(location: unknown): { lat: number; lng: number } | null {
  if (!location || typeof location !== 'object') return null
  if (!('lat' in location) || !('lng' in location)) return null
  const lat = Number((location as any).lat)
  const lng = Number((location as any).lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  return { lat, lng }
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get current user with preferences
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        preferences: true,
        sentSwipes: true,
        profile: {
          select: {
            interests: true,
          },
        },
      },
    })

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const preferences = currentUser.preferences || {
      minAge: 18,
      maxAge: 100,
      maxDistance: 50,
    }

    const swipedUserIds = new Set(
      currentUser.sentSwipes.map((swipe) => swipe.swipedOn)
    )

    // Build query conditions
    const where: any = {
      id: { not: userId },
      age: {
        gte: preferences.minAge,
        lte: preferences.maxAge,
      },
      // In development, show unverified users too. In production, require verification
      ...(process.env.NODE_ENV === 'production' ? { verified: true } : {}),
    }

    // Filter by gender preference
    if (currentUser.interestedIn.length > 0) {
      where.gender = { in: currentUser.interestedIn }
    }

    // Exclude already swiped users
    if (swipedUserIds.size > 0) {
      where.id = {
        ...where.id,
        notIn: Array.from(swipedUserIds),
      }
    }

    const likedProfiles = await prisma.swipe.findMany({
      where: {
        swipedBy: userId,
        action: 'like',
      },
      include: {
        swipedOnUser: {
          select: {
            age: true,
            gender: true,
            profile: {
              select: {
                interests: true,
              },
            },
          },
        },
      },
      take: 200,
      orderBy: { createdAt: 'desc' },
    })

    const likedAverageAge =
      likedProfiles.length > 0
        ? likedProfiles.reduce((sum, row) => sum + row.swipedOnUser.age, 0) / likedProfiles.length
        : null

    const likedByGender = likedProfiles.reduce<Record<string, number>>((acc, row) => {
      const gender = row.swipedOnUser.gender
      acc[gender] = (acc[gender] || 0) + 1
      return acc
    }, {})

    const totalLikedByGender = Object.values(likedByGender).reduce((sum, value) => sum + value, 0)
    const currentUserInterests = new Set(currentUser.profile?.interests || [])

    // Get potential matches
    const users = await prisma.user.findMany({
      where,
      take: 200,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        age: true,
        bio: true,
        images: true,
        location: true,
        gender: true,
        profile: {
          select: {
            interests: true,
          },
        },
      },
    })

    const currentLocation = normalizeLocation(currentUser.location)

    const scoredUsers = users
      .map((candidate) => {
        const candidateLocation = normalizeLocation(candidate.location)
        const distance =
          currentLocation && candidateLocation
            ? calculateDistance(
                currentLocation.lat,
                currentLocation.lng,
                candidateLocation.lat,
                candidateLocation.lng
              )
            : null

        if (distance !== null && distance > preferences.maxDistance) {
          return null
        }

        const distanceScore =
          distance === null
            ? 5
            : clamp(((preferences.maxDistance - distance) / Math.max(preferences.maxDistance, 1)) * 40, 0, 40)

        const candidateInterests = new Set(candidate.profile?.interests || [])
        const sharedInterests = [...currentUserInterests].filter((interest) =>
          candidateInterests.has(interest)
        ).length
        const interestScore = clamp(sharedInterests * 6, 0, 30)

        const ageAffinity =
          likedAverageAge === null
            ? 10
            : clamp(20 - Math.abs(candidate.age - likedAverageAge) * 1.25, 0, 20)

        const genderAffinity =
          totalLikedByGender === 0
            ? 10
            : clamp(((likedByGender[candidate.gender] || 0) / totalLikedByGender) * 20, 0, 20)

        const behaviorScore = (ageAffinity + genderAffinity) / 2

        const completenessScore = clamp(
          (candidate.bio ? 4 : 0) +
            (candidate.images.length > 0 ? 4 : 0) +
            (candidate.profile?.interests?.length ? 2 : 0),
          0,
          10
        )

        const matchScore = Math.round(distanceScore + interestScore + behaviorScore + completenessScore)

        return {
          id: candidate.id,
          name: candidate.name,
          age: candidate.age,
          bio: candidate.bio,
          images: candidate.images,
          location: candidate.location,
          gender: candidate.gender,
          matchScore,
          distanceKm: distance !== null ? Math.round(distance * 10) / 10 : null,
          sharedInterests,
        }
      })
      .filter((user): user is NonNullable<typeof user> => Boolean(user))
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 20)

    return NextResponse.json(scoredUsers)
  } catch (error) {
    console.error('Discover users error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
