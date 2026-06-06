import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { useAuth } from '@/hooks/useAuth'
import { getSupabaseClient } from '@/lib/supabase'
import type { VenueDetail } from '@/types/venue'
import { logger } from '@/utils/logger'

export interface UseFavoritesResult {
  favoriteVenueIds: Set<string>
  favoriteVenues: VenueDetail[]
  loading: boolean
  isFavorite: (venueId: string) => boolean
  toggleFavorite: (venueId: string) => Promise<void>
  refetch: () => Promise<void>
}

const VENUE_SELECT = `
  *,
  happy_hour_slots (
    *,
    happy_hour_deals ( * )
  )
`

const FavoritesContext = createContext<UseFavoritesResult | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [favoriteVenueIds, setFavoriteVenueIds] = useState<Set<string>>(new Set())
  const [favoriteVenues, setFavoriteVenues] = useState<VenueDetail[]>([])
  const [loading, setLoading] = useState(false)

  const fetchFavorites = useCallback(async (): Promise<void> => {
    if (!user) {
      setFavoriteVenueIds(new Set())
      setFavoriteVenues([])
      return
    }

    setLoading(true)
    try {
      const supabase = getSupabaseClient()
      const { data: favorites, error: favError } = await supabase
        .from('favorites')
        .select('venue_id')
        .eq('user_id', user.id)

      if (favError) {
        throw favError
      }

      const ids = (favorites ?? []).map((favorite) => favorite.venue_id)
      setFavoriteVenueIds(new Set(ids))

      if (ids.length === 0) {
        setFavoriteVenues([])
        return
      }

      const { data: venues, error: venueError } = await supabase
        .from('venues')
        .select(VENUE_SELECT)
        .in('id', ids)
        .eq('is_published', true)
        .is('archived_at', null)

      if (venueError) {
        throw venueError
      }

      const normalized = (venues ?? []).map((venue) => {
        const slots = (venue.happy_hour_slots ?? [])
          .filter((slot) => slot.is_active && slot.data_status === 'live')
          .map((slot) => {
            const { happy_hour_deals, ...rest } = slot
            return {
              ...rest,
              deals: [...(happy_hour_deals ?? [])].sort((a, b) => a.sort_order - b.sort_order),
            }
          })
        return {
          ...venue,
          city: { slug: 'bend-or', name: 'Bend, OR', timezone: 'America/Los_Angeles' },
          happy_hour_slots: slots,
        } as VenueDetail
      })

      setFavoriteVenues(normalized)
    } catch (error) {
      logger.error('Failed to load favorites', error)
      setFavoriteVenueIds(new Set())
      setFavoriteVenues([])
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void fetchFavorites()
  }, [fetchFavorites])

  const isFavorite = useCallback(
    (venueId: string) => favoriteVenueIds.has(venueId),
    [favoriteVenueIds],
  )

  const toggleFavorite = useCallback(
    async (venueId: string): Promise<void> => {
      if (!user) {
        return
      }

      const supabase = getSupabaseClient()
      const currentlyFavorite = favoriteVenueIds.has(venueId)

      setFavoriteVenueIds((current) => {
        const next = new Set(current)
        if (currentlyFavorite) {
          next.delete(venueId)
        } else {
          next.add(venueId)
        }
        return next
      })

      try {
        if (currentlyFavorite) {
          const { error } = await supabase
            .from('favorites')
            .delete()
            .eq('user_id', user.id)
            .eq('venue_id', venueId)

          if (error) {
            throw error
          }
        } else {
          const { error } = await supabase.from('favorites').insert({
            user_id: user.id,
            venue_id: venueId,
          })

          if (error) {
            throw error
          }
        }

        await fetchFavorites()
      } catch (error) {
        logger.error('Failed to toggle favorite', error)
        setFavoriteVenueIds((current) => {
          const next = new Set(current)
          if (currentlyFavorite) {
            next.add(venueId)
          } else {
            next.delete(venueId)
          }
          return next
        })
      }
    },
    [user, favoriteVenueIds, fetchFavorites],
  )

  const value = useMemo(
    () => ({
      favoriteVenueIds,
      favoriteVenues,
      loading,
      isFavorite,
      toggleFavorite,
      refetch: fetchFavorites,
    }),
    [favoriteVenueIds, favoriteVenues, loading, isFavorite, toggleFavorite, fetchFavorites],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites(): UseFavoritesResult {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider')
  }
  return context
}
