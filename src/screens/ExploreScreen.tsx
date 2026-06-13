import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { CityPickerSheet } from '@/components/CityPickerSheet'
import { DiscoveryHeader } from '@/components/DiscoveryHeader/DiscoveryHeader'
import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { TimelinePanel } from '@/components/TimelinePanel/TimelinePanel'
import { ExploreMapView } from '@/components/ExploreMapView/ExploreMapView'
import { ExploreDetailSheets } from '@/components/ExploreDetailSheets/ExploreDetailSheets'
import { useActiveCity } from '@/hooks/useActiveCity'
import { useDiscoveryFilters } from '@/hooks/useDiscoveryFilters'
import { useEventTimeline } from '@/hooks/useEventTimeline'
import { useExploreData } from '@/hooks/useExploreData'
import { useExploreSelection } from '@/hooks/useExploreSelection'
import { useHappyHourTimeline } from '@/hooks/useHappyHourTimeline'
import { useMap, type MapViewport } from '@/hooks/useMap'
import { useTheme } from '@/hooks/useTheme'
import { useUserLocation } from '@/hooks/useUserLocation'
import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { geocodeLocation, reverseGeocodeLocation, type GeocodeResult } from '@/lib/mapboxGeocoding'
import type { MapPinVenue } from '@/components/VenueMap/VenueMap'
import type { VenueDetail } from '@/types/venue'
import { spacing } from '@/theme/tokens'
import { distanceMiles } from '@/utils/geo/geo'
import { logger } from '@/utils/logger'
import {
  eventBadgeToneToPinStatus,
  MAP_PIN_STATUS_PRIORITY,
  type MapPinStatus,
} from '@/utils/happyHour'

