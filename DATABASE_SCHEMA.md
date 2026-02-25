# Complete Database Schema Documentation

This document explains every table, field, relationship, and constraint in the dating app database.

---

## 📊 Database Overview

**Database Type**: PostgreSQL  
**ORM**: Prisma  
**Total Tables**: 6

1. `users` - User accounts
2. `profiles` - Extended user profiles (optional)
3. `preferences` - User matching preferences
4. `swipes` - Swipe actions (like/pass)
5. `matches` - Mutual matches between users
6. `messages` - Chat messages between matched users

---

## 1. 📋 Users Table (`users`)

**Purpose**: Stores core user account information

### Schema Definition
```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  password      String
  name          String
  age           Int
  bio           String?
  gender        String
  interestedIn  String[]
  location      Json?
  images        String[]
  verified      Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  // Relations
  profile       Profile?
  sentSwipes    Swipe[]   @relation("SwipedBy")
  receivedSwipes Swipe[]  @relation("SwipedOn")
  sentMessages  Message[] @relation("Sender")
  receivedMessages Message[] @relation("Receiver")
  matches       Match[]   @relation("User1")
  matches2      Match[]   @relation("User2")
  preferences   Preferences?

  @@map("users")
}
```

### Field Details

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | String | ✅ | `cuid()` | Unique identifier (CUID format) |
| `email` | String | ✅ | - | User email (unique constraint) |
| `password` | String | ✅ | - | Hashed password (bcrypt) |
| `name` | String | ✅ | - | User's display name |
| `age` | Int | ✅ | - | User's age (18-100) |
| `bio` | String | ❌ | `null` | User's biography/description |
| `gender` | String | ✅ | - | User's gender (male/female/non-binary/other) |
| `interestedIn` | String[] | ✅ | `[]` | Array of genders user is interested in |
| `location` | Json | ❌ | `null` | Location object: `{lat: number, lng: number, city: string}` |
| `images` | String[] | ✅ | `[]` | Array of image URLs |
| `verified` | Boolean | ✅ | `false` | Account verification status |
| `createdAt` | DateTime | ✅ | `now()` | Account creation timestamp |
| `updatedAt` | DateTime | ✅ | Auto | Last update timestamp |

### Relationships
- **1:1** with `Profile` (optional)
- **1:1** with `Preferences` (optional)
- **1:many** with `Swipe` (as swiper)
- **1:many** with `Swipe` (as swiped on)
- **1:many** with `Message` (as sender)
- **1:many** with `Message` (as receiver)
- **many:many** with `User` via `Match` (as user1 or user2)

### Constraints
- `email` must be unique
- `id` is primary key

### Data Insertion Example
```typescript
const user = await prisma.user.create({
  data: {
    email: "user@example.com",
    password: hashedPassword,
    name: "John Doe",
    age: 25,
    gender: "male",
    interestedIn: ["female"],
    bio: "Love traveling and music",
    images: ["https://example.com/photo1.jpg"],
    verified: true,
  },
})
```

### Data Fetching Example
```typescript
const user = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    profile: true,
    preferences: true,
  },
})
```

---

## 2. 👤 Profile Table (`profiles`)

**Purpose**: Extended user profile information (optional detailed profile)

### Schema Definition
```prisma
model Profile {
  id          String   @id @default(cuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  height      Int?
  education   String?
  occupation  String?
  interests   String[]
  lookingFor  String[]
  dealBreakers String[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("profiles")
}
```

### Field Details

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | String | ✅ | `cuid()` | Unique identifier |
| `userId` | String | ✅ | - | Foreign key to `users.id` (unique) |
| `height` | Int | ❌ | `null` | Height in cm |
| `education` | String | ❌ | `null` | Education level |
| `occupation` | String | ❌ | `null` | Job/occupation |
| `interests` | String[] | ✅ | `[]` | Array of interests/hobbies |
| `lookingFor` | String[] | ✅ | `[]` | What user is looking for |
| `dealBreakers` | String[] | ✅ | `[]` | Deal breaker preferences |
| `createdAt` | DateTime | ✅ | `now()` | Creation timestamp |
| `updatedAt` | DateTime | ✅ | Auto | Last update timestamp |

### Relationships
- **many:1** with `User` (one profile per user)

### Constraints
- `userId` must be unique (one profile per user)
- Cascade delete: if user is deleted, profile is deleted

### Data Insertion Example
```typescript
await prisma.profile.create({
  data: {
    userId: user.id,
    height: 180,
    education: "Bachelor's Degree",
    occupation: "Software Engineer",
    interests: ["coding", "music", "travel"],
    lookingFor: ["serious relationship"],
    dealBreakers: ["smoking"],
  },
})
```

---

## 3. ⚙️ Preferences Table (`preferences`)

**Purpose**: User's matching preferences

