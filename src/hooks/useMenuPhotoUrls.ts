import { useEffect, useState } from 'react'

import { getSupabaseClient } from '@/lib/supabase'
import { logger } from '@/utils/logger'

export function useMenuPhotoUrls(venueId: string): string[] {
  const [urls, setUrls] = useState<string[]>([])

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
          logger.warn('useMenuPhotoUrls: invoke error', { error })
          return
        }
        const result = data as { url?: string | null; urls?: string[] }
        const resolvedUrls = result.urls ?? (result.url ? [result.url] : [])
        logger.info('useMenuPhotoUrls: result', { count: resolvedUrls.length })
        setUrls(resolvedUrls)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        logger.warn('useMenuPhotoUrls: unexpected error', { err })
      })

    return () => {
      cancelled = true
    }
  }, [venueId])

  return urls
}
