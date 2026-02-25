const bcrypt = require('bcryptjs')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

const demoUsers = [
  {
    email: 'alex@example.com',
    name: 'Alex',
    age: 27,
    gender: 'male',
    interestedIn: ['female', 'non-binary'],
    bio: 'Coffee, weekend hikes, and indie films.',
    images: ['https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800'],
    interests: ['hiking', 'coffee', 'films'],
  },
  {
    email: 'maya@example.com',
    name: 'Maya',
    age: 25,
    gender: 'female',
    interestedIn: ['male'],
    bio: 'Designer. Dog person. Loves brunch.',
    images: ['https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=800'],
    interests: ['design', 'dogs', 'brunch'],
  },
  {
    email: 'jordan@example.com',
    name: 'Jordan',
    age: 29,
    gender: 'non-binary',
    interestedIn: ['male', 'female', 'non-binary'],
    bio: 'Musician and traveler. Always planning the next trip.',
    images: ['https://images.unsplash.com/photo-1504593811423-6dd665756598?w=800'],
    interests: ['music', 'travel', 'photography'],
  },
  {
    email: 'sara@example.com',
    name: 'Sara',
    age: 26,
    gender: 'female',
    interestedIn: ['male', 'female'],
    bio: 'Reader, runner, and ramen enthusiast.',
    images: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800'],
    interests: ['reading', 'running', 'food'],
  },
]

async function upsertDemoUsers() {
  const password = await bcrypt.hash('Password123', 12)
  const userIds = {}

  for (const u of demoUsers) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        age: u.age,
        gender: u.gender,
        interestedIn: u.interestedIn,
        bio: u.bio,
        images: u.images,
        verified: true,
      },
      create: {
        email: u.email,
        password,
        name: u.name,
        age: u.age,
        gender: u.gender,
        interestedIn: u.interestedIn,
        bio: u.bio,
        images: u.images,
        verified: true,
      },
    })

    await prisma.preferences.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        minAge: 21,
        maxAge: 35,
        maxDistance: 80,
      },
    })

    await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        interests: u.interests,
        lookingFor: ['serious relationship'],
        dealBreakers: ['dishonesty'],
      },
      create: {
        userId: user.id,
        interests: u.interests,
        lookingFor: ['serious relationship'],
        dealBreakers: ['dishonesty'],
      },
    })

    userIds[u.email] = user.id
  }

  return userIds
}

function pair(userAId, userBId) {
  return userAId < userBId
    ? { user1Id: userAId, user2Id: userBId }
    : { user1Id: userBId, user2Id: userAId }
}

async function createSwipe(swipedBy, swipedOn, action) {
  await prisma.swipe.upsert({
    where: { swipedBy_swipedOn: { swipedBy, swipedOn } },
    update: { action },
    create: { swipedBy, swipedOn, action },
  })
}

async function createOrGetMatch(userAId, userBId) {
  const ids = pair(userAId, userBId)
  return prisma.match.upsert({
    where: { user1Id_user2Id: ids },
    update: {},
    create: ids,
  })
}

async function createMessageIfMissing(matchId, senderId, receiverId, content) {
  const exists = await prisma.message.findFirst({
    where: { matchId, senderId, receiverId, content },
    select: { id: true },
  })

  if (exists) return

  await prisma.message.create({
    data: { matchId, senderId, receiverId, content, read: false },
  })
}

async function seedRelations(userIds) {
  const alex = userIds['alex@example.com']
  const maya = userIds['maya@example.com']
  const jordan = userIds['jordan@example.com']
  const sara = userIds['sara@example.com']

  await createSwipe(alex, maya, 'like')
  await createSwipe(maya, alex, 'like')
  await createSwipe(jordan, sara, 'like')
  await createSwipe(sara, jordan, 'like')
  await createSwipe(alex, jordan, 'pass')

  const match1 = await createOrGetMatch(alex, maya)
  const match2 = await createOrGetMatch(jordan, sara)

  await createMessageIfMissing(match1.id, alex, maya, 'Hey Maya! How is your week going?')
  await createMessageIfMissing(match1.id, maya, alex, 'Pretty good! Want to grab coffee this weekend?')
  await createMessageIfMissing(match2.id, jordan, sara, 'Hi Sara, ramen spot recommendations?')
  await createMessageIfMissing(match2.id, sara, jordan, 'Yes! I know a great place downtown.')

  await prisma.match.update({
    where: { id: match1.id },
    data: { lastMessageAt: new Date() },
  })
  await prisma.match.update({
    where: { id: match2.id },
    data: { lastMessageAt: new Date() },
  })
}

async function main() {
  const userIds = await upsertDemoUsers()
  await seedRelations(userIds)
  const counts = await Promise.all([
    prisma.user.count(),
    prisma.profile.count(),
    prisma.preferences.count(),
    prisma.swipe.count(),
    prisma.match.count(),
    prisma.message.count(),
  ])
  console.log('Seed complete:', {
    users: counts[0],
    profiles: counts[1],
    preferences: counts[2],
    swipes: counts[3],
    matches: counts[4],
    messages: counts[5],
    loginHint: 'Use any demo email with password Password123',
  })
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
