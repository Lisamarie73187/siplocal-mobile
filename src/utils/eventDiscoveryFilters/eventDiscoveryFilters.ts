import type { DiscoveryFiltersState } from '@/hooks/useDiscoveryFilters'
import type { EventDetail } from '@/types/event'
import {
  eventMatchesTimeAt,
  getEventTimelinePlacement,
  isEventOnViewDay,
} from '@/utils/eventTime'
import { venueMatchesVenueType } from '@/utils/venueType'
function eventMatchesSearch(event: EventDetail, query: string): boolean {
  const haystack = [
    event.title,
    event.description,
    event.venue.name,
    event.venue.address_line1,
    event.venue.address_line2,
    event.venue.postal_code,
    event.city.name,
    event.event_type.replace(/_/g, ' '),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(query)
}

function eventMatchesPriceLevels(
  event: EventDetail,
  priceLevels: DiscoveryFiltersState['priceLevels'],
): boolean {
  if (priceLevels.length === 0) {
    return true
  }
  return priceLevels.includes(event.venue.price_level)
}

function eventMatchesEventTypes(
  event: EventDetail,
  eventTypes: DiscoveryFiltersState['eventTypes'],
): boolean {
  if (eventTypes.length === 0) {
    return true
  }
  return eventTypes.includes(event.event_type)
}

function eventVenueMatchesType(
  event: EventDetail,
  venueTypes: DiscoveryFiltersState['venueTypes'],
): boolean {
  if (venueTypes.length === 0) {
    return true
  }
  return venueMatchesVenueType(
    { name: event.venue.name, description: null, venue_types: event.venue.venue_types },
    venueTypes,
  )
}

export function eventMatchesDiscoveryFilters(
  event: EventDetail,
  filters: DiscoveryFiltersState,
  now: Date,
): boolean {
  const search = filters.search.trim().toLowerCase()
  if (search && !eventMatchesSearch(event, search)) {
    return false
  }

  if (!eventVenueMatchesType(event, filters.venueTypes)) {
    return false
  }

  if (!eventMatchesEventTypes(event, filters.eventTypes)) {
    return false
  }

  if (!eventMatchesPriceLevels(event, filters.priceLevels)) {
    return false
  }

  const timeZone = event.city.timezone

  if (filters.timeAtMinutes !== null) {
    return eventMatchesTimeAt(
      event,
      filters.viewDay,
      filters.timeAtMinutes,
      now,
      timeZone,
    )
  }

  const viewDay = filters.viewDay

  if (search) {
    // For search results, show any day but still exclude past one-time events
    const placement = getEventTimelinePlacement(event, 'any', now, timeZone)
    return placement !== null
  }

  if (!isEventOnViewDay(event, viewDay, now, timeZone)) {
    return false
  }

  const placement = getEventTimelinePlacement(event, viewDay, now, timeZone)
  return placement !== null
}