### Schema Definition
```prisma
model Preferences {
  id          String   @id @default(cuid())
  userId      String   @unique
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  minAge      Int      @default(18)
  maxAge      Int      @default(100)
  maxDistance Int      @default(50)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("preferences")
}
```

### Field Details

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | String | ✅ | `cuid()` | Unique identifier |
| `userId` | String | ✅ | - | Foreign key to `users.id` (unique) |
| `minAge` | Int | ✅ | `18` | Minimum age preference |
| `maxAge` | Int | ✅ | `100` | Maximum age preference |
| `maxDistance` | Int | ✅ | `50` | Maximum distance in km |
| `createdAt` | DateTime | ✅ | `now()` | Creation timestamp |
| `updatedAt` | DateTime | ✅ | Auto | Last update timestamp |

### Relationships
- **many:1** with `User` (one preference set per user)

### Constraints
- `userId` must be unique (one preference set per user)
- Cascade delete: if user is deleted, preferences are deleted

### Data Insertion Example
```typescript
await prisma.preferences.create({
  data: {
    userId: user.id,
    minAge: 22,
    maxAge: 35,
    maxDistance: 30,
  },
})
```

### Data Fetching Example
```typescript
const preferences = await prisma.preferences.findUnique({
  where: { userId: userId },
})
```

---

## 4. 👆 Swipe Table (`swipes`)

**Purpose**: Records swipe actions (like/pass) between users

### Schema Definition
```prisma
model Swipe {
  id          String   @id @default(cuid())
  swipedBy    String
  swipedOn    String
  action      String
  createdAt   DateTime @default(now())

  swipedByUser User    @relation("SwipedBy", fields: [swipedBy], references: [id], onDelete: Cascade)
  swipedOnUser User    @relation("SwipedOn", fields: [swipedOn], references: [id], onDelete: Cascade)

  @@unique([swipedBy, swipedOn])
  @@map("swipes")
}
```

### Field Details

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | String | ✅ | `cuid()` | Unique identifier |
| `swipedBy` | String | ✅ | - | Foreign key to `users.id` (who swiped) |
| `swipedOn` | String | ✅ | - | Foreign key to `users.id` (who was swiped on) |
| `action` | String | ✅ | - | Either `"like"` or `"pass"` |
| `createdAt` | DateTime | ✅ | `now()` | Swipe timestamp |

### Relationships
- **many:1** with `User` (as swiper)
- **many:1** with `User` (as swiped on)

### Constraints
- **Unique constraint** on `[swipedBy, swipedOn]` - prevents duplicate swipes
- Cascade delete: if either user is deleted, swipe is deleted

### Data Insertion Example
```typescript
const swipe = await prisma.swipe.create({
  data: {
    swipedBy: currentUserId,
    swipedOn: targetUserId,
    action: "like", // or "pass"
  },
})
```

### Data Fetching Example
```typescript
// Get all swipes by a user
const swipes = await prisma.swipe.findMany({
  where: { swipedBy: userId },
})

// Check if user already swiped on someone
const existingSwipe = await prisma.swipe.findUnique({
  where: {
    swipedBy_swipedOn: {
      swipedBy: userId,
      swipedOn: targetUserId,
    },
  },
})
```

---

## 5. 💕 Match Table (`matches`)

**Purpose**: Records mutual matches (when both users like each other)

### Schema Definition
```prisma
model Match {
  id          String   @id @default(cuid())
  user1Id     String
  user2Id     String
  user1       User     @relation("User1", fields: [user1Id], references: [id], onDelete: Cascade)
  user2       User     @relation("User2", fields: [user2Id], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  lastMessageAt DateTime?

  messages    Message[]

  @@unique([user1Id, user2Id])
  @@map("matches")
}
```

### Field Details

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | String | ✅ | `cuid()` | Unique identifier |
| `user1Id` | String | ✅ | - | Foreign key to `users.id` (lower ID) |
| `user2Id` | String | ✅ | - | Foreign key to `users.id` (higher ID) |
| `createdAt` | DateTime | ✅ | `now()` | Match creation timestamp |
| `lastMessageAt` | DateTime | ❌ | `null` | Timestamp of last message |

### Relationships
- **many:1** with `User` (as user1)
- **many:1** with `User` (as user2)
- **1:many** with `Message`

### Constraints
- **Unique constraint** on `[user1Id, user2Id]` - prevents duplicate matches
- User IDs are sorted (user1Id < user2Id) to ensure consistency
- Cascade delete: if either user is deleted, match is deleted

### Data Insertion Example
```typescript
// Sort user IDs to ensure consistency
const user1Id = userId1 < userId2 ? userId1 : userId2
const user2Id = userId1 < userId2 ? userId2 : userId1

const match = await prisma.match.upsert({
  where: {
    user1Id_user2Id: {
      user1Id,
      user2Id,
    },
  },
  update: {},
  create: {
    user1Id,
    user2Id,
  },
})
```

