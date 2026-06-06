import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { useAuth } from '@/hooks/useAuth'
import { getSupabaseClient } from '@/lib/supabase'

export interface UseProfileOnboardingResult {
  needsOnboarding: boolean
  loading: boolean
  refetch: () => Promise<void>
}

const ProfileOnboardingContext = createContext<UseProfileOnboardingResult | null>(null)

export function ProfileOnboardingProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const [needsOnboarding, setNeedsOnboarding] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchStatus = useCallback(async (): Promise<void> => {
    if (!user) {
      setNeedsOnboarding(false)
      setLoading(false)
      return
    }

    setLoading(true)
    const supabase = getSupabaseClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('visitor_type')
      .eq('id', user.id)
      .single()

    if (error || !data) {
      setNeedsOnboarding(false)
    } else {
      setNeedsOnboarding(data.visitor_type == null)
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    if (authLoading) {
      return
    }
    void fetchStatus()
  }, [authLoading, fetchStatus])

  const value = useMemo(
    () => ({
      needsOnboarding,
      loading: authLoading || loading,
      refetch: fetchStatus,
    }),
    [needsOnboarding, authLoading, loading, fetchStatus],
  )

  return (
    <ProfileOnboardingContext.Provider value={value}>{children}</ProfileOnboardingContext.Provider>
  )
}

export function useProfileOnboarding(): UseProfileOnboardingResult {
  const context = useContext(ProfileOnboardingContext)
  if (!context) {
    throw new Error('useProfileOnboarding must be used within ProfileOnboardingProvider')
  }
  return context
}
