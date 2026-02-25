# Database Insertions Guide

This document shows how data is inserted into the database using Prisma ORM.

## Database Setup

### Prisma Client
The Prisma client is initialized in `lib/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

This creates a singleton instance of Prisma Client that's reused across requests.

---

## 1. User Registration (Sign Up)

**File**: `app/api/auth/signup/route.ts`

### Inserting User Data

```typescript
// Step 1: Hash the password
const hashedPassword = await bcrypt.hash(validatedData.password, 12)

// Step 2: Create user in database
const user = await prisma.user.create({
  data: {
    email: validatedData.email,
    password: hashedPassword,
    name: validatedData.name,
    age: validatedData.age,
    gender: validatedData.gender,
    interestedIn: validatedData.interestedIn,  // Array of strings
    bio: validatedData.bio,                   // Optional
    images: [],                                // Empty array initially
    verified: process.env.NODE_ENV !== 'production',  // Auto-verify in dev
  },
})
```

**What gets inserted:**
- User record in `users` table
- Auto-generated `id` (CUID)
- Auto-set `createdAt` and `updatedAt` timestamps

### Inserting Related Preferences

```typescript
// Step 3: Create default preferences for the user
await prisma.preferences.create({
  data: {
    userId: user.id,        // Foreign key to user
    minAge: 18,
    maxAge: 100,
    maxDistance: 50,
  },
})
```

**What gets inserted:**
- Preferences record in `preferences` table
- Linked to user via `userId`

---

## 2. Profile Updates

**File**: `app/api/users/me/route.ts` (PATCH method)

### Updating User Data

```typescript
const user = await prisma.user.update({
  where: { id: session.user.id },  // Find user by ID
  data: validatedData,              // Update with new data
  select: {
    id: true,
    email: true,
    name: true,
    age: true,
    bio: true,
    gender: true,
    interestedIn: true,
    location: true,
    images: true,
    verified: true,
  },
})
```

**What gets updated:**
- Any fields provided in `validatedData`
- `updatedAt` is automatically updated

---

## 3. Swipe Actions

**File**: `app/api/swipes/route.ts`

### Inserting Swipe Record

```typescript
// Create a swipe record
const swipe = await prisma.swipe.create({
  data: {
    swipedBy: session.user.id,      // Current user's ID
    swipedOn: validatedData.swipedOnId,  // User being swiped on
    action: validatedData.action,  // "like" or "pass"
  },
})
```

**What gets inserted:**
- Swipe record in `swipes` table
- Links two users via foreign keys
- `createdAt` is auto-set

### Creating Matches (When Mutual Like)

```typescript
// If both users liked each other, create a match
if (mutualSwipe && mutualSwipe.action === 'like') {
  // Sort user IDs to ensure consistent ordering
  const user1Id = session.user.id < validatedData.swipedOnId 
    ? session.user.id 
    : validatedData.swipedOnId
  const user2Id = session.user.id < validatedData.swipedOnId 
    ? validatedData.swipedOnId 
    : session.user.id

  // Upsert: Create if doesn't exist, update if it does
  const match = await prisma.match.upsert({
    where: {
      user1Id_user2Id: {
        user1Id,
        user2Id,
      },
    },
    update: {},  // If exists, don't update anything
    create: {     // If doesn't exist, create new match
      user1Id,
      user2Id,
    },
  })
}
```

**What gets inserted:**
- Match record in `matches` table
- Links two users who liked each other
- `createdAt` is auto-set

---

## 4. Messages

**File**: `app/api/messages/route.ts` (POST method)

### Inserting Message

```typescript
// Create a new message
const message = await prisma.message.create({
  data: {
    matchId: validatedData.matchId,      // Which match this belongs to
    senderId: session.user.id,           // Who sent it
    receiverId: validatedData.receiverId, // Who receives it
    content: validatedData.content,      // Message text
  },
  include: {
    sender: {  // Include sender info in response
      select: {
        id: true,
        name: true,
        images: true,
      },
    },
  },
})
```

**What gets inserted:**
- Message record in `messages` table
- Links to match, sender, and receiver
- `read` defaults to `false`
- `createdAt` is auto-set

### Updating Match Timestamp

```typescript
// Update the match's last message timestamp
await prisma.match.update({
  where: { id: validatedData.matchId },
  data: { lastMessageAt: new Date() },
})
```

**What gets updated:**
- `lastMessageAt` field in `matches` table

---

## 5. Marking Messages as Read

**File**: `app/api/messages/route.ts` (GET method)

### Bulk Update

```typescript
// Mark all unread messages as read
await prisma.message.updateMany({
  where: {
    matchId,
    receiverId: session.user.id,
    read: false,
  },
  data: { read: true },
})
```

**What gets updated:**
- All matching messages have `read` set to `true`
- Uses `updateMany` for bulk operations

---

## Prisma Methods Used

### `create()` - Insert New Record
```typescript
await prisma.modelName.create({
  data: {
    field1: value1,
    field2: value2,
  },
})
```

### `update()` - Update Existing Record
```typescript
await prisma.modelName.update({
  where: { id: recordId },
  data: {
    field1: newValue1,
  },
})
```

### `updateMany()` - Update Multiple Records
```typescript
await prisma.modelName.updateMany({
  where: { condition },
  data: { field: newValue },
})
```

### `upsert()` - Create or Update
```typescript
await prisma.modelName.upsert({
  where: { uniqueField: value },
  update: { field: newValue },
  create: { field: value },
})
```

---

## Data Flow Example: Complete User Journey

1. **User Signs Up**
   ```typescript
   POST /api/auth/signup
   → Creates User record
   → Creates Preferences record
   ```

2. **User Updates Profile**
   ```typescript
   PATCH /api/users/me
   → Updates User record
   ```

3. **User Swipes on Someone**
   ```typescript
   POST /api/swipes
   → Creates Swipe record
   → If mutual like, creates Match record
   ```

4. **User Sends Message**
   ```typescript
   POST /api/messages
   → Creates Message record
   → Updates Match.lastMessageAt
   ```

5. **User Reads Messages**
   ```typescript
   GET /api/messages?matchId=...
   → Updates Message.read to true (bulk)
   ```

---

## Database Schema Reference

### Tables Created:
- `users` - User accounts
- `profiles` - Extended profile info (optional)
- `preferences` - Matching preferences
- `swipes` - Swipe actions
- `matches` - Mutual matches
- `messages` - Chat messages

### Auto-Generated Fields:
- `id` - CUID (auto-generated)
- `createdAt` - Timestamp (auto-set)
- `updatedAt` - Timestamp (auto-updated)

### Relationships:
- User → Preferences (1:1)
- User → Profile (1:1)
- User → Swipes (1:many)
- User → Matches (many:many via Match table)
- User → Messages (1:many as sender/receiver)
- Match → Messages (1:many)

---

## Security Considerations

1. **Password Hashing**: Passwords are hashed with bcrypt before insertion
2. **Input Validation**: All data is validated with Zod schemas before insertion
3. **Authentication**: All insertions require valid session (except signup)
4. **SQL Injection Protection**: Prisma automatically escapes all queries
5. **Type Safety**: TypeScript ensures type correctness

---

## Testing Database Insertions

You can test insertions using:

1. **API Endpoints** (recommended)
   - Use Postman or browser DevTools
   - Make POST/PATCH requests to API routes

2. **Prisma Studio** (visual)
   ```bash
   npm run db:studio
   ```
   Opens a GUI to view and edit database records

3. **Direct Prisma Client** (development only)
   ```typescript
   import { prisma } from '@/lib/prisma'
   
   const user = await prisma.user.create({
     data: { /* ... */ }
   })
   ```


