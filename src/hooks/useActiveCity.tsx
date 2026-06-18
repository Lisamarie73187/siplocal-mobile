import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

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
        const loadedCities = await loadActiveCities()
        if (cancelled) return
        setCities(loadedCities)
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
    },
    [cities],
  )

  const setSearchedLocation = useCallback((location: SearchedLocation): void => {
    setActiveCityState(toAdHocCityOption(location))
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
