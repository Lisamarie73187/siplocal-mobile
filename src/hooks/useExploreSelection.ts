import { useCallback, useEffect, useMemo, useState } from 'react'

import type { UseMapResult } from '@/hooks/useMap'
import type { EventDetail } from '@/types/event'
import type { VenueDetail } from '@/types/venue'
import type { TimelineEventEntry, UseEventTimelineResult } from '@/hooks/useEventTimeline'
import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'
import { distanceMiles, formatDistanceMiles } from '@/utils/geo'
import type { MapViewport } from '@/hooks/useMap'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'

export interface UseExploreSelectionResult {
  selectedEventId: string | null
  selectedEvent: EventDetail | null
  selectedVenue: VenueDetail | null
  selectedVenueEntry: TimelineVenueEntry | null
  selectedEventEntry: TimelineEventEntry | null
  selectedDistanceLabel: string | undefined
  detailOpen: boolean
  handleSelectVenue: (venueId: string) => void
  handleSelectEvent: (eventId: string, venueId: string) => void
  handleMapPinSelect: (venueId: string) => void
  handleCloseDetail: () => void
  handleDismissPeek: () => void
  setDetailOpen: (open: boolean) => void
}

interface UseExploreSelectionOptions {
  map: UseMapResult
  venues: VenueDetail[]
  events: EventDetail[]
  contentType: DiscoveryContentType
  filteredEvents: UseEventTimelineResult['filteredEvents']
  carouselVenueEntries: TimelineVenueEntry[]
  carouselEventEntries: TimelineEventEntry[]
  distanceOrigin: MapViewport
}

export function useExploreSelection({
  map,
  venues,
  events,
  contentType,
  filteredEvents,
  carouselVenueEntries,
  carouselEventEntries,
  distanceOrigin,
}: UseExploreSelectionOptions): UseExploreSelectionResult {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const { clearSelection } = map

  useEffect(() => {
    setSelectedEventId(null)
    setDetailOpen(false)
    clearSelection()
  }, [contentType, clearSelection])

  const selectedEvent = useMemo(() => {
    if (!selectedEventId) return null
    return events.find((e) => e.id === selectedEventId) ?? null
  }, [events, selectedEventId])

  const selectedVenue = useMemo(() => {
    if (!map.selectedVenueId) return null
    return venues.find((v) => v.id === map.selectedVenueId) ?? null
  }, [map.selectedVenueId, venues])

  const selectedVenueEntry = useMemo(() => {
    if (!map.selectedVenueId) return null
    return carouselVenueEntries.find((e) => e.venue.id === map.selectedVenueId) ?? null
  }, [carouselVenueEntries, map.selectedVenueId])

  const selectedEventEntry = useMemo(() => {
    if (!selectedEventId) return null
    return carouselEventEntries.find((e) => e.event.id === selectedEventId) ?? null
  }, [carouselEventEntries, selectedEventId])

  const selectedDistanceLabel = useMemo(() => {
    const target =
      contentType === 'events' && selectedEvent
        ? { lat: selectedEvent.venue.lat, lng: selectedEvent.venue.lng }
        : selectedVenue
          ? { lat: selectedVenue.lat, lng: selectedVenue.lng }
          : null
    if (!target) return undefined
    return formatDistanceMiles(
      distanceMiles(distanceOrigin.latitude, distanceOrigin.longitude, target.lat, target.lng),
    )
  }, [contentType, selectedEvent, selectedVenue, distanceOrigin])

  const handleSelectVenue = useCallback(
    (venueId: string): void => {
      setSelectedEventId(null)
      map.selectVenue(venueId)
      setDetailOpen(true)
      const venue = venues.find((v) => v.id === venueId)
      if (venue) map.flyToVenue(venue.lat, venue.lng)
    },
    [map, venues],
  )

  const handleSelectEvent = useCallback(
    (eventId: string, venueId: string): void => {
      setSelectedEventId(eventId)
      map.selectVenue(venueId)
      setDetailOpen(true)
      const venue = venues.find((v) => v.id === venueId)
      if (venue) map.flyToVenue(venue.lat, venue.lng)
    },
    [map, venues],
  )

  const handleMapPinSelect = useCallback(
    (venueId: string): void => {
      if (contentType === 'events') {
        const eventAtVenue =
          (selectedEventId
            ? filteredEvents.find((e) => e.id === selectedEventId && e.venue.id === venueId)
            : null) ?? filteredEvents.find((e) => e.venue.id === venueId)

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
      if (venue) map.flyToVenue(venue.lat, venue.lng)
    },
    [contentType, filteredEvents, map, selectedEventId, venues],
  )

  const handleCloseDetail = useCallback((): void => {
    setDetailOpen(false)
  }, [])

  const handleDismissPeek = useCallback((): void => {
    setDetailOpen(false)
    setSelectedEventId(null)
    clearSelection()
  }, [clearSelection])

  return {
    selectedEventId,
    selectedEvent,
    selectedVenue,
    selectedVenueEntry,
    selectedEventEntry,
    selectedDistanceLabel,
    detailOpen,
    handleSelectVenue,
    handleSelectEvent,
    handleMapPinSelect,
    handleCloseDetail,
    handleDismissPeek,
    setDetailOpen,
  }
}
