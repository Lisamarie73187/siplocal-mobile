import { useEffect, useMemo, useState } from 'react'
import { AppState } from 'react-native'

import { useUserLocation } from '@/hooks/useUserLocation'
import { getSunTimes, isNight, isNightFallback, type SunTimes } from '@/utils/sunTime/sunTime'

export interface UseSunsetScheduleResult {
  sunTimes: SunTimes | null
  isNight: boolean
}

export function useSunsetSchedule(): UseSunsetScheduleResult {
  const { userLocation, requestLocation } = useUserLocation()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    if (!userLocation) {
      requestLocation()
    }
  }, [userLocation, requestLocation])

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date())
      }
    })
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    const dayMs = 24 * 60 * 60 * 1000
    const timer = setInterval(() => setNow(new Date()), dayMs)
    return () => clearInterval(timer)
  }, [])

  const sunTimes = useMemo((): SunTimes | null => {
    if (!userLocation) {
      return null
    }
    return getSunTimes(now, userLocation.latitude, userLocation.longitude)
  }, [now, userLocation])

  const night = useMemo((): boolean => {
    if (sunTimes) {
      return isNight(now, sunTimes)
    }
    return isNightFallback(now)
  }, [now, sunTimes])

  return { sunTimes, isNight: night }
}
