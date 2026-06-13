import { useQuery } from '@tanstack/react-query'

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

async function fetchVenues(citySlug: string): Promise<VenueDetail[]> {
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
  return normalizeVenues((data ?? []) as VenueRow[], cityMeta)
}

export function useVenues(options: UseVenuesOptions = {}): UseVenuesResult {
  const citySlug = options.citySlug ?? DEFAULT_CITY_SLUG

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['venues', citySlug],
    queryFn: () => fetchVenues(citySlug),
    enabled: citySlug !== '',
    staleTime: 5 * 60 * 1000,
    retry: 2,
  })

  if (error) {
    logger.error('useVenues fetch failed', error)
  }

  return {
    venues: data ?? [],
    loading: isLoading,
    error: error instanceof Error ? error : error != null ? new Error('Failed to load venues') : null,
    refetch: async () => { await refetch() },
  }
}
