import type { VenueDetail } from '@/types/venue'

/**
 * Single-city launch config. Centralizes the Bend, OR slug/timezone that would
 * otherwise be hardcoded across hooks and screens. Expanding to more cities
 * becomes a config change here rather than a find-and-replace.
 */
export const DEFAULT_CITY_SLUG = 'bend-or'
export const DEFAULT_TIMEZONE = 'America/Los_Angeles'

export const DEFAULT_CITY_META: VenueDetail['city'] = {
  slug: DEFAULT_CITY_SLUG,
  name: 'Bend, OR',
  timezone: DEFAULT_TIMEZONE,
}
