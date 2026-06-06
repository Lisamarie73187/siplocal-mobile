import 'react-native-url-polyfill/auto'

import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import Config from 'react-native-config'

import type { Database } from '@/types/supabase'

let client: SupabaseClient<Database> | null = null

function getSupabaseEnv(): { url: string; anonKey: string } {
  const url = Config.SUPABASE_URL
  const anonKey = Config.SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_ANON_KEY. Copy values from SipLocal/.env.local into .env.',
    )
  }

  return { url, anonKey }
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (client) {
    return client
  }

  const { url, anonKey } = getSupabaseEnv()
  client = createClient<Database>(url, anonKey, {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      // PKCE keeps the auth secret in-app: callbacks deliver a single-use `code`
      // that only this client can redeem, instead of bearer tokens in the URL.
      flowType: 'pkce',
    },
  })
  return client
}
