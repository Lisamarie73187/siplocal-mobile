import type { LucideIcon } from 'lucide-react-native'

import type { DealFilter, PriceFilter } from '@/hooks/useDiscoveryFilters'
import type { EventType } from '@/types/event'
import { EVENT_TYPE_LABELS } from '@/utils/eventType'
import type { AmenityFilter, VenueTypeFilter } from '@/utils/venueType'
import { AMENITY_FILTER_LABELS, VENUE_TYPE_EMOJI, VENUE_TYPE_LABELS } from '@/utils/venueType'

export interface FilterOption<T extends string = string> {
  id: T
  label: string
  emoji?: string
  icon?: LucideIcon
}

export const DEAL_FILTER_OPTIONS: FilterOption<DealFilter>[] = [
  { id: 'drinks', label: 'Drinks', emoji: '🍹' },
  { id: 'food', label: 'Food', emoji: '🌮' },
]

const EVENT_TYPE_FILTER_EMOJI: Record<EventType, string> = {
  trivia: '🧠',
  live_music: '🎸',
  game_night: '🎲',
  comedy: '🎤',
  sports: '🏈',
  nightlife: '🌃',
  special: '✨',
  other: '📅',
}

export const EVENT_TYPE_FILTER_OPTIONS: FilterOption<EventType>[] = (
  Object.keys(EVENT_TYPE_LABELS) as EventType[]
).map((id) => ({
  id,
  label: EVENT_TYPE_LABELS[id],
  emoji: EVENT_TYPE_FILTER_EMOJI[id],
}))

export const VENUE_TYPE_FILTER_OPTIONS: FilterOption<VenueTypeFilter>[] = (
  Object.keys(VENUE_TYPE_LABELS) as VenueTypeFilter[]
).map((id) => ({
  id,
  label: VENUE_TYPE_LABELS[id],
  emoji: VENUE_TYPE_EMOJI[id],
}))

export const PRICE_FILTER_OPTIONS: FilterOption<PriceFilter>[] = [
  { id: '$', label: '$' },
  { id: '$$', label: '$$' },
  { id: '$$$', label: '$$$' },
]

const VIBE_FILTER_EMOJI: Partial<Record<AmenityFilter, string>> = {
  patio: '🌿',
  dog_friendly: '🐶',
  family_friendly: '👨‍👩‍👧',
  group_friendly: '🎉',
  tvs: '📺',
}

const VIBE_FILTER_IDS: AmenityFilter[] = [
  'patio',
  'dog_friendly',
  'family_friendly',
  'group_friendly',
  'tvs',
]

export const VIBE_FILTER_OPTIONS: FilterOption<AmenityFilter>[] = VIBE_FILTER_IDS.map((id) => ({
  id,
  label: AMENITY_FILTER_LABELS[id],
  emoji: VIBE_FILTER_EMOJI[id],
}))
