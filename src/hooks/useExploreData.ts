import { useCallback, useEffect, useMemo, useState } from 'react'

import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { useAppReady } from '@/hooks/useAppReady'
import { useEvents } from '@/hooks/useEvents'
import { useVenues } from '@/hooks/useVenues'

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

export function useExploreData(): UseExploreDataResult {
  const { markContentReady } = useAppReady()
  const { venues, loading: venuesLoading, error: venuesError, refetch: refetchVenues } =
    useVenues({ citySlug: DEFAULT_CITY_SLUG })
  const { events, loading: eventsLoading, error: eventsError, refetch: refetchEvents } =
    useEvents({ citySlug: DEFAULT_CITY_SLUG })
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!venuesLoading && !eventsLoading) {
      markContentReady()
    }
  }, [venuesLoading, eventsLoading, markContentReady])

  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true)
    await Promise.all([refetchVenues(), refetchEvents()])
    setRefreshing(false)
  }, [refetchVenues, refetchEvents])

  const handleRetry = useCallback((): void => {
    void handleRefresh()
  }, [handleRefresh])

  const cityName = useMemo(
    () => venues[0]?.city.name ?? events[0]?.city.name ?? 'Bend, OR',
    [venues, events],
  )

  return {
    venues,
    events,
    loading: venuesLoading || eventsLoading,
    error: venuesError ?? eventsError,
    cityName,
    refreshing,
    handleRefresh,
    handleRetry,
  }
}
