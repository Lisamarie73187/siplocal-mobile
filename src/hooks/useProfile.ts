import { useCallback, useEffect, useState } from 'react'

import { useAuth } from '@/hooks/useAuth'
import { getUserProfile, type UserProfileData } from '@/lib/profileApi'

export interface UseProfileResult {
  profile: UserProfileData | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useProfile(): UseProfileResult {
  const { user, loading: authLoading } = useAuth()
  const [profile, setProfile] = useState<UserProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = useCallback(async (): Promise<void> => {
    if (!user) {
      setProfile(null)
      setError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const data = await getUserProfile()
      setProfile(data)
      setError(null)
    } catch (caught) {
      setProfile(null)
      setError(caught instanceof Error ? caught.message : 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (authLoading) {
      return
    }
    void fetchProfile()
  }, [authLoading, fetchProfile])

  return {
    profile,
    loading: authLoading || loading,
    error,
    refetch: fetchProfile,
  }
}
