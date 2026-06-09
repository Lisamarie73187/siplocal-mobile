import type { LucideIcon } from 'lucide-react-native'
import { Brain, Flame, Gamepad2, Laugh, Music, Sparkles, Trophy, Tag } from 'lucide-react-native'

import type { EventType } from '@/types/event'

export const EVENT_TYPE_ICONS: Record<EventType, LucideIcon> = {
  trivia:     Brain,
  live_music: Music,
  game_night: Gamepad2,
  comedy:     Laugh,
  sports:     Trophy,
  nightlife:  Flame,
  special:    Sparkles,
  other:      Tag,
}

export const EVENT_TYPE_COLORS: Record<EventType, { bg: string; text: string }> = {
  trivia:     { bg: '#EDE9FE', text: '#5B21B6' },
  live_music: { bg: '#FCE7F3', text: '#9D174D' },
  game_night: { bg: '#DBEAFE', text: '#1E40AF' },
  comedy:     { bg: '#FEF9C3', text: '#854D0E' },
  sports:     { bg: '#DCFCE7', text: '#166534' },
  nightlife:  { bg: '#F3E8FF', text: '#6B21A8' },
  special:    { bg: '#FFEDD5', text: '#9A3412' },
  other:      { bg: '#F5EDE8', text: '#6B6560' },
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  trivia: 'Trivia',
  live_music: 'Live music',
  game_night: 'Game night',
  comedy: 'Comedy',
  sports: 'Sports',
  nightlife: 'Nightlife',
  special: 'Special',
  other: 'Event',
}

export function getEventTypeLabel(type: EventType): string {
  return EVENT_TYPE_LABELS[type] ?? 'Event'
}

export const EVENT_TYPE_ADMIN_OPTIONS: Array<{ value: EventType; label: string }> = (
  Object.entries(EVENT_TYPE_LABELS) as Array<[EventType, string]>
).map(([value, label]) => ({ value, label }))
