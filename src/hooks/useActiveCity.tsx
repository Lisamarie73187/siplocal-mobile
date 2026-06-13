import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { DEFAULT_TIMEZONE } from '@/lib/cityConfig'
import { loadActiveCities, type CityOption } from '@/lib/cityApi'
import { logger } from '@/utils/logger'

export interface SearchedLocation {
  name: string
  latitude: number
  longitude: number
  timezone?: string
}

export interface UseActiveCityResult {
  activeCity: CityOption | null
  cities: CityOption[]
  loading: boolean
  setActiveCity: (slug: string) => void
  setSearchedLocation: (location: SearchedLocation) => void
}

const ACTIVE_CITY_STORAGE_KEY = 'siplocal:active-city'

interface StoredSelection {
  type: 'city' | 'searched'
  slug?: string
  name?: string
  latitude?: number
  longitude?: number
  timezone?: string
}

function toAdHocCityOption(location: SearchedLocation): CityOption {
  return {
    id: '',
    slug: '',
    name: location.name,
    timezone: location.timezone ?? DEFAULT_TIMEZONE,
    center_lat: location.latitude,
    center_lng: location.longitude,
  }
}

const ActiveCityContext = createContext<UseActiveCityResult | null>(null)

export function ActiveCityProvider({ children }: { children: ReactNode }) {
  const [cities, setCities] = useState<CityOption[]>([])
  const [activeCity, setActiveCityState] = useState<CityOption | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load(): Promise<void> {
      try {
        const [loadedCities, storedRaw] = await Promise.all([
          loadActiveCities(),
          AsyncStorage.getItem(ACTIVE_CITY_STORAGE_KEY),
        ])

        if (cancelled) return

        setCities(loadedCities)

        const stored = storedRaw ? (JSON.parse(storedRaw) as StoredSelection) : null
        if (stored?.type === 'city' && stored.slug) {
          const match = loadedCities.find((city) => city.slug === stored.slug)
          if (match) {
            setActiveCityState(match)
          }
        } else if (
          stored?.type === 'searched' &&
          stored.name &&
          typeof stored.latitude === 'number' &&
          typeof stored.longitude === 'number'
        ) {
          setActiveCityState(
            toAdHocCityOption({
              name: stored.name,
              latitude: stored.latitude,
              longitude: stored.longitude,
              timezone: stored.timezone,
            }),
          )
        }
      } catch (error) {
        logger.warn('Failed to load active cities', error)
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [])

  const setActiveCity = useCallback(
    (slug: string): void => {
      const match = cities.find((city) => city.slug === slug)
      if (!match) return

      setActiveCityState(match)
      AsyncStorage.setItem(ACTIVE_CITY_STORAGE_KEY, JSON.stringify({ type: 'city', slug })).catch(
        (error: unknown) => {
          logger.warn('Failed to persist active city', error)
        },
      )
    },
    [cities],
  )

  const setSearchedLocation = useCallback((location: SearchedLocation): void => {
    setActiveCityState(toAdHocCityOption(location))
    AsyncStorage.setItem(
      ACTIVE_CITY_STORAGE_KEY,
      JSON.stringify({
        type: 'searched',
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: location.timezone,
      }),
    ).catch((error: unknown) => {
      logger.warn('Failed to persist searched location', error)
    })
  }, [])

  const value = useMemo(
    (): UseActiveCityResult => ({
      activeCity,
      cities,
      loading,
      setActiveCity,
      setSearchedLocation,
    }),
    [activeCity, cities, loading, setActiveCity, setSearchedLocation],
  )

  return <ActiveCityContext.Provider value={value}>{children}</ActiveCityContext.Provider>
}

export function useActiveCity(): UseActiveCityResult {
  const context = useContext(ActiveCityContext)
  if (!context) {
    throw new Error('useActiveCity must be used within ActiveCityProvider')
  }
  return context
}
