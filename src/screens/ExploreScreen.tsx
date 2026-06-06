import { useCallback, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { DiscoveryHeader } from '@/components/DiscoveryHeader/DiscoveryHeader'
import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { LeftTimelineDrawer } from '@/components/LeftTimelineDrawer/LeftTimelineDrawer'
import { TimelinePanel } from '@/components/TimelinePanel/TimelinePanel'
import { EventDetailContent } from '@/components/EventDetailSheet/EventDetailContent'
import { VenueDetailContent } from '@/components/VenueDetailSheet/VenueDetailContent'
import { VenueDetailBottomSheet } from '@/components/VenueDetailSheet/VenueDetailBottomSheet'
import { VenueMap } from '@/components/VenueMap/VenueMap'
import { useAppReady } from '@/hooks/useAppReady'
import { useDiscoveryFilters } from '@/hooks/useDiscoveryFilters'
import { useEventTimeline } from '@/hooks/useEventTimeline'
import { useEvents } from '@/hooks/useEvents'
import { useHappyHourTimeline } from '@/hooks/useHappyHourTimeline'
import { useMap, type MapViewport } from '@/hooks/useMap'
import { useUserLocation } from '@/hooks/useUserLocation'
import { useVenues } from '@/hooks/useVenues'
import type { VenueDetail } from '@/types/venue'
import { colors } from '@/theme/tokens'
import { distanceMiles, formatDistanceMiles } from '@/utils/geo'

type ViewMode = 'timeline' | 'map'

function venuesForMap(
  contentType: 'happy_hours' | 'events',
  venueTimelineVenues: VenueDetail[],
  eventMapVenues: VenueDetail[],
): VenueDetail[] {
  return contentType === 'events' ? eventMapVenues : venueTimelineVenues
}

export function ExploreScreen() {
  const insets = useSafeAreaInsets()
  const { markContentReady } = useAppReady()
  const { venues, loading: venuesLoading, error: venuesError, refetch: refetchVenues } =
    useVenues({ citySlug: 'bend-or' })
  const { events, loading: eventsLoading, error: eventsError, refetch: refetchEvents } =
    useEvents({ citySlug: 'bend-or' })

  useEffect(() => {
    if (!venuesLoading && !eventsLoading) {
      markContentReady()
    }
  }, [venuesLoading, eventsLoading, markContentReady])
  const map = useMap()
  const {
    userLocation,
    loading: locatingUser,
    error: locationError,
    requestLocation,
    clearError: clearLocationError,
  } = useUserLocation()
  const discoveryFilters = useDiscoveryFilters()
  const { contentType } = discoveryFilters.applied

  const [viewMode, setViewMode] = useState<ViewMode>('timeline')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [suggestVenueOpen, setSuggestVenueOpen] = useState(false)
  const distanceOrigin = useMemo((): MapViewport => {
    if (userLocation) {
      return {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        zoom: map.viewport.zoom,
      }
    }
    return map.viewport
  }, [map.viewport, userLocation])

  const venueTimeline = useHappyHourTimeline({
    venues,
    filters: discoveryFilters.applied,
    origin: distanceOrigin,
  })

  const eventTimeline = useEventTimeline({
    events,
    filters: discoveryFilters.applied,
    origin: distanceOrigin,
  })

  const eventMapVenues = useMemo(() => {
    const ids = new Set(eventTimeline.filteredEvents.map((event) => event.venue.id))
    return venues.filter((venue) => ids.has(venue.id))
  }, [eventTimeline.filteredEvents, venues])

  const mapVenues = useMemo(
    () => venuesForMap(contentType, venueTimeline.filteredVenues, eventMapVenues),
    [contentType, venueTimeline.filteredVenues, eventMapVenues],
  )

  const resultCount =
    contentType === 'events'
      ? eventTimeline.filteredEvents.length
      : venueTimeline.filteredVenues.length

  const isLiveDay = contentType === 'events' ? eventTimeline.isLiveDay : venueTimeline.isLiveDay
  const categoryCounts = venueTimeline.categoryCounts
  const loading = contentType === 'events' ? eventsLoading : venuesLoading
  const error = venuesError ?? eventsError
  const cityName = venues[0]?.city.name ?? events[0]?.city.name ?? 'Bend, OR'

  const selectedEvent = useMemo(() => {
    if (!selectedEventId) {
      return null
    }
    return events.find((event) => event.id === selectedEventId) ?? null
  }, [events, selectedEventId])

  const selectedVenue = useMemo(() => {
    if (!map.selectedVenueId) {
      return null
    }
    return venues.find((venue) => venue.id === map.selectedVenueId) ?? null
  }, [map.selectedVenueId, venues])

  const selectedDistanceLabel = useMemo(() => {
    const target =
      contentType === 'events' && selectedEvent
        ? {
            lat: selectedEvent.venue.lat,
            lng: selectedEvent.venue.lng,
          }
        : selectedVenue
          ? { lat: selectedVenue.lat, lng: selectedVenue.lng }
          : null

    if (!target) {
      return undefined
    }

    return formatDistanceMiles(
      distanceMiles(
        distanceOrigin.latitude,
        distanceOrigin.longitude,
        target.lat,
        target.lng,
      ),
    )
  }, [contentType, selectedEvent, selectedVenue, distanceOrigin])

  const handleUseMyLocation = useCallback((): void => {
    clearLocationError()
    requestLocation()
  }, [clearLocationError, requestLocation])

  const { flyToVenue } = map

  useEffect(() => {
    if (!userLocation) {
      return
    }
    flyToVenue(userLocation.latitude, userLocation.longitude, 14.2)
  }, [flyToVenue, userLocation])

  const handleSelectVenue = useCallback(
    (venueId: string): void => {
      setSelectedEventId(null)
      map.selectVenue(venueId)
      setDetailOpen(true)
      const venue = venues.find((v) => v.id === venueId)
      if (venue) {
        map.flyToVenue(venue.lat, venue.lng)
      }
    },
    [map, venues],
  )

  const handleSelectEvent = useCallback(
    (eventId: string, venueId: string): void => {
      setSelectedEventId(eventId)
      map.selectVenue(venueId)
      setDetailOpen(true)
      const venue = venues.find((v) => v.id === venueId)
      if (venue) {
        map.flyToVenue(venue.lat, venue.lng)
      }
    },
    [map, venues],
  )

  const handleMapPinSelect = useCallback(
    (venueId: string): void => {
      if (contentType === 'events') {
        const eventAtVenue =
          (selectedEventId
            ? eventTimeline.filteredEvents.find(
                (item) => item.id === selectedEventId && item.venue.id === venueId,
              )
            : null) ??
          eventTimeline.filteredEvents.find((item) => item.venue.id === venueId)

        if (eventAtVenue) {
          setSelectedEventId(eventAtVenue.id)
          map.selectVenue(venueId)
          setDetailOpen(true)
          map.flyToVenue(eventAtVenue.venue.lat, eventAtVenue.venue.lng)
        }
        return
      }
      handleSelectVenue(venueId)
    },
    [contentType, eventTimeline.filteredEvents, handleSelectVenue, map, selectedEventId],
  )

  const handleCloseDetail = useCallback((): void => {
    setDetailOpen(false)
  }, [])

  const handleRefresh = useCallback(async (): Promise<void> => {
    setRefreshing(true)
    await Promise.all([refetchVenues(), refetchEvents()])
    setRefreshing(false)
  }, [refetchVenues, refetchEvents])

  const handleRetry = useCallback((): void => {
    void handleRefresh()
  }, [handleRefresh])

  const { clearSelection } = map

  useEffect(() => {
    setSelectedEventId(null)
    setDetailOpen(false)
    clearSelection()
  }, [contentType, clearSelection])

  const timelineProps = {
    contentType,
    venueSections: venueTimeline.sections,
    eventSections: eventTimeline.sections,
    isLiveDay,
    loading,
    error,
    selectedVenueId: map.selectedVenueId,
    selectedEventId,
    filters: discoveryFilters,
    onSelectVenue: handleSelectVenue,
    onSelectEvent: handleSelectEvent,
    nowLabel: contentType === 'events' ? eventTimeline.nowLabel : venueTimeline.nowLabel,
    onRefresh: () => void handleRefresh(),
    refreshing,
    onRetry: handleRetry,
    citySlug: 'bend-or',
    onSuggestVenue: () => setSuggestVenueOpen(true),
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <DiscoveryHeader
        cityName={cityName}
        filters={discoveryFilters}
        resultCount={resultCount}
        isLiveDay={isLiveDay}
        categoryCounts={categoryCounts}
        showMapToggle
        isMapMode={viewMode === 'map'}
        onToggleMap={() => {
          setViewMode((mode) => {
            const nextMode = mode === 'timeline' ? 'map' : 'timeline'
            if (nextMode === 'map' && map.selectedVenueId) {
              const venue = venues.find((item) => item.id === map.selectedVenueId)
              if (venue) {
                map.flyToVenue(venue.lat, venue.lng)
              }
            }
            return nextMode
          })
          setDrawerOpen(false)
        }}
        onToggleDrawer={() => setDrawerOpen((open) => !open)}
        onUseMyLocation={handleUseMyLocation}
        useMyLocationLoading={locatingUser}
        useMyLocationActive={userLocation != null}
        locationError={locationError}
        onSuggestVenue={() => setSuggestVenueOpen(true)}
      />

      {viewMode === 'timeline' ? (
        <TimelinePanel {...timelineProps} />
      ) : (
        <View style={styles.mapContainer}>
          <VenueMap
            venues={mapVenues}
            map={map}
            viewDay={discoveryFilters.applied.viewDay}
            loading={loading}
            selectedVenueId={map.selectedVenueId}
            onVenueSelect={handleMapPinSelect}
          />
          <LeftTimelineDrawer
            open={drawerOpen}
            onOpenChange={setDrawerOpen}
            enabled={viewMode === 'map'}
          >
            <TimelinePanel {...timelineProps} variant="drawer" />
          </LeftTimelineDrawer>
        </View>
      )}

      {detailOpen && contentType === 'events' && selectedEvent ? (
        <VenueDetailBottomSheet onClose={handleCloseDetail}>
          <EventDetailContent
            event={selectedEvent}
            viewDay={discoveryFilters.applied.viewDay}
            distanceLabel={selectedDistanceLabel}
          />
        </VenueDetailBottomSheet>
      ) : null}

      {detailOpen && contentType === 'happy_hours' && selectedVenue ? (
        <VenueDetailBottomSheet onClose={handleCloseDetail}>
          <VenueDetailContent
            venue={selectedVenue}
            viewDay={discoveryFilters.applied.viewDay}
            distanceLabel={selectedDistanceLabel}
          />
        </VenueDetailBottomSheet>
      ) : null}

      <SuggestVenueSheet
        citySlug="bend-or"
        visible={suggestVenueOpen}
        onClose={() => setSuggestVenueOpen(false)}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
})
