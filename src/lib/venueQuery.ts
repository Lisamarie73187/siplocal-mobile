import type { VenueDetail } from '@/types/venue'

export { DEFAULT_CITY_META } from '@/lib/cityConfig'

export const VENUE_SELECT = `
  *,
  happy_hour_slots (
    *,
    happy_hour_deals ( * )
  )
`

interface VenueQueryRow {
  happy_hour_slots?: Array<
    VenueDetail['happy_hour_slots'][number] & {
      happy_hour_deals?: VenueDetail['happy_hour_slots'][number]['deals']
    }
  >
}

export type VenueRow = VenueQueryRow & Omit<VenueDetail, 'city' | 'happy_hour_slots'>

/**
 * Normalize raw venue rows into VenueDetail: keep only live/active slots, flatten
 * happy_hour_deals -> deals (sorted by sort_order), and order slots by day then start time.
 */
export function normalizeVenues(rows: VenueRow[], city: VenueDetail['city']): VenueDetail[] {
  return rows.map((venue) => ({
    ...venue,
    city,
    happy_hour_slots: (venue.happy_hour_slots ?? [])
      .filter((slot) => slot.is_active && slot.data_status === 'live')
      .map((slot) => {
        const { happy_hour_deals, ...rest } = slot
        return {
          ...rest,
          deals: [...(happy_hour_deals ?? [])].sort((a, b) => a.sort_order - b.sort_order),
        }
      })
      .sort((a, b) => a.day_of_week - b.day_of_week || a.start_time.localeCompare(b.start_time)),
  }))
}
