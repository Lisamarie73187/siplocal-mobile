import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import Geolocation from '@react-native-community/geolocation'
import { Platform } from 'react-native'
import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions'

export interface UserLocation {
  latitude: number
  longitude: number
  accuracyMeters: number | null
}

export interface UseUserLocationResult {
  userLocation: UserLocation | null
  loading: boolean
  error: string | null
  requestLocation: () => void
  clearError: () => void
}

const UserLocationContext = createContext<UseUserLocationResult | null>(null)

function geolocationErrorMessage(code: number): string {
  switch (code) {
    case 1:
      return 'Location permission denied. Allow location in Settings and try again.'
    case 2:
      return 'Could not determine your location. Try again in a moment.'
    case 3:
      return 'Location request timed out. Try again.'
    default:
      return 'Could not get your location.'
  }
}

async function ensureLocationPermission(): Promise<boolean> {
  const permission =
    Platform.OS === 'ios'
      ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
      : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION

  const current = await check(permission)
  if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
    return true
  }

  const result = await request(permission)
  return result === RESULTS.GRANTED || result === RESULTS.LIMITED
}

export function UserLocationProvider({ children }: { children: React.ReactNode }) {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const clearError = useCallback((): void => {
    setError(null)
  }, [])

  const requestLocation = useCallback((): void => {
    setLoading(true)
    setError(null)

    void ensureLocationPermission().then((granted) => {
      if (!granted) {
        setLoading(false)
        setError('Location permission denied. Allow location in Settings and try again.')
        return
      }

      Geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracyMeters: Number.isFinite(position.coords.accuracy)
              ? position.coords.accuracy
              : null,
          })
          setLoading(false)
        },
        (geoError) => {
          setLoading(false)
          setError(geolocationErrorMessage(geoError.code))
        },
        {
          enableHighAccuracy: true,
          timeout: 12_000,
          maximumAge: 60_000,
        },
      )
    })
  }, [])

  const value = useMemo(
    () => ({
      userLocation,
      loading,
      error,
      requestLocation,
      clearError,
    }),
    [userLocation, loading, error, requestLocation, clearError],
  )

  return <UserLocationContext.Provider value={value}>{children}</UserLocationContext.Provider>
}

export function useUserLocation(): UseUserLocationResult {
  const context = useContext(UserLocationContext)
  if (!context) {
    throw new Error('useUserLocation must be used within UserLocationProvider')
  }
  return context
}
