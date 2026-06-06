import { appleAuth } from '@invertase/react-native-apple-authentication'
import type { AuthError, Session } from '@supabase/supabase-js'

import { getSupabaseClient } from '@/lib/supabase'
import { logger } from '@/utils/logger'

const IOS_BUNDLE_ID = 'com.siplocal.app'

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.')
  if (parts.length < 2) {
    return null
  }

  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const json =
      typeof globalThis.atob === 'function'
        ? globalThis.atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8')
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

function getAppleAudience(identityToken: string): string | null {
  const payload = decodeJwtPayload(identityToken)
  const audience = payload?.aud
  return typeof audience === 'string' ? audience : null
}

function getAppleErrorCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code)
  }
  return null
}

function isAppleCancelError(error: unknown): boolean {
  return getAppleErrorCode(error) === appleAuth.Error.CANCELED
}

function isNonceError(error: AuthError | null): boolean {
  const message = error?.message?.toLowerCase() ?? ''
  const code = error?.code?.toLowerCase() ?? ''
  return message.includes('nonce') || code.includes('nonce')
}

function isProviderDisabledError(error: AuthError | null): boolean {
  return error?.code === 'provider_disabled'
}

function formatAuthError(error: unknown, identityToken?: string): string {
  if (isAppleCancelError(error)) {
    return ''
  }

  const appleCode = getAppleErrorCode(error)
  if (appleCode === appleAuth.Error.FAILED) {
    return 'Apple sign-in failed. On the simulator, sign into an Apple ID under Settings → Apple Account first.'
  }
  if (appleCode === appleAuth.Error.NOT_HANDLED) {
    return 'Apple sign-in was not handled. Rebuild the app after enabling Sign in with Apple in Xcode.'
  }
  if (appleCode === appleAuth.Error.INVALID_RESPONSE) {
    return 'Apple returned an invalid sign-in response. Try again or use a physical iPhone.'
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const authError = error as AuthError
    const message = String(authError.message)
    const status = authError.status ? ` (${authError.status})` : ''
    const audience = identityToken ? getAppleAudience(identityToken) : null

    if (isProviderDisabledError(authError)) {
      return `Apple sign-in is not enabled in Supabase${status}. Open Supabase Dashboard → Authentication → Providers → Apple, turn it on, and add ${audience ?? IOS_BUNDLE_ID} under Client IDs.`
    }

    if (
      message.toLowerCase().includes('audience') ||
      message.toLowerCase().includes('client id') ||
      message.toLowerCase().includes('issuer')
    ) {
      return `${message}${status}. Add ${audience ?? IOS_BUNDLE_ID} to the Apple provider Client IDs list in Supabase.`
    }

    if (message.toLowerCase().includes('provider') || message.toLowerCase().includes('apple')) {
      return `${message}${status}. Check that Apple auth is enabled in Supabase and configured for bundle ID ${IOS_BUNDLE_ID}.`
    }

    return `${message}${status}`
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Apple sign-in failed'
}

async function persistSupabaseSession(session: Session): Promise<void> {
  const supabase = getSupabaseClient()
  const { error } = await supabase.auth.setSession({
    access_token: session.access_token,
    refresh_token: session.refresh_token,
  })

  if (error) {
    throw error
  }
}

async function signInWithAppleToken(identityToken: string, rawNonce?: string | null): Promise<Session> {
  const supabase = getSupabaseClient()

  const attempt = async (withNonce: boolean): Promise<{ session: Session | null; error: AuthError | null }> => {
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: identityToken,
      ...(withNonce && rawNonce ? { nonce: rawNonce } : {}),
    })
    return { session: data.session, error }
  }

  let { session, error } = await attempt(Boolean(rawNonce))

  if (error && isNonceError(error)) {
    logger.warn('Apple sign-in nonce validation failed, retrying without nonce')
    ;({ session, error } = await attempt(false))
  }

  if (error) {
    throw error
  }

  if (!session) {
    const audience = getAppleAudience(identityToken)
    throw new Error(
      `Supabase did not create a session. In Supabase Dashboard → Authentication → Providers → Apple, enable Apple and add ${audience ?? IOS_BUNDLE_ID} under Client IDs.`,
    )
  }

  await persistSupabaseSession(session)
  return session
}

async function saveAppleProfileName(
  session: Session,
  givenName?: string | null,
  familyName?: string | null,
): Promise<void> {
  const fullName = [givenName, familyName].filter(Boolean).join(' ')
  if (!fullName || !session.user || session.user.user_metadata?.full_name) {
    return
  }

  const supabase = getSupabaseClient()
  const { error: profileError } = await supabase.auth.updateUser({
    data: {
      full_name: fullName,
      given_name: givenName ?? null,
      family_name: familyName ?? null,
    },
  })

  if (profileError) {
    logger.warn('Signed in, but failed to save Apple profile name', profileError)
  }
}

export async function signInWithAppleNative(): Promise<Session> {
  if (!appleAuth.isSupported) {
    throw new Error(
      'Sign in with Apple is not supported on this device. Use a physical iPhone or a simulator on iOS 13+.',
    )
  }

  const response = await appleAuth.performRequest({
    requestedOperation: appleAuth.Operation.LOGIN,
    requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
  })

  if (!response.identityToken?.trim()) {
    throw new Error('Apple sign-in did not return an identity token')
  }

  const session = await signInWithAppleToken(response.identityToken, response.nonce)
  await saveAppleProfileName(session, response.fullName?.givenName, response.fullName?.familyName)
  return session
}

export function getAppleSignInErrorMessage(error: unknown, identityToken?: string): string {
  if (isAppleCancelError(error)) {
    return ''
  }
  return formatAuthError(error, identityToken)
}

export type AppleSignInResult =
  | { status: 'success'; session: Session }
  | { status: 'cancelled'; session: null; error: null }
  | { status: 'error'; session: null; error: string }

export async function runAppleSignIn(): Promise<AppleSignInResult> {
  let identityToken: string | undefined

  try {
    if (!appleAuth.isSupported) {
      return {
        status: 'error',
        session: null,
        error:
          'Sign in with Apple is not supported on this device. Use a physical iPhone or a simulator on iOS 13+.',
      }
    }

    const response = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    })

    identityToken = response.identityToken?.trim()
    if (!identityToken) {
      return { status: 'error', session: null, error: 'Apple sign-in did not return an identity token' }
    }

    const session = await signInWithAppleToken(identityToken, response.nonce)
    await saveAppleProfileName(session, response.fullName?.givenName, response.fullName?.familyName)
    return { status: 'success', session }
  } catch (caught) {
    if (isAppleCancelError(caught)) {
      return { status: 'cancelled', session: null, error: null }
    }

    const message =
      getAppleSignInErrorMessage(caught, identityToken) ||
      formatAuthError(caught, identityToken) ||
      'Apple sign-in failed'
    logger.error('Apple sign-in failed', caught)
    return { status: 'error', session: null, error: message }
  }
}
