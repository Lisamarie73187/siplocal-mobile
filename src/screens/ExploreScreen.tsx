import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { List } from 'lucide-react-native'

import { DiscoveryHeader } from '@/components/DiscoveryHeader/DiscoveryHeader'
import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { MapFilterDrawer } from '@/components/MapOverlay/MapFilterDrawer'
import { MapFiltersPill } from '@/components/MapOverlay/MapFiltersPill'
import { MapSearchBar } from '@/components/MapOverlay/MapSearchBar'
import { MapEmptyState } from '@/components/MapOverlay/MapEmptyState'
import { MapLegend } from '@/components/MapOverlay/MapLegend'
import { MapEventPeekCard } from '@/components/MapOverlay/MapEventPeekCard'
import { MapVenuePeekCard } from '@/components/MapOverlay/MapVenuePeekCard'
import { TimelinePanel } from '@/components/TimelinePanel/TimelinePanel'
import { EventDetailContent } from '@/components/EventDetailSheet/EventDetailContent'
import { VenueDetailContent } from '@/components/VenueDetailSheet/VenueDetailContent'
import { VenueDetailBottomSheet } from '@/components/VenueDetailSheet/VenueDetailBottomSheet'
import { VenueMap } from '@/components/VenueMap/VenueMap'
import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { useAppReady } from '@/hooks/useAppReady'
import { useDiscoveryFilters } from '@/hooks/useDiscoveryFilters'
import { useEventTimeline } from '@/hooks/useEventTimeline'
import { useEvents } from '@/hooks/useEvents'
import { useHappyHourTimeline } from '@/hooks/useHappyHourTimeline'
import { useMap, type MapViewport } from '@/hooks/useMap'
import { useUserLocation } from '@/hooks/useUserLocation'
import { useVenues } from '@/hooks/useVenues'
import type { VenueDetail } from '@/types/venue'
import { colors, radius, spacing } from '@/theme/tokens'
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
    useVenues({ citySlug: DEFAULT_CITY_SLUG })
  const { events, loading: eventsLoading, error: eventsError, refetch: refetchEvents } =
    useEvents({ citySlug: DEFAULT_CITY_SLUG })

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
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [suggestVenueOpen, setSuggestVenueOpen] = useState(false)
  const [peekCardHeight, setPeekCardHeight] = useState(0)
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

  const carouselVenueEntries = useMemo(
    () => venueTimeline.sections.flatMap((section) => section.entries),
    [venueTimeline.sections],
  )

  const resultCount =
    contentType === 'events'
      ? eventTimeline.filteredEvents.length
      : venueTimeline.filteredVenues.length

  const isLiveDay = contentType === 'events' ? eventTimeline.isLiveDay : venueTimeline.isLiveDay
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

  const selectedVenueEntry = useMemo(() => {
    if (!map.selectedVenueId) {
      return null
    }
    return (
      carouselVenueEntries.find((entry) => entry.venue.id === map.selectedVenueId) ?? null
    )
  }, [carouselVenueEntries, map.selectedVenueId])

  const searchPlaceholder =
    contentType === 'events'
      ? 'Search events, venues, or trivia…'
      : 'Search venues, vibes, or deals…'

  const floatingControlsBottom =
    !detailOpen &&
    ((contentType === 'happy_hours' && map.selectedVenueId) ||
      (contentType === 'events' && selectedEvent))
      ? peekCardHeight + spacing.md
      : spacing.md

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
          setDetailOpen(false)
          map.flyToVenue(eventAtVenue.venue.lat, eventAtVenue.venue.lng)
        }
        return
      }

      setSelectedEventId(null)
      map.selectVenue(venueId)
      setDetailOpen(false)
      const venue = venues.find((v) => v.id === venueId)
      if (venue) {
        map.flyToVenue(venue.lat, venue.lng)
      }
    },
    [contentType, eventTimeline.filteredEvents, map, selectedEventId, venues],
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
    hasUserLocation: userLocation != null,
    filters: discoveryFilters,
    onSelectVenue: handleSelectVenue,
    onSelectEvent: handleSelectEvent,
    nowLabel: contentType === 'events' ? eventTimeline.nowLabel : venueTimeline.nowLabel,
    onRefresh: () => void handleRefresh(),
    refreshing,
    onRetry: handleRetry,
    citySlug: DEFAULT_CITY_SLUG,
    onSuggestVenue: () => setSuggestVenueOpen(true),
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {viewMode === 'timeline' ? (
        <DiscoveryHeader
          cityName={cityName}
          filters={discoveryFilters}
          resultCount={resultCount}
          showMapToggle
          isMapMode={false}
          onToggleMap={() => {
            setViewMode('map')
            if (map.selectedVenueId) {
              const venue = venues.find((item) => item.id === map.selectedVenueId)
              if (venue) {
                map.flyToVenue(venue.lat, venue.lng)
              }
            }
          }}
          onUseMyLocation={handleUseMyLocation}
          useMyLocationLoading={locatingUser}
          useMyLocationActive={userLocation != null}
          locationError={locationError}
          onSuggestVenue={() => setSuggestVenueOpen(true)}
        />
      ) : null}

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
            zoomControlsBottom={floatingControlsBottom}
          />

          {!loading && contentType === 'happy_hours' && mapVenues.length === 0 ? (
            <View style={styles.emptyStateOverlay} pointerEvents="box-none">
              <MapEmptyState hasActiveFilters={discoveryFilters.hasActiveFilters} />
            </View>
          ) : null}

          {!loading ? (
            <>
              <View style={styles.topOverlay}>
                <MapSearchBar
                  search={discoveryFilters.applied.search}
                  onChangeSearch={discoveryFilters.setSearch}
                  placeholder={searchPlaceholder}
                  onUseMyLocation={handleUseMyLocation}
                  useMyLocationLoading={locatingUser}
                  useMyLocationActive={userLocation != null}
                  locationError={locationError}
                />
                <View style={styles.filtersRow}>
                  <Pressable
                    onPress={() => setViewMode('timeline')}
                    style={styles.listViewButton}
                    accessibilityRole="button"
                    accessibilityLabel="Show list"
                  >
                    <List size={18} color={colors.dark} strokeWidth={2} />
                  </Pressable>
                  <MapFiltersPill
                    active={filterDrawerOpen}
                    badgeCount={discoveryFilters.chipFilterCount}
                    onPress={() => setFilterDrawerOpen((open) => !open)}
                  />
                </View>
              </View>

              <View style={styles.legendOverlay}>
                <MapLegend vertical />
              </View>

            </>
          ) : null}

          <MapFilterDrawer
            open={filterDrawerOpen}
            onOpenChange={setFilterDrawerOpen}
            filters={discoveryFilters}
          />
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
        <VenueDetailBottomSheet key={selectedVenue.id} onClose={handleCloseDetail}>
          <VenueDetailContent
            venue={selectedVenue}
            viewDay={discoveryFilters.applied.viewDay}
            distanceLabel={selectedDistanceLabel}
          />
        </VenueDetailBottomSheet>
      ) : null}

      {!detailOpen &&
      viewMode === 'map' &&
      contentType === 'happy_hours' &&
      selectedVenue ? (
        <View
          style={styles.peekCardOverlay}
          onLayout={(event) => setPeekCardHeight(event.nativeEvent.layout.height)}
        >
          <MapVenuePeekCard
            venue={selectedVenue}
            distanceLabel={userLocation ? selectedDistanceLabel : undefined}
            hhWindow={selectedVenueEntry?.hhWindow}
            dealChips={selectedVenueEntry?.dealChips}
            badgeTone={selectedVenueEntry?.badgeTone ?? 'scheduled'}
            badgeLabel={selectedVenueEntry?.badgeLabel ?? ''}
            isLiveDay={isLiveDay}
            onDetails={() => setDetailOpen(true)}
            onDismiss={() => map.clearSelection()}
          />
        </View>
      ) : null}

      {!detailOpen && viewMode === 'map' && contentType === 'events' && selectedEvent ? (
        <View
          style={styles.peekCardOverlay}
          onLayout={(event) => setPeekCardHeight(event.nativeEvent.layout.height)}
        >
          <MapEventPeekCard
            event={selectedEvent}
            distanceLabel={userLocation ? selectedDistanceLabel : undefined}
            onDetails={() => setDetailOpen(true)}
            onDismiss={() => {
              setSelectedEventId(null)
              map.clearSelection()
            }}
          />
        </View>
      ) : null}

      <SuggestVenueSheet
        citySlug={DEFAULT_CITY_SLUG}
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
  topOverlay: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.lg,
    right: spacing.lg,
    gap: spacing.sm,
    zIndex: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listViewButton: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
  legendOverlay: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.lg,
    zIndex: 10,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  peekCardOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
  emptyStateOverlay: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    top: '40%',
    zIndex: 8,
  },
})
