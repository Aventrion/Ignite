import { prisma } from '@/lib/prisma'

interface PushPayload {
  title: string
  body: string
  data?: Record<string, unknown>
}

function isExpoPushToken(token: string) {
  return token.startsWith('ExponentPushToken[') || token.startsWith('ExpoPushToken[')
}

async function sendExpoPushNotifications(tokens: string[], payload: PushPayload) {
  if (!tokens.length) return

  const messages = tokens
    .filter(isExpoPushToken)
    .map((token) => ({
      to: token,
      sound: 'default',
      title: payload.title,
      body: payload.body,
      data: payload.data || {},
    }))

  if (!messages.length) return

  try {
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    })

    if (!response.ok) {
      const details = await response.text()
      console.error('Expo push send failed:', response.status, details)
    }
  } catch (error) {
    console.error('Expo push send error:', error)
  }
}

export async function sendPushToUser(userId: string, payload: PushPayload) {
  const tokens = await prisma.notificationToken.findMany({
    where: {
      userId,
      enabled: true,
    },
    select: {
      id: true,
      platform: true,
      token: true,
    },
  })

  if (!tokens.length) return

  const expoTokens = tokens.filter((t) => t.platform === 'expo').map((t) => t.token)
  await sendExpoPushNotifications(expoTokens, payload)
}
