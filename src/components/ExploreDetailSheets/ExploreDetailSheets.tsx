import { EventDetailContent } from '@/components/EventDetailSheet/EventDetailContent'
import { VenueDetailContent } from '@/components/VenueDetailSheet/VenueDetailContent'
import { VenueDetailBottomSheet } from '@/components/VenueDetailSheet/VenueDetailBottomSheet'
import type { UseExploreSelectionResult } from '@/hooks/useExploreSelection'
import type { DiscoveryContentType, ViewDayFilter } from '@/hooks/useDiscoveryFilters'

export interface ExploreDetailSheetsProps {
  selection: UseExploreSelectionResult
  contentType: DiscoveryContentType
  viewDay: ViewDayFilter
  viewMode: 'timeline' | 'map'
}

export function ExploreDetailSheets({ selection, contentType, viewDay, viewMode }: ExploreDetailSheetsProps) {
  const { detailOpen, selectedEvent, selectedVenue, selectedDistanceLabel, handleCloseDetail } = selection

  if (viewMode !== 'timeline') return null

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
    </>
  )
}
