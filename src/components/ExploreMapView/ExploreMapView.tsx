import { Pressable, StyleSheet, View } from 'react-native'
import { List } from 'lucide-react-native'

import { MapFilterDrawer } from '@/components/MapOverlay/MapFilterDrawer'
import { MapFiltersPill } from '@/components/MapOverlay/MapFiltersPill'
import { MapSearchBar } from '@/components/MapOverlay/MapSearchBar'
import { MapEmptyState } from '@/components/MapOverlay/MapEmptyState'
import { MapLegend } from '@/components/MapOverlay/MapLegend'
import { VenueMap } from '@/components/VenueMap/VenueMap'
import type { UseMapResult } from '@/hooks/useMap'
import type { UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import type { VenueDetail } from '@/types/venue'
import { colors, radius, spacing } from '@/theme/tokens'

export interface ExploreMapViewProps {
  map: UseMapResult
  mapVenues: VenueDetail[]
  discoveryFilters: UseDiscoveryFiltersResult
  loading: boolean
  filterDrawerOpen: boolean
  floatingControlsBottom: number
  locatingUser: boolean
  userLocationActive: boolean
  locationError: string | null | undefined
  onVenueSelect: (venueId: string) => void
  onFilterDrawerChange: (open: boolean) => void
  onSwitchToList: () => void
  onUseMyLocation: () => void
}

export function ExploreMapView({
  map,
  mapVenues,
  discoveryFilters,
  loading,
  filterDrawerOpen,
  floatingControlsBottom,
  locatingUser,
  userLocationActive,
  locationError,
  onVenueSelect,
  onFilterDrawerChange,
  onSwitchToList,
  onUseMyLocation,
}: ExploreMapViewProps) {
  const { contentType } = discoveryFilters.applied

  const searchPlaceholder =
    contentType === 'events'
      ? 'Search events, venues, or trivia…'
      : 'Search venues, vibes, or deals…'

  return (
    <View style={styles.container}>
      <VenueMap
        venues={mapVenues}
        map={map}
        viewDay={discoveryFilters.applied.viewDay}
        loading={loading}
        selectedVenueId={map.selectedVenueId}
        onVenueSelect={onVenueSelect}
        zoomControlsBottom={floatingControlsBottom}
      />

      {!loading && contentType === 'happy_hours' && mapVenues.length === 0 && (
        <View style={styles.emptyStateOverlay} pointerEvents="box-none">
          <MapEmptyState hasActiveFilters={discoveryFilters.hasActiveFilters} />
        </View>
      )}

      {!loading && (
        <>
          <View style={styles.topOverlay}>
            <MapSearchBar
              search={discoveryFilters.applied.search}
              onChangeSearch={discoveryFilters.setSearch}
              placeholder={searchPlaceholder}
              onUseMyLocation={onUseMyLocation}
              useMyLocationLoading={locatingUser}
              useMyLocationActive={userLocationActive}
              locationError={locationError}
            />
            <View style={styles.filtersRow}>
              <Pressable
                onPress={onSwitchToList}
                style={styles.listViewButton}
                accessibilityRole="button"
                accessibilityLabel="Show list"
              >
                <List size={18} color={colors.dark} strokeWidth={2} />
              </Pressable>
              <MapFiltersPill
                active={filterDrawerOpen}
                badgeCount={discoveryFilters.chipFilterCount}
                onPress={() => onFilterDrawerChange(!filterDrawerOpen)}
              />
            </View>
          </View>

          <View style={styles.legendOverlay}>
            <MapLegend vertical />
          </View>
        </>
      )}

      <MapFilterDrawer
        open={filterDrawerOpen}
        onOpenChange={onFilterDrawerChange}
        filters={discoveryFilters}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  topOverlay: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.lg,
    right: spacing.lg,
    gap: spacing.sm,
    zIndex: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listViewButton: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
  legendOverlay: {
    position: 'absolute',
    left: spacing.lg,
    bottom: spacing.lg,
    zIndex: 10,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  emptyStateOverlay: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    top: '40%',
    zIndex: 8,
  },
})
