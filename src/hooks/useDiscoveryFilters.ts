import { useCallback, useMemo, useState } from 'react'

import type { EventType } from '@/types/event'
import type { DayOfWeek } from '@/types/venue'
import type { AmenityFilter, VenueTypeFilter } from '@/utils/venueType'

export type ViewDayFilter = 'any' | 'today' | DayOfWeek
export type DealFilter = 'drinks' | 'food'
export type PriceFilter = '$' | '$$' | '$$$'
export type DiscoveryContentType = 'happy_hours' | 'events'

export const TIME_FILTER_MIN_MINUTES = 10 * 60
export const TIME_FILTER_MAX_MINUTES = 23 * 60

export interface DiscoveryFiltersState {
  contentType: DiscoveryContentType
  search: string
  viewDay: ViewDayFilter
  timeAtMinutes: number | null
  deals: DealFilter[]
  venueTypes: VenueTypeFilter[]
  eventTypes: EventType[]
  priceLevels: PriceFilter[]
  amenities: AmenityFilter[]
}

export interface UseDiscoveryFiltersResult {
  applied: DiscoveryFiltersState
  isFiltersExpanded: boolean
  toggleFiltersExpanded: () => void
  closeFiltersExpanded: () => void
  setSearch: (search: string) => void
  setContentType: (contentType: DiscoveryContentType) => void
  setAppliedViewDay: (viewDay: ViewDayFilter) => void
  setAppliedTimeAt: (timeAtMinutes: number | null) => void
  clearAppliedTime: () => void
  toggleAppliedDeal: (deal: DealFilter) => void
  toggleAppliedVenueType: (type: VenueTypeFilter) => void
  toggleAppliedEventType: (type: EventType) => void
  toggleAppliedPriceLevel: (priceLevel: PriceFilter) => void
  toggleAppliedAmenity: (amenity: AmenityFilter) => void
  clearAllFilters: () => void
  chipFilterCount: number
  hasActiveFilters: boolean
}

export const DEFAULT_FILTERS: DiscoveryFiltersState = {
  contentType: 'happy_hours',
  search: '',
  viewDay: 'today',
  timeAtMinutes: null,
  deals: [],
  venueTypes: [],
  eventTypes: [],
  priceLevels: [],
  amenities: [],
}

function cloneFilters(filters: DiscoveryFiltersState): DiscoveryFiltersState {
  return {
    ...filters,
    deals: [...filters.deals],
    venueTypes: [...filters.venueTypes],
    eventTypes: [...filters.eventTypes],
    priceLevels: [...filters.priceLevels],
    amenities: [...filters.amenities],
  }
}

function countChipFilters(filters: DiscoveryFiltersState): number {
  return (
    filters.deals.length +
    filters.venueTypes.length +
    filters.eventTypes.length +
    filters.priceLevels.length +
    filters.amenities.length
  )
}

function hasAnyActiveFilters(filters: DiscoveryFiltersState): boolean {
  return (
    filters.search.trim().length > 0 ||
    (filters.viewDay !== 'any' && filters.viewDay !== 'today') ||
    filters.timeAtMinutes !== null ||
    filters.deals.length > 0 ||
    filters.venueTypes.length > 0 ||
    filters.eventTypes.length > 0 ||
    filters.priceLevels.length > 0 ||
    filters.amenities.length > 0
  )
}

export function useDiscoveryFilters(): UseDiscoveryFiltersResult {
  const [applied, setApplied] = useState<DiscoveryFiltersState>(() =>
    cloneFilters(DEFAULT_FILTERS),
  )
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false)

  const toggleFiltersExpanded = useCallback((): void => {
    setIsFiltersExpanded((open) => !open)
  }, [])

  const closeFiltersExpanded = useCallback((): void => {
    setIsFiltersExpanded(false)
  }, [])

  const setSearch = useCallback((search: string): void => {
    setApplied((current) => ({ ...current, search }))
  }, [])

  const setContentType = useCallback((contentType: DiscoveryContentType): void => {
    setApplied((current) => {
      if (current.contentType === contentType) {
        return current
      }

      const next: DiscoveryFiltersState = {
        ...current,
        contentType,
      }

      if (contentType === 'events') {
        next.deals = []
        next.amenities = []
      } else {
        next.eventTypes = []
      }

      return next
    })
  }, [])

  const setAppliedViewDay = useCallback((viewDay: ViewDayFilter): void => {
    setApplied((current) => ({ ...current, viewDay }))
  }, [])

  const setAppliedTimeAt = useCallback((timeAtMinutes: number | null): void => {
    setApplied((current) => ({ ...current, timeAtMinutes }))
  }, [])

  const clearAppliedTime = useCallback((): void => {
    setAppliedTimeAt(null)
  }, [setAppliedTimeAt])

  const toggleAppliedDeal = useCallback((deal: DealFilter): void => {
    setApplied((current) => {
      const deals = current.deals.includes(deal)
        ? current.deals.filter((item) => item !== deal)
        : [...current.deals, deal]
      return { ...current, deals }
    })
  }, [])

  const toggleAppliedVenueType = useCallback((type: VenueTypeFilter): void => {
    setApplied((current) => {
      const venueTypes = current.venueTypes.includes(type)
        ? current.venueTypes.filter((item) => item !== type)
        : [...current.venueTypes, type]
      return { ...current, venueTypes }
    })
  }, [])

  const toggleAppliedEventType = useCallback((type: EventType): void => {
    setApplied((current) => {
      const eventTypes = current.eventTypes.includes(type)
        ? current.eventTypes.filter((item) => item !== type)
        : [...current.eventTypes, type]
      return { ...current, eventTypes }
    })
  }, [])

  const toggleAppliedPriceLevel = useCallback((priceLevel: PriceFilter): void => {
    setApplied((current) => {
      const priceLevels = current.priceLevels.includes(priceLevel)
        ? current.priceLevels.filter((item) => item !== priceLevel)
        : [...current.priceLevels, priceLevel]
      return { ...current, priceLevels }
    })
  }, [])

  const toggleAppliedAmenity = useCallback((amenity: AmenityFilter): void => {
    setApplied((current) => {
      const amenities = current.amenities.includes(amenity)
        ? current.amenities.filter((item) => item !== amenity)
        : [...current.amenities, amenity]
      return { ...current, amenities }
    })
  }, [])

  const clearAllFilters = useCallback((): void => {
    setApplied((current) => cloneFilters({ ...DEFAULT_FILTERS, contentType: current.contentType }))
    setIsFiltersExpanded(false)
  }, [])

  const chipFilterCount = useMemo(() => countChipFilters(applied), [applied])

  const hasActiveFilters = useMemo(() => hasAnyActiveFilters(applied), [applied])

  return {
    applied,
    isFiltersExpanded,
    toggleFiltersExpanded,
    closeFiltersExpanded,
    setSearch,
    setContentType,
    setAppliedViewDay,
    setAppliedTimeAt,
    clearAppliedTime,
    toggleAppliedDeal,
    toggleAppliedVenueType,
    toggleAppliedEventType,
    toggleAppliedPriceLevel,
    toggleAppliedAmenity,
    clearAllFilters,
    chipFilterCount,
    hasActiveFilters,
  }
}
