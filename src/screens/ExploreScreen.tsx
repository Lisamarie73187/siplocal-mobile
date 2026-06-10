import { useCallback, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { DiscoveryHeader } from '@/components/DiscoveryHeader/DiscoveryHeader'
import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { TimelinePanel } from '@/components/TimelinePanel/TimelinePanel'
import { ExploreMapView } from '@/components/ExploreMapView/ExploreMapView'
import { ExploreDetailSheets } from '@/components/ExploreDetailSheets/ExploreDetailSheets'
import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { useDiscoveryFilters } from '@/hooks/useDiscoveryFilters'
import { useEventTimeline } from '@/hooks/useEventTimeline'
import { useExploreData } from '@/hooks/useExploreData'
import { useExploreSelection } from '@/hooks/useExploreSelection'
import { useHappyHourTimeline } from '@/hooks/useHappyHourTimeline'
import { useMap, type MapViewport } from '@/hooks/useMap'
import { usePeekCard } from '@/hooks/usePeekCard'
import { useTheme } from '@/hooks/useTheme'
import { useUserLocation } from '@/hooks/useUserLocation'
import type { MapPinVenue } from '@/components/VenueMap/VenueMap'
import type { VenueDetail } from '@/types/venue'
import {
  eventBadgeToneToPinStatus,
  MAP_PIN_STATUS_PRIORITY,
  type MapPinStatus,
} from '@/utils/happyHour'

type ViewMode = 'timeline' | 'map'

function venuesForMap(
  contentType: 'happy_hours' | 'events',
  venueTimelineVenues: VenueDetail[],
  eventMapVenues: MapPinVenue[],
): MapPinVenue[] {
  return contentType === 'events' ? eventMapVenues : venueTimelineVenues
}

export function ExploreScreen() {
  const insets = useSafeAreaInsets()
  const { colors } = useTheme()
  const map = useMap()
  const discoveryFilters = useDiscoveryFilters()
  const { contentType } = discoveryFilters.applied

  const { venues, events, loading, error, cityName, refreshing, handleRefresh, handleRetry } =
    useExploreData()

  const {
    userLocation,
    loading: locatingUser,
    error: locationError,
    requestLocation,
    clearError: clearLocationError,
  } = useUserLocation()

  const distanceOrigin = useMemo((): MapViewport => {
    if (userLocation) {
      return { latitude: userLocation.latitude, longitude: userLocation.longitude, zoom: map.viewport.zoom }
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

  const carouselVenueEntries = useMemo(
    () => venueTimeline.sections.flatMap((section) => section.entries),
    [venueTimeline.sections],
  )

  const carouselEventEntries = useMemo(
    () => eventTimeline.sections.flatMap((section) => section.entries),
    [eventTimeline.sections],
  )

  const eventPinStatusByVenueId = useMemo(() => {
    const statusMap = new Map<string, MapPinStatus>()
    for (const entry of carouselEventEntries) {
      const status = eventBadgeToneToPinStatus(entry.badgeTone)
      const existing = statusMap.get(entry.event.venue.id)
      if (!existing || MAP_PIN_STATUS_PRIORITY[status] > MAP_PIN_STATUS_PRIORITY[existing]) {
        statusMap.set(entry.event.venue.id, status)
      }
    }
    return statusMap
  }, [carouselEventEntries])

  const eventMapVenues = useMemo(() => {
    const venuesById = new Map<string, MapPinVenue>()
    for (const event of eventTimeline.filteredEvents) {
      if (venuesById.has(event.venue.id)) continue
      const fullVenue = venues.find((v) => v.id === event.venue.id)
      venuesById.set(event.venue.id, {
        id: event.venue.id,
        lat: event.venue.lat,
        lng: event.venue.lng,
        happy_hour_slots: fullVenue?.happy_hour_slots ?? [],
        city: fullVenue?.city ?? event.city,
      })
    }
    return Array.from(venuesById.values())
  }, [eventTimeline.filteredEvents, venues])

  const mapVenues = useMemo(
    () => venuesForMap(contentType, venueTimeline.filteredVenues, eventMapVenues),
    [contentType, venueTimeline.filteredVenues, eventMapVenues],
  )

  const selection = useExploreSelection({
    map,
    venues,
    events,
    contentType,
    filteredEvents: eventTimeline.filteredEvents,
    carouselVenueEntries,
    distanceOrigin,
  })

  const isLiveDay = contentType === 'events' ? eventTimeline.isLiveDay : venueTimeline.isLiveDay
  const resultCount =
    contentType === 'events'
      ? eventTimeline.filteredEvents.length
      : venueTimeline.filteredVenues.length

  const [viewMode, setViewMode] = useState<ViewMode>('timeline')
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const [suggestVenueOpen, setSuggestVenueOpen] = useState(false)

  const { setPeekCardHeight, floatingControlsBottom } = usePeekCard({
    detailOpen: selection.detailOpen,
    filterDrawerOpen,
    contentType,
    selectedVenueId: map.selectedVenueId,
    selectedEventId: selection.selectedEventId,
  })

  const handleUseMyLocation = useCallback((): void => {
    clearLocationError()
    requestLocation()
  }, [clearLocationError, requestLocation])

  const { flyToVenue } = map
  useEffect(() => {
    if (!userLocation) return
    flyToVenue(userLocation.latitude, userLocation.longitude, 14.2)
  }, [flyToVenue, userLocation])

  const handleSwitchToMap = useCallback((): void => {
    setViewMode('map')
    if (map.selectedVenueId) {
      const venue = venues.find((v) => v.id === map.selectedVenueId)
      if (venue) map.flyToVenue(venue.lat, venue.lng)
    }
  }, [map, venues])

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {viewMode === 'timeline' && (
        <DiscoveryHeader
          cityName={cityName}
          filters={discoveryFilters}
          resultCount={resultCount}
          showMapToggle
          isMapMode={false}
          onToggleMap={handleSwitchToMap}
          onUseMyLocation={handleUseMyLocation}
          useMyLocationLoading={locatingUser}
          useMyLocationActive={userLocation != null}
          locationError={locationError}
          onSuggestVenue={() => setSuggestVenueOpen(true)}
        />
      )}

      {viewMode === 'timeline' ? (
        <TimelinePanel
          contentType={contentType}
          venueSections={venueTimeline.sections}
          eventSections={eventTimeline.sections}
          isLiveDay={isLiveDay}
          loading={loading}
          error={error}
          selectedVenueId={map.selectedVenueId}
          selectedEventId={selection.selectedEventId}
          hasUserLocation={userLocation != null}
          filters={discoveryFilters}
          onSelectVenue={selection.handleSelectVenue}
          onSelectEvent={selection.handleSelectEvent}
          nowLabel={contentType === 'events' ? eventTimeline.nowLabel : venueTimeline.nowLabel}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          onRetry={handleRetry}
          citySlug={DEFAULT_CITY_SLUG}
          onSuggestVenue={() => setSuggestVenueOpen(true)}
        />
      ) : (
        <ExploreMapView
          map={map}
          mapVenues={mapVenues}
          discoveryFilters={discoveryFilters}
          loading={loading}
          filterDrawerOpen={filterDrawerOpen}
          floatingControlsBottom={floatingControlsBottom}
          locatingUser={locatingUser}
          userLocationActive={userLocation != null}
          locationError={locationError}
          resultCount={resultCount}
          carouselVenueEntries={carouselVenueEntries}
          carouselEventEntries={carouselEventEntries}
          isLiveDay={isLiveDay}
          eventPinStatusByVenueId={eventPinStatusByVenueId}
          onVenueSelect={selection.handleMapPinSelect}
          onFilterDrawerChange={setFilterDrawerOpen}
          onSwitchToList={() => setViewMode('timeline')}
          onUseMyLocation={handleUseMyLocation}
          onSelectEvent={selection.handleSelectEvent}
          userLocation={userLocation}
        />
      )}

      <ExploreDetailSheets
        selection={selection}
        contentType={contentType}
        viewDay={discoveryFilters.applied.viewDay}
        isLiveDay={isLiveDay}
        viewMode={viewMode}
        filterDrawerOpen={filterDrawerOpen}
        hasUserLocation={userLocation != null}
        onPeekCardLayout={setPeekCardHeight}
      />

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
  },
})
