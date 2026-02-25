# Dating App (Web + Mobile)

Production-focused dating platform with:

- Next.js web app
- PostgreSQL + Prisma
- NextAuth web session auth
- Mobile bearer-token auth APIs
- Native Expo mobile client in `mobile/`

## Architecture

- Web UI: `app/*`
- API routes: `app/api/*`
- Database schema: `prisma/schema.prisma`
- Mobile app: `mobile/*`

## Core Features

- Sign up / sign in
- Discover + swipe (like/pass)
- Match creation on mutual like
- Messaging between matches
- Profile view and update
- Forgot/reset password flow
- Push notification infrastructure (Expo tokens + event triggers)
- Ranked discovery (location + interests + prior swipe behavior)

## API Modes

- Web auth: NextAuth cookie/session
- Mobile auth: Bearer token
  - `POST /api/mobile/auth/signin`
  - `POST /api/mobile/auth/signup`
- Notification token management:
  - `POST /api/notifications/token`
  - `GET /api/notifications/token`
  - `DELETE /api/notifications/token?token=...`
- Protected APIs accept either mode:
  - `/api/users/me`
  - `/api/users/discover`
  - `/api/swipes`
  - `/api/matches`
  - `/api/matches/[matchId]`
  - `/api/messages`

## Matching Ranking

`/api/users/discover` now ranks candidates with:

- Distance score (within `preferences.maxDistance`)
- Shared profile interests
- Behavior affinity from previous likes (age and gender patterns)
- Profile completeness

Response includes `matchScore`, `distanceKm`, and `sharedInterests`.

## Environment Setup

1. Copy `.env.example` to `.env`
2. Set strong secrets:
   - `NEXTAUTH_SECRET`
   - `MOBILE_AUTH_SECRET`
3. Set DB connection:
   - `DATABASE_URL`

## Local Run (Web/API)

```bash
npm install
npm run db:generate
npm run db:push
npm run dev
```

Web runs at `http://localhost:3000`.

Health endpoint: `GET /api/health`

## Mobile App Run

```bash
cd mobile
npm install
```

Set API base URL:

- Android emulator usually: `http://10.0.2.2:3000`
- iOS simulator: `http://localhost:3000`

```bash
# Windows PowerShell example
$env:EXPO_PUBLIC_API_BASE_URL="http://10.0.2.2:3000"
npm run start
```

## Production Build

```bash
npm run lint
npm run build
```

Run app:

```bash
npm start
```

Apply DB migrations in production:

```bash
npx prisma migrate deploy
```

## Docker

```bash
docker compose up --build
```

This starts:

- `web` on `http://localhost:3000`
- `postgres` on `localhost:5432`

## Security Notes

- Passwords hashed with bcrypt
- Password reset tokens are hashed + expiring + single-use
- Mobile bearer tokens signed with `MOBILE_AUTH_SECRET`
- Input validation with Zod

## Push Notifications

- New match triggers push to both matched users.
- New message triggers push to receiver.
- Expo push is supported by storing device token via:

```bash
POST /api/notifications/token
{
  "platform": "expo",
  "token": "ExponentPushToken[xxxx]",
  "enabled": true
}
```

## Current Scope

- Web app is production build-ready
- Mobile app is a working native MVP client using the same backend
- Push notifications, media upload, and realtime sockets can be added next
