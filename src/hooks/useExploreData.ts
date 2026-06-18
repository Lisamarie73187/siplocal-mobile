import { useCallback, useEffect, useMemo, useState } from 'react'

import { useActiveCity } from '@/hooks/useActiveCity'
import { useAppReady } from '@/hooks/useAppReady'
import { useEvents } from '@/hooks/useEvents'
import { useVenues } from '@/hooks/useVenues'
import { distanceMiles } from '@/utils/geo'

const MAX_CITY_VENUE_DISTANCE_MILES = 25

export interface UseExploreDataOptions {
  userLocation?: { latitude: number; longitude: number } | null
}

export interface UseExploreDataResult {
  venues: ReturnType<typeof useVenues>['venues']
  events: ReturnType<typeof useEvents>['events']
  loading: boolean
  error: Error | null | undefined
  cityName: string
  refreshing: boolean
  handleRefresh: () => Promise<void>
  handleRetry: () => void
}

export function useExploreData(options: UseExploreDataOptions = {}): UseExploreDataResult {
  const { userLocation } = options
  const { markContentReady } = useAppReady()
  const { activeCity, loading: activeCityLoading } = useActiveCity()
  const citySlug = activeCity?.slug ?? ''

  const { venues: allVenues, loading: venuesLoading, error: venuesError, refetch: refetchVenues } =
    useVenues({ citySlug })
  const { events: allEvents, loading: eventsLoading, error: eventsError, refetch: refetchEvents } =
    useEvents({ citySlug })
  const [refreshing, setRefreshing] = useState(false)

  const centerLat = userLocation?.latitude ?? activeCity?.center_lat ?? 0
  const centerLng = userLocation?.longitude ?? activeCity?.center_lng ?? 0
  const hasCityCenter = centerLat !== 0 || centerLng !== 0

  const venues = useMemo(() => {
    if (!hasCityCenter) return allVenues
    return allVenues.filter(
      (venue) => distanceMiles(centerLat, centerLng, venue.lat, venue.lng) <= MAX_CITY_VENUE_DISTANCE_MILES,
    )
  }, [allVenues, centerLat, centerLng, hasCityCenter])

  const events = useMemo(() => {
    if (!hasCityCenter) return allEvents
    return allEvents.filter(
      (event) =>
        distanceMiles(centerLat, centerLng, event.venue.lat, event.venue.lng) <= MAX_CITY_VENUE_DISTANCE_MILES,
    )
  }, [allEvents, centerLat, centerLng, hasCityCenter])

  const loading = activeCityLoading || venuesLoading || eventsLoading

  useEffect(() => {
    if (!loading) {
      markContentReady()
    }
  }, [loading, markContentReady])

  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true)
    await Promise.all([refetchVenues(), refetchEvents()])
    setRefreshing(false)
  }, [refetchVenues, refetchEvents])

  const handleRetry = useCallback((): void => {
    void handleRefresh()
  }, [handleRefresh])

  const cityName = useMemo(
    () => activeCity?.name || venues[0]?.city.name || events[0]?.city.name || '',
    [activeCity?.name, venues, events],
  )

  return {
    venues,
    events,
    loading,
    error: venuesError ?? eventsError,
    cityName,
    refreshing,
    handleRefresh,
    handleRetry,
  }
}
