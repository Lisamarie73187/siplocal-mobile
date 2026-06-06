import { useCallback, useState } from 'react'
import type { AuthError, Session } from '@supabase/supabase-js'

import { getSupabaseClient } from '@/lib/supabase'
import { logger } from '@/utils/logger'

export type AuthFormMode = 'sign-in' | 'sign-up'

export interface AuthFormResult {
  ok: boolean
  needsEmailConfirmation: boolean
  message: string | null
  session: Session | null
}

function formatAuthError(error: AuthError): string {
  if (error.message === 'Invalid login credentials') {
    return 'Email or password is incorrect.'
  }
  return error.message
}

export function useAuthActions() {
  const [submitting, setSubmitting] = useState(false)

  const submitAuth = useCallback(
    async (mode: AuthFormMode, input: { email: string; password: string }): Promise<AuthFormResult> => {
      setSubmitting(true)

      const email = input.email.trim().toLowerCase()
      const password = input.password

      try {
        const supabase = getSupabaseClient()

        if (mode === 'sign-in') {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password })

          if (error) {
            return {
              ok: false,
              needsEmailConfirmation: false,
              message: formatAuthError(error),
              session: null,
            }
          }

          if (!data.session) {
            return {
              ok: false,
              needsEmailConfirmation: true,
              message: 'Sign in did not create a session. Confirm your email, then try again.',
              session: null,
            }
          }

          return { ok: true, needsEmailConfirmation: false, message: null, session: data.session }
        }

        const { data, error } = await supabase.auth.signUp({ email, password })

        if (error) {
          return {
            ok: false,
            needsEmailConfirmation: false,
            message: formatAuthError(error),
            session: null,
          }
        }

        if (data.session) {
          return { ok: true, needsEmailConfirmation: false, message: null, session: data.session }
        }

        return {
          ok: true,
          needsEmailConfirmation: true,
          message: 'Account created. Check your email to confirm your address, then sign in.',
          session: null,
        }
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : 'Something went wrong. Try again.'
        logger.error('Auth submit failed', caught)
        return { ok: false, needsEmailConfirmation: false, message, session: null }
      } finally {
        setSubmitting(false)
      }
    },
    [],
  )

  return { submitAuth, submitting }
}
