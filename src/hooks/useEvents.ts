import { useQuery } from '@tanstack/react-query'

import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { getSupabaseClient } from '@/lib/supabase'
import type { EventDetail, EventVenueSummary } from '@/types/event'
import { logger } from '@/utils/logger'

const EVENT_SELECT = `
  id,
  city_id,
  venue_id,
  title,
  description,
  event_type,
  event_date,
  day_of_week,
  start_time,
  end_time,
  is_published,
  confidence,
  source_urls,
  last_scraped_at,
  last_verified_at,
  community_verified_at,
  created_at,
  updated_at,
  venues!inner (
    id,
    name,
    slug,
    address_line1,
    address_line2,
    postal_code,
    lat,
    lng,
    price_level,
    venue_types,
    website_url,
    phone,
    image_url,
    last_verified_at,
    last_scraped_at
  )
`

export interface UseEventsOptions {
  citySlug?: string
}

export interface UseEventsResult {
  events: EventDetail[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

interface EventQueryRow {
  venues: EventVenueSummary | EventVenueSummary[]
}

function normalizeEvents(
  rows: Array<EventQueryRow & Omit<EventDetail, 'city' | 'venue'>>,
  city: EventDetail['city'],
): EventDetail[] {
  return rows.map((row) => {
    const venueRaw = row.venues
    const venue = Array.isArray(venueRaw) ? venueRaw[0] : venueRaw
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { venues, ...event } = row
    return { ...event, city, venue }
  })
}

async function fetchEvents(citySlug: string): Promise<EventDetail[]> {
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
    .from('events')
    .select(EVENT_SELECT)
    .eq('city_id', city.id)
    .eq('is_published', true)
    .order('event_date', { ascending: true, nullsFirst: false })
    .order('day_of_week', { ascending: true, nullsFirst: false })
    .order('start_time', { ascending: true })

  if (fetchError) {
    throw fetchError
  }

  return normalizeEvents(data ?? [], city)
}

export function useEvents(options: UseEventsOptions = {}): UseEventsResult {
  const citySlug = options.citySlug ?? DEFAULT_CITY_SLUG

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['events', citySlug],
    queryFn: () => fetchEvents(citySlug),
    enabled: citySlug !== '',
    staleTime: 5 * 60 * 1000,
    retry: 2,
  })

  if (error) {
    logger.error('useEvents fetch failed', { citySlug, error })
  }

  return {
    events: data ?? [],
    loading: isLoading,
    error: error instanceof Error ? error : error != null ? new Error('Failed to load events') : null,
    refetch: async () => { await refetch() },
  }
}
