import { Linking } from 'react-native'

import { getSupabaseClient } from '@/lib/supabase'

export const AUTH_CALLBACK_URL = 'siplocal://auth/callback'

export async function handleAuthDeepLink(url: string): Promise<void> {
  if (!url.startsWith(AUTH_CALLBACK_URL)) {
    return
  }

  const supabase = getSupabaseClient()
  const hashIndex = url.indexOf('#')
  const queryIndex = url.indexOf('?')

  if (hashIndex !== -1) {
    const params = new URLSearchParams(url.slice(hashIndex + 1))
    const accessToken = params.get('access_token')
    const refreshToken = params.get('refresh_token')
    if (accessToken && refreshToken) {
      await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      return
    }
  }

  if (queryIndex !== -1) {
    const params = new URLSearchParams(url.slice(queryIndex + 1))
    const code = params.get('code')
    if (code) {
      await supabase.auth.exchangeCodeForSession(code)
    }
  }
}

export function subscribeToAuthLinks(onError?: (error: Error) => void): () => void {
  const handleUrl = (event: { url: string }): void => {
    void handleAuthDeepLink(event.url).catch((error: unknown) => {
      onError?.(error instanceof Error ? error : new Error('Auth deep link failed'))
    })
  }

  const subscription = Linking.addEventListener('url', handleUrl)

  void Linking.getInitialURL().then((url) => {
    if (url) {
      void handleAuthDeepLink(url)
    }
  })

  return () => subscription.remove()
}
