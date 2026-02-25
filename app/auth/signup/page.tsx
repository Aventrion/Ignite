'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signUpSchema } from '@/lib/validations'
import type { z } from 'zod'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import NumberInput from '@/components/ui/NumberInput'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import InterestedInSelector from '@/components/form/InterestedInSelector'
import AuthLayout from '@/components/layout/AuthLayout'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

type SignUpForm = z.infer<typeof signUpSchema>

const genderOptions = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'other', label: 'Other' },
]

interface PasswordRequirement {
  met: boolean
  label: string
}

// Enhanced password strength checker with detailed requirements
const getPasswordStrength = (password: string): {
  strength: 'weak' | 'medium' | 'strong'
  message: string
  requirements: PasswordRequirement[]
  score: number
} => {
  if (!password) {
    return {
      strength: 'weak',
      message: '',
      requirements: [
        { met: false, label: 'At least 8 characters' },
        { met: false, label: 'One uppercase letter' },
        { met: false, label: 'One lowercase letter' },
        { met: false, label: 'One number' },
      ],
      score: 0,
    }
  }

  const hasLength = password.length >= 8
  const hasUpper = /[A-Z]/.test(password)
  const hasLower = /[a-z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)

  const requirements: PasswordRequirement[] = [
    { met: hasLength, label: 'At least 8 characters' },
    { met: hasUpper, label: 'One uppercase letter (A-Z)' },
    { met: hasLower, label: 'One lowercase letter (a-z)' },
    { met: hasNumber, label: 'One number (0-9)' },
  ]

  const score = [hasLength, hasUpper, hasLower, hasNumber, hasSpecial].filter(Boolean).length

  let strength: 'weak' | 'medium' | 'strong' = 'weak'
  let message = 'Weak password'

  if (score >= 4 && hasLength && hasUpper && hasLower && hasNumber) {
    strength = 'strong'
    message = 'Strong password'
  } else if (score >= 3) {
    strength = 'medium'
    message = 'Medium strength'
  }

  return { strength, message, requirements, score }
}

