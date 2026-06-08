import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import { useAuth } from '@/hooks/useAuth'
import { getSupabaseClient } from '@/lib/supabase'
import { DEFAULT_CITY_META, normalizeVenues, VENUE_SELECT, type VenueRow } from '@/lib/venueQuery'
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

interface FavoritesData {
  ids: Set<string>
  venues: VenueDetail[]
}

const FavoritesContext = createContext<UseFavoritesResult | null>(null)

async function fetchFavorites(userId: string): Promise<FavoritesData> {
  const supabase = getSupabaseClient()

  const { data: favorites, error: favError } = await supabase
    .from('favorites')
    .select('venue_id')
    .eq('user_id', userId)

  if (favError) {
    throw favError
  }

  const ids = (favorites ?? []).map((f) => f.venue_id)

  if (ids.length === 0) {
    return { ids: new Set(), venues: [] }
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

  return {
    ids: new Set(ids),
    venues: normalizeVenues((venues ?? []) as VenueRow[], DEFAULT_CITY_META),
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const queryKey = ['favorites', user?.id ?? null]

  const { data, isLoading, refetch } = useQuery({
    queryKey,
    queryFn: () => fetchFavorites(user!.id),
    enabled: !!user,
    staleTime: 2 * 60 * 1000,
  })

  const { mutateAsync: toggleFavoriteMutation } = useMutation({
    mutationFn: async (venueId: string) => {
      if (!user) {
        return
      }
      const supabase = getSupabaseClient()
      const currentlyFavorite = data?.ids.has(venueId) ?? false

      if (currentlyFavorite) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('venue_id', venueId)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert({ user_id: user.id, venue_id: venueId })
        if (error) throw error
      }
    },
    onMutate: async (venueId: string) => {
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<FavoritesData>(queryKey)

      queryClient.setQueryData<FavoritesData>(queryKey, (old) => {
        if (!old) return old
        const ids = new Set(old.ids)
        if (ids.has(venueId)) {
          ids.delete(venueId)
          return { ids, venues: old.venues.filter((v) => v.id !== venueId) }
        } else {
          ids.add(venueId)
          return { ids, venues: old.venues }
        }
      })

      return { previous }
    },
    onError: (error, _venueId, context) => {
      logger.error('Failed to toggle favorite', error)
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous)
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey })
    },
  })

  const favoriteVenueIds = data?.ids ?? new Set<string>()
  const favoriteVenues = data?.venues ?? []

  const isFavorite = useCallback(
    (venueId: string) => favoriteVenueIds.has(venueId),
    [favoriteVenueIds],
  )

  const toggleFavorite = useCallback(
    async (venueId: string): Promise<void> => {
      if (!user) return
      await toggleFavoriteMutation(venueId)
    },
    [user, toggleFavoriteMutation],
  )

  const value = useMemo(
    () => ({
      favoriteVenueIds,
      favoriteVenues,
      loading: isLoading,
      isFavorite,
      toggleFavorite,
      refetch: async () => { await refetch() },
    }),
    [favoriteVenueIds, favoriteVenues, isLoading, isFavorite, toggleFavorite, refetch],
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
