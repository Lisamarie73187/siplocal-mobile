import SunCalc from 'suncalc'

export interface SunTimes {
  sunrise: Date
  sunset: Date
}

const FALLBACK_NIGHT_START_HOUR = 19
const FALLBACK_NIGHT_END_HOUR = 7

export function getSunTimes(date: Date, latitude: number, longitude: number): SunTimes {
  const times = SunCalc.getTimes(date, latitude, longitude)
  return { sunrise: times.sunrise, sunset: times.sunset }
}

export function isNight(date: Date, sunTimes: SunTimes): boolean {
  return date < sunTimes.sunrise || date >= sunTimes.sunset
}

export function isNightFallback(date: Date): boolean {
  const hour = date.getHours()
  return hour >= FALLBACK_NIGHT_START_HOUR || hour < FALLBACK_NIGHT_END_HOUR
}
