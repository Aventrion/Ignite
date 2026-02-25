# Quick Setup Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up PostgreSQL Database

Make sure you have PostgreSQL installed and running. Create a new database:

```sql
CREATE DATABASE datingapp;
```

## Step 3: Configure Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/datingapp?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-secret-here"
MOBILE_AUTH_SECRET="generate-a-second-random-secret-here"
NODE_ENV="development"
```

**Generate NEXTAUTH_SECRET:**
```bash
# On Linux/Mac:
openssl rand -base64 32

# On Windows (PowerShell):
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

## Step 4: Initialize Database

```bash
# Push schema to database (safe while dev server is running)
npm run db:push

# If schema changed and you also need Prisma client regenerated
npm run db:sync
```

## Step 5: Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Step 6: Set Up Mobile App (Expo)

Open a new terminal:

```bash
cd mobile
npm install
```

Set mobile API base URL:

```powershell
# Android emulator (recommended on Windows)
$env:EXPO_PUBLIC_API_BASE_URL="http://10.0.2.2:3000"

# iOS simulator (or physical device on same network)
# $env:EXPO_PUBLIC_API_BASE_URL="http://localhost:3000"
```

Start mobile app:

```bash
npm run start
```

Then press `a` for Android emulator or `i` for iOS simulator.

## First User

1. Go to http://localhost:3000/auth/signup
2. Create your account
3. Start discovering matches!

## Optional: Seed Demo Data (Recommended for testing)

If the app feels empty (no matches/messages), run:

```bash
npm run db:seed
```

This creates demo users, swipes, matches, and messages.

Demo login:
- Email: `alex@example.com` (or `maya@example.com`, `jordan@example.com`, `sara@example.com`)
- Password: `Password123`

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL format
- Verify database exists

### TypeScript Errors
- Run `npm install` to ensure all dependencies are installed
- Run `npm run db:generate` to generate Prisma Client
- For mobile type errors: run `cd mobile && npx tsc --noEmit`

### Prisma EPERM Error on Windows
- If you see `EPERM ... query_engine-windows.dll.node`, use:
  - `npm run db:push` (does not auto-generate client)
  - then `npm run db:generate` after stopping processes that might lock Prisma files
- Or run `npm run db:sync` when files are not locked.

### Authentication Issues
- Ensure NEXTAUTH_SECRET is set
- Ensure MOBILE_AUTH_SECRET is set
- Check NEXTAUTH_URL matches your development URL

### Mobile API Connection Issues
- Ensure web API is running at `http://localhost:3000`
- Use `http://10.0.2.2:3000` for Android emulator
- For physical devices, use your machine LAN IP (for example `http://192.168.1.10:3000`)

### Mobile Push Notification Issues
- Login once to trigger token registration
- Ensure notification permission is granted on device/emulator
- Verify `.env` has `MOBILE_AUTH_SECRET`


