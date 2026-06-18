import Config from 'react-native-config'

import { logger } from '@/utils/logger'

export interface GeocodeResult {
  latitude: number
  longitude: number
  placeName: string
}

interface MapboxGeocodeFeature {
  properties?: {
    name?: string
    full_address?: string
    context?: {
      place?: { name?: string }
      region?: { name?: string; region_code?: string }
    }
  }
  geometry?: {
    coordinates?: [number, number]
  }
}

interface MapboxGeocodeResponse {
  features?: MapboxGeocodeFeature[]
}

export interface GeocodeOptions {
  proximity?: { latitude: number; longitude: number }
}

/**
 * Forward-geocodes a free-text query using Mapbox's Geocoding v6 API.
 * Returns null if no match is found or the request fails.
 */
export async function geocodeLocation(
  query: string,
  options: GeocodeOptions = {},
): Promise<GeocodeResult | null> {
  const accessToken = Config.MAPBOX_TOKEN
  const trimmed = query.trim()
  if (!accessToken || !trimmed) {
    return null
  }

  const params = new URLSearchParams({
    q: trimmed,
    access_token: accessToken,
    limit: '1',
    country: 'US',
  })

  if (options.proximity) {
    params.set('proximity', `${options.proximity.longitude},${options.proximity.latitude}`)
  }

  const url = `https://api.mapbox.com/search/geocode/v6/forward?${params.toString()}`

  try {
    const response = await fetch(url)
    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as MapboxGeocodeResponse
    const feature = data.features?.[0]
    const coordinates = feature?.geometry?.coordinates
    if (!coordinates) {
      return null
    }

    const [longitude, latitude] = coordinates
    const place = feature?.properties?.context?.place?.name ?? feature?.properties?.name ?? trimmed
    const regionCode = feature?.properties?.context?.region?.region_code
    const regionName = feature?.properties?.context?.region?.name
    const region = regionCode ?? regionName

    return {
      latitude,
      longitude,
      placeName: region ? `${place}, ${region}` : place,
    }
  } catch (error) {
    logger.error('geocodeLocation failed', { query: trimmed, error })
    return null
  }
}

export interface ReverseGeocodeResult {
  placeName: string
  region: string | null
}

interface MapboxReverseGeocodeFeature {
  properties?: {
    name?: string
    full_address?: string
    context?: {
      place?: { name?: string }
      region?: { name?: string; region_code?: string }
    }
  }
}

interface MapboxReverseGeocodeResponse {
  features?: MapboxReverseGeocodeFeature[]
}

/**
 * Reverse-geocodes coordinates to a place name using Mapbox's Geocoding v6 API.
 * Returns null if no match is found or the request fails.
 */
export async function reverseGeocodeLocation(
  latitude: number,
  longitude: number,
): Promise<ReverseGeocodeResult | null> {
  const accessToken = Config.MAPBOX_TOKEN
  if (!accessToken) {
    return null
  }

  const params = new URLSearchParams({
    longitude: String(longitude),
    latitude: String(latitude),
    access_token: accessToken,
    types: 'place',
    limit: '1',
  })

  const url = `https://api.mapbox.com/search/geocode/v6/reverse?${params.toString()}`

  try {
    const response = await fetch(url)
    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as MapboxReverseGeocodeResponse
    const feature = data.features?.[0]
    const properties = feature?.properties
    if (!properties) {
      return null
    }

    const place = properties.context?.place?.name ?? properties.name
    const region = properties.context?.region?.region_code ?? properties.context?.region?.name ?? null
    if (!place) {
      return null
    }

    return {
      placeName: region ? `${place}, ${region}` : place,
      region,
    }
  } catch (error) {
    logger.error('reverseGeocodeLocation failed', { latitude, longitude, error })
    return null
  }
}
