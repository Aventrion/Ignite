'use client'

import { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import AuthLayout from '@/components/layout/AuthLayout'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { forgotPasswordSchema } from '@/lib/validations'

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [resetUrl, setResetUrl] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: 'onBlur',
  })

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsSubmitting(true)
    setResetUrl(null)
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email.trim().toLowerCase() }),
      })

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Unable to process request')
      }

      setSubmitted(true)
      if (result.resetUrl) {
        setResetUrl(result.resetUrl as string)
      }
      toast.success('Reset instructions sent if your email exists')
    } catch (error: any) {
      toast.error(error.message || 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email to receive a password reset link."
    >
      {submitted ? (
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            If an account exists for this email, a reset link has been sent.
          </p>
          {resetUrl && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <p className="text-xs text-blue-800 mb-2">Development reset link:</p>
              <a className="text-xs break-all text-blue-700 underline" href={resetUrl}>
                {resetUrl}
              </a>
            </div>
          )}
          <Link href="/auth/signin">
            <Button className="w-full">Back to Sign In</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <Input
            label="Email Address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            error={errors.email?.message}
            disabled={isSubmitting}
            {...register('email')}
          />
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold"
            isLoading={isSubmitting}
            disabled={!isDirty || !isValid}
          >
            {isSubmitting ? 'Sending Reset Link...' : 'Send Reset Link'}
          </Button>
          <p className="text-sm text-gray-600 text-center">
            Remembered your password?{' '}
            <Link href="/auth/signin" className="text-primary-600 hover:text-primary-700 font-medium">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
