import { Linking, Platform } from 'react-native'

import type { VenueDetail } from '@/types/venue'

export function getVenueDirectionsUrl(
  venue: Pick<VenueDetail, 'lat' | 'lng' | 'name' | 'address_line1'>,
): string {
  const label = encodeURIComponent(`${venue.name}, ${venue.address_line1}`)
  const coords = `${venue.lat},${venue.lng}`

  if (Platform.OS === 'ios') {
    return `http://maps.apple.com/?daddr=${coords}&q=${label}`
  }

  return `https://www.google.com/maps/dir/?api=1&destination=${coords}&destination_place_id=&travelmode=walking`
}

export async function openVenueDirections(
  venue: Pick<VenueDetail, 'lat' | 'lng' | 'name' | 'address_line1'>,
): Promise<void> {
  const url = getVenueDirectionsUrl(venue)
  const canOpen = await Linking.canOpenURL(url)
  if (canOpen) {
    await Linking.openURL(url)
  }
}

export function formatVenueWebsiteUrl(url: string): string {
  const trimmed = url.trim()
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed
  }
  return `https://${trimmed}`
}