### Data Fetching Example
```typescript
// Get all matches for a user
const matches = await prisma.match.findMany({
  where: {
    OR: [
      { user1Id: userId },
      { user2Id: userId },
    ],
  },
  include: {
    user1: true,
    user2: true,
    messages: {
      orderBy: { createdAt: 'desc' },
      take: 1,
    },
  },
})
```

---

## 6. 💬 Message Table (`messages`)

**Purpose**: Chat messages between matched users

### Schema Definition
```prisma
model Message {
  id          String   @id @default(cuid())
  matchId     String
  senderId    String
  receiverId  String
  content     String
  read        Boolean  @default(false)
  createdAt   DateTime @default(now())

  match       Match    @relation(fields: [matchId], references: [id], onDelete: Cascade)
  sender      User     @relation("Sender", fields: [senderId], references: [id], onDelete: Cascade)
  receiver    User     @relation("Receiver", fields: [receiverId], references: [id], onDelete: Cascade)

  @@index([matchId])
  @@index([senderId, receiverId])
  @@map("messages")
}
```

### Field Details

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `id` | String | ✅ | `cuid()` | Unique identifier |
| `matchId` | String | ✅ | - | Foreign key to `matches.id` |
| `senderId` | String | ✅ | - | Foreign key to `users.id` (who sent) |
| `receiverId` | String | ✅ | - | Foreign key to `users.id` (who receives) |
| `content` | String | ✅ | - | Message text (max 1000 chars) |
| `read` | Boolean | ✅ | `false` | Whether message has been read |
| `createdAt` | DateTime | ✅ | `now()` | Message timestamp |

### Relationships
- **many:1** with `Match`
- **many:1** with `User` (as sender)
- **many:1** with `User` (as receiver)

### Constraints
- **Index** on `matchId` for fast message queries
- **Index** on `[senderId, receiverId]` for fast user message queries
- Cascade delete: if match or user is deleted, messages are deleted

### Data Insertion Example
```typescript
const message = await prisma.message.create({
  data: {
    matchId: matchId,
    senderId: currentUserId,
    receiverId: otherUserId,
    content: "Hey! How are you?",
  },
})

// Update match's last message timestamp
await prisma.match.update({
  where: { id: matchId },
  data: { lastMessageAt: new Date() },
})
```

### Data Fetching Example
```typescript
// Get all messages in a match
const messages = await prisma.message.findMany({
  where: { matchId: matchId },
  include: {
    sender: {
      select: {
        id: true,
        name: true,
        images: true,
      },
    },
  },
  orderBy: { createdAt: 'asc' },
})

// Mark messages as read
await prisma.message.updateMany({
  where: {
    matchId: matchId,
    receiverId: userId,
    read: false,
  },
  data: { read: true },
})
```

---

## 🔗 Relationship Diagram

```
User (1) ────── (1) Profile
  │
  │ (1)
  │
  └────── (1) Preferences
  │
  │ (1)
  │
  ├────── (many) Swipe (as swipedBy)
  │
  ├────── (many) Swipe (as swipedOn)
  │
  ├────── (many) Message (as sender)
  │
  ├────── (many) Message (as receiver)
  │
  └────── (many) Match (as user1 or user2)
            │
            │ (1)
            │
            └────── (many) Message
```

---

## 📝 Data Flow Summary

### Complete User Journey

1. **Sign Up**
   - Insert into `users` table
   - Insert into `preferences` table (default values)

2. **Update Profile**
   - Update `users` table
   - Optionally create/update `profiles` table

3. **Swipe on User**
   - Insert into `swipes` table
   - Check for mutual like
   - If mutual, insert into `matches` table

4. **Send Message**
   - Insert into `messages` table
   - Update `matches.lastMessageAt`

5. **Read Messages**
   - Update `messages.read` to `true` (bulk)

---

## 🔒 Security & Constraints

1. **Unique Constraints**
   - `users.email` - No duplicate emails
   - `profiles.userId` - One profile per user
   - `preferences.userId` - One preference set per user
   - `swipes[swipedBy, swipedOn]` - No duplicate swipes
   - `matches[user1Id, user2Id]` - No duplicate matches

2. **Cascade Deletes**
   - Deleting a user deletes: profile, preferences, swipes, matches, messages
   - Deleting a match deletes all messages in that match

3. **Indexes**
   - `messages.matchId` - Fast message queries
   - `messages[senderId, receiverId]` - Fast user message queries

4. **Data Validation**
   - All inputs validated with Zod schemas
   - Passwords hashed with bcrypt
   - SQL injection protected by Prisma

---

## ✅ Verification Checklist

- [x] All tables have proper primary keys
- [x] All foreign keys have proper relationships
- [x] All required fields are marked
- [x] All unique constraints are defined
- [x] All cascade deletes are configured
- [x] All indexes are created for performance
- [x] All timestamps are auto-managed
- [x] All data insertions are validated
- [x] All data fetches include proper relations


