import { useState } from 'react'
import { Platform } from 'react-native'

import type { AuthFormMode } from '@/hooks/useAuthActions'
import { useAuthActions } from '@/hooks/useAuthActions'
import { runAppleSignIn } from '@/lib/appleAuth'
import { useAuth } from '@/hooks/useAuth'
import { logger } from '@/utils/logger'

export interface UseAuthFormResult {
  authMode: AuthFormMode
  email: string
  password: string
  busy: boolean
  submitting: boolean
  appleSigningIn: boolean
  statusMessage: string | null
  statusTone: 'error' | 'info'
  setAuthMode: (mode: AuthFormMode) => void
  setEmail: (email: string) => void
  setPassword: (password: string) => void
  clearStatus: () => void
  submitEmailAuth: () => Promise<void>
  signInWithApple: () => Promise<void>
}

export function useAuthForm(): UseAuthFormResult {
  const { refreshSession } = useAuth()
  const { submitAuth, submitting } = useAuthActions()
  const [authMode, setAuthModeState] = useState<AuthFormMode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [appleSigningIn, setAppleSigningIn] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [statusTone, setStatusTone] = useState<'error' | 'info'>('error')

  const busy = submitting || appleSigningIn

  const setStatus = (message: string | null, tone: 'error' | 'info' = 'error'): void => {
    setStatusMessage(message)
    setStatusTone(tone)
  }

  const clearStatus = (): void => setStatus(null)

  const setAuthMode = (mode: AuthFormMode): void => {
    setAuthModeState(mode)
    clearStatus()
  }

  const submitEmailAuth = async (): Promise<void> => {
    if (!email.trim() || !password) {
      setStatus('Enter your email and password.')
      return
    }

    setStatus(null)

    const result = await submitAuth(authMode, { email, password })

    if (!result.ok) {
      setStatus(result.message ?? 'Sign in failed.')
      return
    }

    if (result.session) {
      await refreshSession(result.session)
      setPassword('')
      return
    }

    setStatus(
      result.message ?? 'Check your email to confirm your account, then sign in.',
      'info',
    )
  }

  const signInWithApple = async (): Promise<void> => {
    if (Platform.OS !== 'ios') {
      return
    }

    setAppleSigningIn(true)
    setStatus(null)

    try {
      const result = await runAppleSignIn()

      if (result.status === 'cancelled') {
        setStatus('Sign in was cancelled.')
        return
      }

      if (result.status === 'error') {
        setStatus(result.error)
        return
      }

      await refreshSession(result.session)

      if (!result.session.user) {
        setStatus('Signed in, but Supabase did not return a user profile. Try again.')
      }
    } catch (caught) {
      logger.error('Apple sign-in failed', caught)
      setStatus(caught instanceof Error ? caught.message : 'Apple sign-in failed')
    } finally {
      setAppleSigningIn(false)
    }
  }

  return {
    authMode,
    email,
    password,
    busy,
    submitting,
    appleSigningIn,
    statusMessage,
    statusTone,
    setAuthMode,
    setEmail,
    setPassword,
    clearStatus,
    submitEmailAuth,
    signInWithApple,
  }
}
