'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import AuthLayout from '@/components/layout/AuthLayout'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import { resetPasswordSchema } from '@/lib/validations'

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tokenFromUrl = useMemo(() => searchParams.get('token') || '', [searchParams])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isDirty },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    mode: 'onBlur',
    defaultValues: {
      token: tokenFromUrl,
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (data: ResetPasswordForm) => {
    setIsSubmitting(true)
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || 'Failed to reset password')
      }

      setSubmitted(true)
      toast.success('Password reset successful')
      setTimeout(() => {
        router.push('/auth/signin')
      }, 1200)
    } catch (error: any) {
      toast.error(error.message || 'Failed to reset password')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!tokenFromUrl) {
    return (
      <AuthLayout
        title="Invalid Reset Link"
        subtitle="This link is missing a token. Request a new reset link."
      >
        <Link href="/auth/forgot-password">
          <Button className="w-full">Request New Link</Button>
        </Link>
      </AuthLayout>
    )
  }

  if (submitted) {
    return (
      <AuthLayout
        title="Password Updated"
        subtitle="Redirecting you to sign in."
      >
        <Link href="/auth/signin">
          <Button className="w-full">Go to Sign In</Button>
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Create a new password for your account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <Input
          type="hidden"
          {...register('token')}
        />
        <Input
          label="New Password"
          type="password"
          placeholder="Enter your new password"
          autoComplete="new-password"
          showPasswordToggle
          error={errors.password?.message}
          disabled={isSubmitting}
          {...register('password')}
        />
        <Input
          label="Confirm New Password"
          type="password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          showPasswordToggle
          error={errors.confirmPassword?.message}
          disabled={isSubmitting}
          {...register('confirmPassword')}
        />
        <Button
          type="submit"
          className="w-full h-12 text-base font-semibold"
          isLoading={isSubmitting}
          disabled={!isDirty || !isValid}
        >
          {isSubmitting ? 'Updating Password...' : 'Reset Password'}
        </Button>
      </form>
    </AuthLayout>
  )
}
