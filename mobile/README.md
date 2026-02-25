# Mobile App (Expo)

This is the native mobile client for the same backend APIs used by the web app.

## Prerequisites

- Node.js 18+
- Expo CLI
- Android Studio emulator or iOS simulator

## Setup

```bash
cd mobile
npm install
```

Set backend URL:

```bash
# Android emulator usually needs 10.0.2.2
set EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:3000
```

or on macOS/Linux:

```bash
export EXPO_PUBLIC_API_BASE_URL=http://localhost:3000
```

## Run

```bash
npm run start
```

Then choose Android/iOS in Expo.

## Auth

- Mobile uses bearer tokens via:
  - `POST /api/mobile/auth/signin`
  - `POST /api/mobile/auth/signup`
- App stores token locally in AsyncStorage.
- Protected endpoints accept either web session cookie or mobile bearer token.

## Push Notifications (Expo)

- On successful login/session restore, app:
  - requests notification permission
  - gets Expo push token
  - registers token to backend via `POST /api/notifications/token`
- On logout, app unregisters token via `DELETE /api/notifications/token?token=...`
- Backend triggers pushes on:
  - new match
  - new message
- On notification tap, app opens the relevant match chat using `matchId` in notification payload.

For Android emulator/device, ensure notifications are enabled in system settings.
