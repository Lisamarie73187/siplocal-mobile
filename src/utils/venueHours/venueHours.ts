import type { DayOfWeek } from '@/types/venue'
import { formatTime12h } from '@/utils/happyHour/happyHour'

export interface VenueHoursEntry {
  day: DayOfWeek
  open: string
  close: string
}

function isVenueHoursEntry(value: unknown): value is VenueHoursEntry {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.day === 'number' &&
    v.day >= 0 &&
    v.day <= 6 &&
    typeof v.open === 'string' &&
    typeof v.close === 'string'
  )
}

export function parseVenueHours(raw: unknown): VenueHoursEntry[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(isVenueHoursEntry)
}

export function getVenueHoursForDay(
  raw: unknown,
  day: DayOfWeek,
): { open: string; close: string } | null {
  const entries = parseVenueHours(raw)
  const entry = entries.find((e) => e.day === day)
  if (!entry) return null
  return { open: entry.open, close: entry.close }
}

export function formatVenueHours(open: string, close: string): string {
  return `${formatTime12h(open)} – ${formatTime12h(close)}`
}
