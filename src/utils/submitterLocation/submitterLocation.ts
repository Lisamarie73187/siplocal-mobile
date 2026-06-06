export interface SubmitterLocationInput {
  lat: number
  lng: number
}

export interface UserLocationCoords {
  latitude: number
  longitude: number
}

export function userLocationToSubmitterInput(
  userLocation: UserLocationCoords | null,
): SubmitterLocationInput | undefined {
  if (!userLocation) {
    return undefined
  }

  return { lat: userLocation.latitude, lng: userLocation.longitude }
}

export function submitterLocationDbFields(
  location: SubmitterLocationInput | undefined,
): { submitter_lat: number | null; submitter_lng: number | null } {
  if (!location) {
    return { submitter_lat: null, submitter_lng: null }
  }

  return { submitter_lat: location.lat, submitter_lng: location.lng }
}
