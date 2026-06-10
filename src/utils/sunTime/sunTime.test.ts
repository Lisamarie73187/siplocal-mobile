import { describe, expect, it } from 'vitest'
import { getSunTimes, isNight, isNightFallback } from './sunTime'

const NYC_LAT = 40.7128
const NYC_LNG = -74.006

describe('getSunTimes', () => {
  it('returns sunrise before sunset for a given day', () => {
    const date = new Date('2026-06-10T12:00:00Z')
    const { sunrise, sunset } = getSunTimes(date, NYC_LAT, NYC_LNG)
    expect(sunrise.getTime()).toBeLessThan(sunset.getTime())
  })
})

describe('isNight', () => {
  const sunTimes = {
    sunrise: new Date('2026-06-10T10:00:00Z'),
    sunset: new Date('2026-06-11T00:00:00Z'),
  }

  it('returns false during the day', () => {
    expect(isNight(new Date('2026-06-10T12:00:00Z'), sunTimes)).toBe(false)
  })

  it('returns true before sunrise', () => {
    expect(isNight(new Date('2026-06-10T09:00:00Z'), sunTimes)).toBe(true)
  })

  it('returns true at or after sunset', () => {
    expect(isNight(new Date('2026-06-11T00:00:00Z'), sunTimes)).toBe(true)
    expect(isNight(new Date('2026-06-11T01:00:00Z'), sunTimes)).toBe(true)
  })
})

describe('isNightFallback', () => {
  it('returns true late in the evening', () => {
    expect(isNightFallback(new Date('2026-06-10T20:00:00'))).toBe(true)
  })

  it('returns true early in the morning', () => {
    expect(isNightFallback(new Date('2026-06-10T05:00:00'))).toBe(true)
  })

  it('returns false during midday', () => {
    expect(isNightFallback(new Date('2026-06-10T13:00:00'))).toBe(false)
  })

  it('returns false at the boundary hours', () => {
    expect(isNightFallback(new Date('2026-06-10T07:00:00'))).toBe(false)
    expect(isNightFallback(new Date('2026-06-10T18:59:00'))).toBe(false)
  })
})
