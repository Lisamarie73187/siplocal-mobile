import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { AuthError, Session, User } from '@supabase/supabase-js'

import { getSupabaseClient } from '@/lib/supabase'
import { logger } from '@/utils/logger'

export interface UseAuthResult {
  session: Session | null
  user: User | null
  loading: boolean
  error: AuthError | null
  refreshSession: (fallbackSession?: Session | null) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<UseAuthResult | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<AuthError | null>(null)

  useEffect(() => {
    const supabase = getSupabaseClient()

    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (sessionError) {
        logger.error('Failed to load auth session', sessionError)
        setError(sessionError)
      } else {
        setSession(data.session)
        setUser(data.session?.user ?? null)
      }
      setLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const refreshSession = useCallback(async (fallbackSession?: Session | null): Promise<void> => {
    const supabase = getSupabaseClient()
    const { data, error: sessionError } = await supabase.auth.getSession()

    if (sessionError) {
      logger.error('Failed to refresh auth session', sessionError)
      setError(sessionError)
      return
    }

    const nextSession = data.session ?? fallbackSession ?? null
    setSession(nextSession)
    setUser(nextSession?.user ?? null)
    setLoading(false)
  }, [])

  const signOut = useCallback(async (): Promise<void> => {
    const supabase = getSupabaseClient()
    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      logger.error('Failed to sign out', signOutError)
      setError(signOutError)
      return
    }

    setSession(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ session, user, loading, error, refreshSession, signOut }),
    [session, user, loading, error, refreshSession, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): UseAuthResult {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