export default function SignUpPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setFocus,
    formState: { errors, isDirty, isValid },
  } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    mode: 'onBlur', // Validate on blur to reduce re-renders
    defaultValues: {
      interestedIn: [],
    },
  })

  // Use debounced watch for password to reduce re-renders while still showing real-time feedback
  const interestedIn = watch('interestedIn') || []
  const password = watch('password') || ''
  const email = watch('email') || ''
  
  // Memoize password strength calculation to prevent unnecessary recalculations
  const passwordStrength = useMemo(
    () => getPasswordStrength(password),
    [password]
  )

  // Auto-focus first input
  useEffect(() => {
    const timer = setTimeout(() => {
      setFocus('name')
    }, 100)
    return () => clearTimeout(timer)
  }, [setFocus])

  // Clear general error when form values change - debounced
  useEffect(() => {
    if (!generalError) return
    
    const timer = setTimeout(() => {
      if (email || password) {
        setGeneralError('')
      }
    }, 300)
    
    return () => clearTimeout(timer)
  }, [email, password, generalError])

  const onSubmit = async (data: SignUpForm) => {
    setGeneralError('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          email: data.email.trim().toLowerCase(),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        let errorMessage = result.error || 'Sign up failed'
        
        // Provide more specific error messages
        if (result.error?.includes('email') || result.error?.includes('Email')) {
          errorMessage = 'This email is already registered. Please sign in instead.'
          setFocus('email')
        } else if (result.error?.includes('password') || result.error?.includes('Password')) {
          errorMessage = 'Password does not meet requirements. Please check the requirements below.'
          setFocus('password')
        }

        setGeneralError(errorMessage)
        toast.error(errorMessage, {
          duration: 4000,
        })
        return
      }

      toast.success('Account created successfully! 🎉', {
        duration: 3000,
        icon: '✅',
      })
      
      // Small delay before redirect to show success message
      setTimeout(() => {
        router.push('/auth/signin')
      }, 1000)
    } catch (error: any) {
      const errorMessage = error.message || 'An unexpected error occurred. Please try again.'
      setGeneralError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid = isDirty && isValid && !isLoading

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Start your journey to find love"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input
          label="Full Name"
          type="text"
          placeholder="Enter your full name"
          error={errors.name?.message}
          autoComplete="name"
          disabled={isLoading}
          {...register('name', {
            onChange: () => setGeneralError(''),
          })}
          aria-describedby={errors.name ? 'name-error' : undefined}
          aria-invalid={errors.name ? 'true' : 'false'}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          autoComplete="email"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          disabled={isLoading}
          {...register('email', {
            onChange: () => setGeneralError(''),
          })}
          aria-describedby={errors.email ? 'email-error' : undefined}
          aria-invalid={errors.email ? 'true' : 'false'}
        />

        <div className="space-y-2">
          <Input
            label="Password"
            type="password"
            placeholder="Create a strong password"
            error={errors.password?.message}
            autoComplete="new-password"
            showPasswordToggle
            disabled={isLoading}
            {...register('password', {
              onChange: () => setGeneralError(''),
            })}
            aria-describedby={errors.password ? 'password-error' : password ? 'password-strength' : undefined}
            aria-invalid={errors.password ? 'true' : 'false'}
          />
          {password && (
            <div className="mt-2 space-y-2" id="password-strength" role="status" aria-live="polite">
              <div className="flex items-center gap-2">
                <div className={`h-2 flex-1 rounded transition-all ${
                  passwordStrength.strength === 'weak' ? 'bg-red-500' :
                  passwordStrength.strength === 'medium' ? 'bg-yellow-500' :
                  'bg-green-500'
                }`} />
                <span className={`text-xs font-medium whitespace-nowrap ${
                  passwordStrength.strength === 'weak' ? 'text-red-600' :
                  passwordStrength.strength === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {passwordStrength.message}
                </span>
              </div>
              <div className="space-y-1.5">
                {passwordStrength.requirements.map((req, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs">
                    {req.met ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" aria-hidden="true" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0" aria-hidden="true" />
                    )}
                    <span className={req.met ? 'text-green-600' : 'text-gray-500'}>
                      {req.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <NumberInput
          label="Age"
          min={18}
          max={100}
          error={errors.age?.message}
          disabled={isLoading}
          {...register('age', { valueAsNumber: true })}
          aria-describedby={errors.age ? 'age-error' : undefined}
          aria-invalid={errors.age ? 'true' : 'false'}
        />

        <Select
          label="Gender"
          options={genderOptions}
          error={errors.gender?.message}
          disabled={isLoading}
          {...register('gender')}
          aria-describedby={errors.gender ? 'gender-error' : undefined}
          aria-invalid={errors.gender ? 'true' : 'false'}
        />

        <InterestedInSelector
          value={interestedIn}
          onChange={(value) => {
            setValue('interestedIn', value as any, { shouldValidate: true })
            setGeneralError('')
          }}
          error={errors.interestedIn?.message as string}
          disabled={isLoading}
        />

        <Textarea
          label="Bio (Optional)"
          rows={3}
          placeholder="Tell us about yourself..."
          error={errors.bio?.message}
          disabled={isLoading}
          {...register('bio')}
          aria-describedby={errors.bio ? 'bio-error' : undefined}
          aria-invalid={errors.bio ? 'true' : 'false'}
        />

        {generalError && (
          <div 
            className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 animate-slide-down"
            role="alert"
            aria-live="assertive"
          >
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-red-600 flex-1">{generalError}</p>
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl transition-all"
          isLoading={isLoading}
          disabled={!isFormValid}
          aria-label={isLoading ? 'Creating account...' : 'Create your account'}
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            href="/auth/signin"
            className="text-primary-600 hover:text-primary-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-1"
            tabIndex={isLoading ? -1 : 0}
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}

