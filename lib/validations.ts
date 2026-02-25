import { z } from 'zod'

export const signUpSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address (e.g., name@example.com)'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters long')
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter (A-Z)')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter (a-z)')
    .regex(/[0-9]/, 'Password must include at least one number (0-9)'),
  name: z
    .string()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters long')
    .max(50, 'Name must be less than 50 characters'),
  age: z
    .number({ required_error: 'Age is required', invalid_type_error: 'Please enter a valid age' })
    .min(18, 'You must be at least 18 years old to use this service')
    .max(100, 'Please enter a valid age'),
  gender: z.enum(['male', 'female', 'non-binary', 'other'], {
    required_error: 'Please select your gender',
    invalid_type_error: 'Please select a valid gender option',
  }),
  interestedIn: z
    .array(z.enum(['male', 'female', 'non-binary', 'other']))
    .min(1, 'Please select at least one preference'),
  bio: z
    .string()
    .max(500, 'Bio must be less than 500 characters')
    .optional(),
})

export const signInSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  age: z.number().min(18).max(100).optional(),
  bio: z.string().max(500).optional(),
  gender: z.enum(['male', 'female', 'non-binary', 'other']).optional(),
  interestedIn: z.array(z.enum(['male', 'female', 'non-binary', 'other'])).optional(),
  images: z.array(z.string().url()).optional(),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
      city: z.string(),
    })
    .optional(),
})

export const messageSchema = z.object({
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(1000, 'Message must be less than 1000 characters'),
  matchId: z.string().min(1, 'Match ID is required'),
})

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter (A-Z)')
      .regex(/[a-z]/, 'Password must include at least one lowercase letter (a-z)')
      .regex(/[0-9]/, 'Password must include at least one number (0-9)'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

export const swipeSchema = z.object({
  swipedOnId: z.string(),
  action: z.enum(['like', 'pass']),
})

export const preferencesSchema = z.object({
  minAge: z.number().min(18).max(100),
  maxAge: z.number().min(18).max(100),
  maxDistance: z.number().min(1).max(1000),
})

export const notificationTokenSchema = z.object({
  token: z.string().min(1, 'Notification token is required'),
  platform: z.enum(['expo', 'web']),
  enabled: z.boolean().optional(),
})


