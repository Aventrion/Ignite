'use client'

import { useState, useEffect } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import AuthLayout from '@/components/layout/AuthLayout'
import { signInSchema } from '@/lib/validations'
import { AlertCircle } from 'lucide-react'
import type { z } from 'zod'

type SignInFormData = z.infer<typeof signInSchema>

export default function SignInPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [generalError, setGeneralError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isValid },
    watch,
    setFocus,
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    mode: 'onBlur', // Changed from 'onChange' to reduce re-renders - validates on blur instead
  })

  const email = watch('email')
  const password = watch('password')

  // Auto-focus email input on mount
  useEffect(() => {
    // Small delay to ensure the input is rendered
    const timer = setTimeout(() => {
      setFocus('email')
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

  const onSubmit = async (data: SignInFormData) => {
    setGeneralError('')
    setIsLoading(true)

    try {
      const result = await signIn('credentials', {
        email: data.email.trim().toLowerCase(),
        password: data.password,
        redirect: false,
      })

      if (result?.error) {
        let errorMessage = 'Invalid email or password'
        
        // Provide more specific error messages
        if (result.error.includes('CredentialsSignin')) {
          errorMessage = 'Invalid email or password. Please check your credentials and try again.'
        } else if (result.error.includes('Email')) {
          errorMessage = 'This email is not registered. Please sign up first.'
          setFocus('email')
        } else if (result.error.includes('Password')) {
          errorMessage = 'Incorrect password. Please try again or reset your password.'
          setFocus('password')
        }

        setGeneralError(errorMessage)
        toast.error(errorMessage, {
          duration: 4000,
        })
      } else {
        toast.success('Welcome back! 🎉', {
          duration: 2000,
        })
        router.push('/discover')
        router.refresh()
      }
    } catch (error) {
      const errorMessage = 'An unexpected error occurred. Please try again.'
      setGeneralError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const isFormValid = isDirty && isValid && !isLoading

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to continue your journey"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1">
          <Input
            {...register('email', {
              onChange: () => setGeneralError(''),
            })}
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            error={errors.email?.message}
            disabled={isLoading}
            aria-describedby={errors.email ? 'email-error' : undefined}
            aria-invalid={errors.email ? 'true' : 'false'}
            className="transition-all"
          />
        </div>

        <div className="space-y-1">
          <Input
            {...register('password')}
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            showPasswordToggle
            error={errors.password?.message}
            disabled={isLoading}
            aria-describedby={errors.password ? 'password-error' : undefined}
            aria-invalid={errors.password ? 'true' : 'false'}
            className="transition-all"
            onKeyDown={(e) => {
              // Submit on Enter key
              if (e.key === 'Enter' && isFormValid) {
                handleSubmit(onSubmit)(e)
              }
            }}
          />
          <div className="mt-2 text-right">
            <Link
              href="/auth/forgot-password"
              className="text-sm text-primary-600 hover:text-primary-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-1"
              tabIndex={isLoading ? -1 : 0}
            >
              Forgot password?
            </Link>
          </div>
        </div>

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
          aria-label={isLoading ? 'Signing in...' : 'Sign in to your account'}
        >
          {isLoading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link
            href="/auth/signup"
            className="text-primary-600 hover:text-primary-700 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-1"
            tabIndex={isLoading ? -1 : 0}
          >
            Sign up
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}


