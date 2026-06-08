import { View, StyleSheet } from 'react-native'

import { EventDetailContent } from '@/components/EventDetailSheet/EventDetailContent'
import { VenueDetailContent } from '@/components/VenueDetailSheet/VenueDetailContent'
import { VenueDetailBottomSheet } from '@/components/VenueDetailSheet/VenueDetailBottomSheet'
import { MapEventPeekCard } from '@/components/MapOverlay/MapEventPeekCard'
import { MapVenuePeekCard } from '@/components/MapOverlay/MapVenuePeekCard'
import type { UseMapResult } from '@/hooks/useMap'
import type { UseExploreSelectionResult } from '@/hooks/useExploreSelection'
import type { DiscoveryContentType, ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'

export interface ExploreDetailSheetsProps {
  selection: UseExploreSelectionResult
  map: UseMapResult
  contentType: DiscoveryContentType
  viewDay: ViewDayFilter
  isLiveDay: boolean
  viewMode: 'timeline' | 'map'
  filterDrawerOpen: boolean
  hasUserLocation: boolean
  onPeekCardLayout: (height: number) => void
}

export function ExploreDetailSheets({
  selection,
  map,
  contentType,
  viewDay,
  isLiveDay,
  viewMode,
  filterDrawerOpen,
  hasUserLocation,
  onPeekCardLayout,
}: ExploreDetailSheetsProps) {
  const {
    detailOpen,
    selectedEvent,
    selectedVenue,
    selectedVenueEntry,
    selectedDistanceLabel,
    handleCloseDetail,
    setDetailOpen,
  } = selection

  const showPeek = !detailOpen && !filterDrawerOpen && viewMode === 'map'

  return (
    <>
      {detailOpen && contentType === 'events' && selectedEvent && (
        <VenueDetailBottomSheet onClose={handleCloseDetail}>
          <EventDetailContent
            event={selectedEvent}
            viewDay={viewDay}
            distanceLabel={selectedDistanceLabel}
          />
        </VenueDetailBottomSheet>
      )}

      {detailOpen && contentType === 'happy_hours' && selectedVenue && (
        <VenueDetailBottomSheet key={selectedVenue.id} onClose={handleCloseDetail}>
          <VenueDetailContent
            venue={selectedVenue}
            viewDay={viewDay}
            distanceLabel={selectedDistanceLabel}
          />
        </VenueDetailBottomSheet>
      )}

      {showPeek && contentType === 'happy_hours' && selectedVenue && (
        <View
          style={styles.peekCardOverlay}
          onLayout={(e) => onPeekCardLayout(e.nativeEvent.layout.height)}
        >
          <MapVenuePeekCard
            venue={selectedVenue}
            distanceLabel={hasUserLocation ? selectedDistanceLabel : undefined}
            hhWindow={(selectedVenueEntry as TimelineVenueEntry | null)?.hhWindow}
            dealChips={(selectedVenueEntry as TimelineVenueEntry | null)?.dealChips}
            badgeTone={(selectedVenueEntry as TimelineVenueEntry | null)?.badgeTone ?? 'scheduled'}
            badgeLabel={(selectedVenueEntry as TimelineVenueEntry | null)?.badgeLabel ?? ''}
            isLiveDay={isLiveDay}
            onDetails={() => setDetailOpen(true)}
            onDismiss={() => map.clearSelection()}
          />
        </View>
      )}

      {showPeek && contentType === 'events' && selectedEvent && (
        <View
          style={styles.peekCardOverlay}
          onLayout={(e) => onPeekCardLayout(e.nativeEvent.layout.height)}
        >
          <MapEventPeekCard
            event={selectedEvent}
            distanceLabel={hasUserLocation ? selectedDistanceLabel : undefined}
            onDetails={() => setDetailOpen(true)}
            onDismiss={() => {
              selection.handleCloseDetail()
              map.clearSelection()
            }}
          />
        </View>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  peekCardOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
})
