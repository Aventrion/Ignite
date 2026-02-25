'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import NumberInput from '@/components/ui/NumberInput'
import Card from '@/components/ui/Card'
import PageLayout from '@/components/layout/PageLayout'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import Avatar from '@/components/user/Avatar'
import Badge from '@/components/ui/Badge'
import { Edit2 } from 'lucide-react'

interface UserProfile {
  id: string
  email: string
  name: string
  age: number
  bio: string | null
  gender: string
  interestedIn: string[]
  images: string[]
  location: any
  verified?: boolean
}

export default function ProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UserProfile>()

  const fetchProfile = useCallback(async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/users/me', {
        credentials: 'include',
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `Failed to fetch profile: ${response.status}`)
      }
      
      const data = await response.json()
      
      if (!data || !data.id) {
        throw new Error('Invalid profile data received')
      }
      
      setProfile(data)
      // Reset form with fetched data - this populates all fields
      reset({
        name: data.name || '',
        age: data.age || 18,
        bio: data.bio || '',
        gender: data.gender || 'male',
        email: data.email || '',
      })
    } catch (error: any) {
      console.error('Profile fetch error:', error)
      toast.error(error.message || 'Failed to load profile')
      setProfile(null)
    } finally {
      setIsLoading(false)
    }
  }, [reset])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
      return
    }

    if (status === 'authenticated' && session?.user) {
      fetchProfile()
    }
  }, [status, session, router, fetchProfile])

  const onSubmit = async (data: Partial<UserProfile>) => {
    try {
      const response = await fetch('/api/users/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const result = await response.json()
        const errorMessage = result.error || 'Update failed'
        throw new Error(errorMessage)
      }

      const updated = await response.json()
      setProfile(updated)
      setIsEditing(false)
      toast.success('Profile updated successfully!')
      // Reset form with updated data
      reset({
        name: updated.name || '',
        age: updated.age || 18,
        bio: updated.bio || '',
        gender: updated.gender || 'male',
        email: updated.email || '',
      })
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to update profile'
      toast.error(errorMessage)
      console.error('Profile update error:', error)
    }
  }

  // Handle Escape key to cancel editing
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isEditing) {
        reset({
          name: profile?.name || '',
          age: profile?.age || 18,
          bio: profile?.bio || '',
          gender: profile?.gender || 'male',
          email: profile?.email || '',
        })
        setIsEditing(false)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isEditing, profile, reset])

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Loading profile..." />
      </div>
    )
  }

  if (!profile) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Card className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Profile Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              We couldn&apos;t load your profile. Please try again.
            </p>
            <Button onClick={fetchProfile}>Retry</Button>
          </Card>
        </div>
      </PageLayout>
    )
  }

  const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'non-binary', label: 'Non-binary' },
    { value: 'other', label: 'Other' },
  ]

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 py-6">
        <PageHeader
          title="My Profile"
          subtitle="Manage your profile information"
          action={
            <Button
              variant={isEditing ? 'outline' : 'primary'}
              onClick={() => {
                if (isEditing) {
                  reset({
                    name: profile.name || '',
                    age: profile.age || 18,
                    bio: profile.bio || '',
                    gender: profile.gender || 'male',
                    email: profile.email || '',
                  })
                }
                setIsEditing(!isEditing)
              }}
            >
              <Edit2 className="w-4 h-4 mr-2" />
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          }
        />

        <Card className="shadow-lg">
          {process.env.NODE_ENV === 'development' && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs">
              <strong>Debug Info:</strong> User ID: {profile.id} | 
              Email: {profile.email} | 
              Verified: {profile.verified ? 'Yes' : 'No'}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <div className="text-center">
              <Avatar
                src={profile.images?.[0]}
                alt={profile.name || 'Profile'}
                size="xl"
                className="mx-auto mb-4"
              />
              {isEditing && (
                <p className="text-sm text-gray-500">
                  Image upload coming soon
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Name"
                {...register('name', { required: 'Name is required' })}
                disabled={!isEditing}
                error={errors.name?.message}
              />

              <NumberInput
                label="Age"
                min={18}
                max={100}
                {...register('age', {
                  required: 'Age is required',
                  valueAsNumber: true,
                  min: { value: 18, message: 'Must be at least 18' },
                  max: { value: 100, message: 'Must be less than 100' },
                })}
                disabled={!isEditing}
                error={errors.age?.message}
              />

              <Input
                label="Email"
                type="email"
                disabled
                value={profile.email || ''}
                readOnly
              />

              <Select
                label="Gender"
                options={genderOptions}
                {...register('gender', { required: 'Gender is required' })}
                disabled={!isEditing}
                error={errors.gender?.message}
              />
            </div>

            <Textarea
              label="Bio"
              rows={4}
              placeholder="Tell us about yourself..."
              {...register('bio')}
              disabled={!isEditing}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interested In
              </label>
              <div className="flex flex-wrap gap-2">
                {['male', 'female', 'non-binary', 'other'].map((option) => (
                  <Badge
                    key={option}
                    variant={
                      (profile.interestedIn || []).includes(option)
                        ? 'primary'
                        : 'default'
                    }
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </Badge>
                ))}
              </div>
              {(!profile.interestedIn || profile.interestedIn.length === 0) && (
                <p className="text-sm text-gray-500 mt-2">
                  No preferences set
                </p>
              )}
              {isEditing && (
                <p className="text-sm text-gray-500 mt-2">
                  Gender preferences editing coming soon
                </p>
              )}
            </div>

            {isEditing && (
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    reset({
                      name: profile.name || '',
                      age: profile.age || 18,
                      bio: profile.bio || '',
                      gender: profile.gender || 'male',
                      email: profile.email || '',
                    })
                    setIsEditing(false)
                  }}
                  aria-label="Cancel editing"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  aria-label="Save profile changes"
                >
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </Card>
      </div>
    </PageLayout>
  )
}

