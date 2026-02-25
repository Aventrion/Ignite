import jwt from 'jsonwebtoken'

const MOBILE_TOKEN_AUDIENCE = 'datingapp-mobile'
const MOBILE_TOKEN_ISSUER = 'datingapp-api'

function getMobileAuthSecret() {
  return process.env.MOBILE_AUTH_SECRET || process.env.NEXTAUTH_SECRET || ''
}

export function signMobileAccessToken(userId: string) {
  const secret = getMobileAuthSecret()
  if (!secret) {
    throw new Error('Missing MOBILE_AUTH_SECRET or NEXTAUTH_SECRET')
  }

  return jwt.sign(
    { type: 'mobile' },
    secret,
    {
      subject: userId,
      audience: MOBILE_TOKEN_AUDIENCE,
      issuer: MOBILE_TOKEN_ISSUER,
      expiresIn: '30d',
    }
  )
}

export function verifyMobileAccessToken(token: string) {
  const secret = getMobileAuthSecret()
  if (!secret) {
    return null
  }

  try {
    const payload = jwt.verify(token, secret, {
      audience: MOBILE_TOKEN_AUDIENCE,
      issuer: MOBILE_TOKEN_ISSUER,
    }) as jwt.JwtPayload

    if (payload.type !== 'mobile' || !payload.sub) {
      return null
    }

    return payload.sub
  } catch {
    return null
  }
}