const NEARBY_CITY_RADIUS_MILES = 40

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
  const { activeCity, cities, loading: activeCityLoading, setActiveCity, setSearchedLocation } = useActiveCity()
  const discoveryFilters = useDiscoveryFilters()
  const { contentType } = discoveryFilters.applied

  const {
    userLocation,
    loading: locatingUser,
    error: locationError,
    requestLocation,
    clearError: clearLocationError,
  } = useUserLocation()

  const [searchedOrigin, setSearchedOrigin] = useState<{ latitude: number; longitude: number } | null>(null)

  const { venues, events, loading, error, cityName, refreshing, handleRefresh, handleRetry } =
    useExploreData({ userLocation: searchedOrigin ?? userLocation })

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
    carouselEventEntries,
    distanceOrigin,
  })

  const hasCity = (activeCity?.slug ?? '') !== ''

  const isLiveDay = contentType === 'events' ? eventTimeline.isLiveDay : venueTimeline.isLiveDay
  const resultCount =
    contentType === 'events'
      ? eventTimeline.filteredEvents.length
      : venueTimeline.filteredVenues.length

  const [viewMode, setViewMode] = useState<ViewMode>('timeline')
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)
  const [suggestVenueOpen, setSuggestVenueOpen] = useState(false)
  const [cityPickerOpen, setCityPickerOpen] = useState(false)
  const [searchedPlaceName, setSearchedPlaceName] = useState<string | null>(null)
  const pendingLocationLabel = useRef(false)

  const handleUseMyLocation = useCallback((): void => {
    clearLocationError()
    setSearchedPlaceName(null)
    setSearchedOrigin(null)
    pendingLocationLabel.current = true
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

  const { flyToVenue: flyToSearchResult, viewport } = map
  const handleSubmitSearch = useCallback((): void => {
    const query = discoveryFilters.applied.search.trim()
    if (!query) return

    const matchedVenue = venues.find((venue) => venue.name.toLowerCase().includes(query.toLowerCase()))
    if (matchedVenue) {
      setViewMode('map')
      flyToSearchResult(matchedVenue.lat, matchedVenue.lng)
      return
    }

    geocodeLocation(query, {
      proximity: { latitude: viewport.latitude, longitude: viewport.longitude },
    })
      .then((result) => {
        if (!result) {
          logger.warn('No location found for search query', { query })
          return
        }
        setViewMode('map')
        flyToSearchResult(result.latitude, result.longitude, 12.8)
      })
      .catch((searchError: unknown) => {
        logger.error('Location search failed', { query, error: searchError })
      })
  }, [discoveryFilters.applied.search, flyToSearchResult, venues, viewport])

  const { clearSelection, flyToVenue: flyToCityCenter } = map
  const { setSearch } = discoveryFilters
  const previousCitySlug = useRef<string | null>(null)
  useEffect(() => {
    if (!activeCity) return
    const identifier = activeCity.slug || `${activeCity.center_lat},${activeCity.center_lng}`
    if (previousCitySlug.current === identifier) return
    previousCitySlug.current = identifier

    clearSelection()
    setSearch('')
    if (activeCity.center_lat !== 0 || activeCity.center_lng !== 0) {
      flyToCityCenter(activeCity.center_lat, activeCity.center_lng, 12.8)
    }
  }, [activeCity, clearSelection, flyToCityCenter, setSearch])

  const findNearbyCitySlug = useCallback(
    (latitude: number, longitude: number): string | null => {
      const nearestCity = cities.reduce<{ slug: string; distance: number } | null>((closest, city) => {
        const distance = distanceMiles(latitude, longitude, city.center_lat, city.center_lng)
        if (distance > NEARBY_CITY_RADIUS_MILES) return closest
        if (!closest || distance < closest.distance) return { slug: city.slug, distance }
        return closest
      }, null)
      return nearestCity?.slug ?? null
    },
    [cities],
  )

  useEffect(() => {
    if (!pendingLocationLabel.current || !userLocation) return
    pendingLocationLabel.current = false

    const nearbySlug = findNearbyCitySlug(userLocation.latitude, userLocation.longitude)
    if (nearbySlug && nearbySlug !== activeCity?.slug) {
      setActiveCity(nearbySlug)
    } else if (!nearbySlug) {
      setSearchedLocation({ name: '', latitude: userLocation.latitude, longitude: userLocation.longitude })
    }

    reverseGeocodeLocation(userLocation.latitude, userLocation.longitude)
      .then((result) => {
        if (result) {
          setSearchedPlaceName(result.placeName)
        }
      })
      .catch((reverseGeocodeError: unknown) => {
        logger.error('Reverse geocode failed', { error: reverseGeocodeError })
      })
  }, [activeCity?.slug, findNearbyCitySlug, setActiveCity, setSearchedLocation, userLocation])

  const handleSearchLocation = useCallback(
    (result: GeocodeResult): void => {
      const nearbySlug = findNearbyCitySlug(result.latitude, result.longitude)

      if (nearbySlug) {
        if (nearbySlug !== activeCity?.slug) {
          setActiveCity(nearbySlug)
        }
        setSearchedPlaceName(result.placeName)
        setSearchedOrigin({ latitude: result.latitude, longitude: result.longitude })
        setViewMode('map')
        return
      }

      setSearchedLocation({ name: result.placeName, latitude: result.latitude, longitude: result.longitude })
      setSearchedPlaceName(result.placeName)
      setSearchedOrigin({ latitude: result.latitude, longitude: result.longitude })
      setViewMode('map')
    },
    [activeCity?.slug, findNearbyCitySlug, setActiveCity, setSearchedLocation],
  )

  const handleSearchThisLocation = useCallback((): void => {
    const { latitude, longitude } = map.viewport
    const nearbySlug = findNearbyCitySlug(latitude, longitude)

    if (nearbySlug && nearbySlug !== activeCity?.slug) {
      setActiveCity(nearbySlug)
    } else if (!nearbySlug) {
      setSearchedLocation({ name: '', latitude, longitude })
    }

    setSearchedOrigin({ latitude, longitude })

    reverseGeocodeLocation(latitude, longitude)
      .then((result) => {
        if (result) {
          setSearchedPlaceName(result.placeName)
        }
      })
      .catch((reverseGeocodeError: unknown) => {
        logger.error('Reverse geocode failed', { error: reverseGeocodeError })
      })
  }, [activeCity?.slug, findNearbyCitySlug, map.viewport, setActiveCity, setSearchedLocation])

  // Default to the user's current location on first launch when no city has been selected.
  const hasRequestedInitialLocation = useRef(false)
  useEffect(() => {
    if (activeCityLoading || activeCity || cities.length === 0) return
    if (hasRequestedInitialLocation.current) return
    hasRequestedInitialLocation.current = true
    requestLocation()
  }, [activeCity, activeCityLoading, cities, requestLocation])

  useEffect(() => {
    if (activeCity || !hasRequestedInitialLocation.current) return

    if (userLocation) {
      const nearbySlug = findNearbyCitySlug(userLocation.latitude, userLocation.longitude)
      if (nearbySlug) {
        setActiveCity(nearbySlug)
        return
      }

      reverseGeocodeLocation(userLocation.latitude, userLocation.longitude)
        .then((result) => {
          if (activeCity) return
          if (result) {
            setSearchedLocation({
              name: result.placeName,
              latitude: userLocation.latitude,
              longitude: userLocation.longitude,
            })
          } else {
            setActiveCity(DEFAULT_CITY_SLUG)
          }
        })
        .catch((reverseGeocodeError: unknown) => {
          logger.error('Reverse geocode failed', { error: reverseGeocodeError })
          if (!activeCity) {
            setActiveCity(DEFAULT_CITY_SLUG)
          }
        })
    } else if (locationError && !locatingUser) {
      setActiveCity(DEFAULT_CITY_SLUG)
    }
  }, [activeCity, findNearbyCitySlug, locationError, locatingUser, setActiveCity, setSearchedLocation, userLocation])

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.background }]}>
      {viewMode === 'timeline' && (
        <DiscoveryHeader
          cityName={searchedPlaceName ?? cityName}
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
          onSubmitSearch={handleSubmitSearch}
          onOpenCityPicker={() => setCityPickerOpen(true)}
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
          citySlug={activeCity?.slug ?? ''}
          hasCity={hasCity}
          onSuggestVenue={() => setSuggestVenueOpen(true)}
        />
      ) : (
        <ExploreMapView
          map={map}
          mapVenues={mapVenues}
          discoveryFilters={discoveryFilters}
          loading={loading}
          filterDrawerOpen={filterDrawerOpen}
          floatingControlsBottom={spacing.md}
          locatingUser={locatingUser}
          userLocationActive={userLocation != null}
          locationError={locationError}
          resultCount={resultCount}
          carouselVenueEntries={carouselVenueEntries}
          carouselEventEntries={carouselEventEntries}
          selectedVenueEntry={selection.selectedVenueEntry}
          selectedEventEntry={selection.selectedEventEntry}
          isLiveDay={isLiveDay}
          hasCity={hasCity}
          eventPinStatusByVenueId={eventPinStatusByVenueId}
          onVenueSelect={selection.handleMapPinSelect}
          onFilterDrawerChange={setFilterDrawerOpen}
          onSwitchToList={() => setViewMode('timeline')}
          onUseMyLocation={handleUseMyLocation}
          onSelectEvent={selection.handleSelectEvent}
          onDismissSelection={selection.handleDismissPeek}
          userLocation={userLocation}
          onSubmitSearch={handleSubmitSearch}
          onSearchThisLocation={handleSearchThisLocation}
        />
      )}

      <ExploreDetailSheets
        selection={selection}
        contentType={contentType}
        viewDay={discoveryFilters.applied.viewDay}
        viewMode={viewMode}
      />

      <SuggestVenueSheet
        citySlug={activeCity?.slug ?? ''}
        visible={suggestVenueOpen}
        onClose={() => setSuggestVenueOpen(false)}
      />

      <CityPickerSheet
        visible={cityPickerOpen}
        onClose={() => setCityPickerOpen(false)}
        onSearchLocation={handleSearchLocation}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
