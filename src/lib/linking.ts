import { Linking } from 'react-native'

import { getSupabaseClient } from '@/lib/supabase'

export const AUTH_CALLBACK_URL = 'siplocal://auth/callback'

export async function handleAuthDeepLink(url: string): Promise<void> {
  if (!url.startsWith(AUTH_CALLBACK_URL)) {
    return
  }

  // PKCE only: redeem the single-use `code` for a session. We intentionally do
  // not accept access/refresh tokens from the URL — a custom scheme can be
  // triggered by any app or website, so honoring inbound tokens would let an
  // attacker fixate the victim's session onto an attacker-controlled account.
  const queryIndex = url.indexOf('?')
  if (queryIndex === -1) {
    return
  }

  const params = new URLSearchParams(url.slice(queryIndex + 1))
  const code = params.get('code')
  if (!code) {
    return
  }

  const supabase = getSupabaseClient()
  await supabase.auth.exchangeCodeForSession(code)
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
