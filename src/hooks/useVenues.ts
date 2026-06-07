import { useCallback, useEffect, useState } from 'react'

import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { getSupabaseClient } from '@/lib/supabase'
import { normalizeVenues, VENUE_SELECT, type VenueRow } from '@/lib/venueQuery'
import type { VenueDetail } from '@/types/venue'
import { logger } from '@/utils/logger'

export interface UseVenuesOptions {
  citySlug?: string
}

export interface UseVenuesResult {
  venues: VenueDetail[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useVenues(options: UseVenuesOptions = {}): UseVenuesResult {
  const citySlug = options.citySlug ?? DEFAULT_CITY_SLUG
  const [venues, setVenues] = useState<VenueDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchVenues = useCallback(async (): Promise<void> => {
    setLoading(true)
    setError(null)

    try {
      const supabase = getSupabaseClient()

      const { data: city, error: cityError } = await supabase
        .from('cities')
        .select('id, slug, name, timezone')
        .eq('slug', citySlug)
        .eq('is_active', true)
        .single()

      if (cityError) {
        throw cityError
      }

      const { data, error: fetchError } = await supabase
        .from('venues')
        .select(VENUE_SELECT)
        .eq('city_id', city.id)
        .eq('data_status', 'live')
        .eq('is_published', true)
        .is('archived_at', null)
        .order('name')

      if (fetchError) {
        throw fetchError
      }

      const cityMeta = { slug: city.slug, name: city.name, timezone: city.timezone }
      setVenues(normalizeVenues((data ?? []) as VenueRow[], cityMeta))
    } catch (caught) {
      const nextError = caught instanceof Error ? caught : new Error('Failed to load venues')
      logger.error('useVenues fetch failed', nextError)
      setError(nextError)
      setVenues([])
    } finally {
      setLoading(false)
    }
  }, [citySlug])

  useEffect(() => {
    void fetchVenues()
  }, [fetchVenues])

  return { venues, loading, error, refetch: fetchVenues }
}
