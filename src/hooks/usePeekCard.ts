import { useState, useMemo } from 'react'

import { spacing } from '@/theme/tokens'
import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'

interface UsePeekCardOptions {
  detailOpen: boolean
  filterDrawerOpen: boolean
  contentType: DiscoveryContentType
  selectedVenueId: string | null
  selectedEventId: string | null
}

export interface UsePeekCardResult {
  peekCardHeight: number
  setPeekCardHeight: (height: number) => void
  floatingControlsBottom: number
}

export function usePeekCard({
  detailOpen,
  filterDrawerOpen,
  contentType,
  selectedVenueId,
  selectedEventId,
}: UsePeekCardOptions): UsePeekCardResult {
  const [peekCardHeight, setPeekCardHeight] = useState(0)

  const floatingControlsBottom = useMemo(() => {
    const hasPeek =
      !detailOpen &&
      !filterDrawerOpen &&
      ((contentType === 'happy_hours' && selectedVenueId != null) ||
        (contentType === 'events' && selectedEventId != null))
    return hasPeek ? peekCardHeight + spacing.md : spacing.md
  }, [detailOpen, filterDrawerOpen, contentType, selectedVenueId, selectedEventId, peekCardHeight])

  return { peekCardHeight, setPeekCardHeight, floatingControlsBottom }
}
