import { useEffect, useState } from 'react'

import { getSupabaseClient } from '@/lib/supabase'
import { logger } from '@/utils/logger'

export function useMenuPhotoUrl(venueId: string): string | null {
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const supabase = getSupabaseClient()

    supabase.functions
      .invoke('get-venue-menu-image', {
        method: 'GET',
        headers: { 'x-venue-id': venueId },
      })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          logger.warn('useMenuPhotoUrl: invoke error', { error })
          return
        }
        const result = data as { url?: string | null }
        logger.info('useMenuPhotoUrl: result', { url: result.url })
        setUrl(result.url ?? null)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        logger.warn('useMenuPhotoUrl: unexpected error', { err })
      })

    return () => {
      cancelled = true
    }
  }, [venueId])

  return url
}
