import { describe, expect, it } from 'vitest'

import {
  getEventTimelinePlacement,
  getNextOccurrenceDateString,
  isEventOnViewDay,
} from './eventTime'

describe('recurring event timeline', () => {
  const schedule = {
    event_date: null,
    day_of_week: 4,
    start_time: '19:00:00',
    end_time: '21:00:00',
  }

  it('matches a specific weekday filter', () => {
    const thursdayNoon = new Date('2026-06-04T12:00:00-07:00')
    expect(isEventOnViewDay(schedule, 4, thursdayNoon, 'America/Los_Angeles')).toBe(true)
    expect(isEventOnViewDay(schedule, 1, thursdayNoon, 'America/Los_Angeles')).toBe(false)
  })

  it('places a later-today event (not starting soon) in the later_today section', () => {
    const thursdayFourPm = new Date('2026-06-04T16:00:00-07:00')
    const placement = getEventTimelinePlacement(
      schedule,
      'any',
      thursdayFourPm,
      'America/Los_Angeles',
    )

    expect(placement?.sectionId).toBe('later_today')
    expect(placement?.badgeTone).toBe('scheduled')
  })

  it('returns null for an event that already ended today', () => {
    const thursdayTenPm = new Date('2026-06-04T22:00:00-07:00')
    const placement = getEventTimelinePlacement(
      schedule,
      'any',
      thursdayTenPm,
      'America/Los_Angeles',
    )

    expect(placement).toBeNull()
  })
})

describe('dated event timeline', () => {
  const schedule = {
    event_date: '2026-06-06',
    day_of_week: null,
    start_time: '18:00:00',
    end_time: '20:00:00',
  }

  it('shows on the calendar date when viewing that weekday in the future', () => {
    const monday = new Date('2026-06-01T12:00:00-07:00')
    const placement = getEventTimelinePlacement(schedule, 6, monday, 'America/Los_Angeles')

    expect(placement?.sectionId).toBe('upcoming')
    expect(placement?.badgeLabel).toContain('Jun')
  })

  it('appears on any day of the week once its date has arrived', () => {
    const friday = new Date('2026-06-06T12:00:00-07:00')
    expect(isEventOnViewDay(schedule, 'any', friday, 'America/Los_Angeles')).toBe(true)

    const thursday = new Date('2026-06-05T12:00:00-07:00')
    expect(isEventOnViewDay(schedule, 'any', thursday, 'America/Los_Angeles')).toBe(true)
  })

  it('does not appear once its date has passed', () => {
    const saturday = new Date('2026-06-07T12:00:00-07:00')
    expect(isEventOnViewDay(schedule, 'any', saturday, 'America/Los_Angeles')).toBe(false)
  })
})

describe('getNextOccurrenceDateString', () => {
  it('returns the calendar date as-is for dated events', () => {
    const monday = new Date('2026-06-01T12:00:00-07:00')
    expect(
      getNextOccurrenceDateString(
        { event_date: '2026-06-06', day_of_week: null },
        monday,
        'America/Los_Angeles',
      ),
    ).toBe('2026-06-06')
  })

  it('resolves recurring events to their next matching weekday', () => {
    // Monday 2026-06-01, next Thursday (4) is 2026-06-04
    const monday = new Date('2026-06-01T12:00:00-07:00')
    expect(
      getNextOccurrenceDateString({ event_date: null, day_of_week: 4 }, monday, 'America/Los_Angeles'),
    ).toBe('2026-06-04')
  })

  it('treats today as the next occurrence when the weekday matches', () => {
    const thursday = new Date('2026-06-04T12:00:00-07:00')
    expect(
      getNextOccurrenceDateString({ event_date: null, day_of_week: 4 }, thursday, 'America/Los_Angeles'),
    ).toBe('2026-06-04')
  })
})
