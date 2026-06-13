import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useState } from 'react'
import { List, Search } from 'lucide-react-native'

import { MapFilterDrawer } from '@/components/MapOverlay/MapFilterDrawer'
import { MapFiltersPill } from '@/components/MapOverlay/MapFiltersPill'
import { MapSearchBar } from '@/components/MapOverlay/MapSearchBar'
import { MapEmptyState } from '@/components/MapOverlay/MapEmptyState'
import { MapLegend } from '@/components/MapOverlay/MapLegend'
import { MapResultsPanel } from '@/components/MapOverlay/MapResultsPanel'
import { VenueMap, type MapPinVenue } from '@/components/VenueMap/VenueMap'
import type { UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import type { UseMapResult } from '@/hooks/useMap'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import type { MapPinStatus } from '@/utils/happyHour'

export interface ExploreMapViewProps {
  map: UseMapResult
  mapVenues: MapPinVenue[]
  discoveryFilters: UseDiscoveryFiltersResult
  loading: boolean
  filterDrawerOpen: boolean
  floatingControlsBottom: number
  locatingUser: boolean
  userLocationActive: boolean
  locationError: string | null | undefined
  resultCount: number
  carouselVenueEntries: TimelineVenueEntry[]
  carouselEventEntries: TimelineEventEntry[]
  selectedVenueEntry: TimelineVenueEntry | null
  selectedEventEntry: TimelineEventEntry | null
  isLiveDay: boolean
  hasCity: boolean
  eventPinStatusByVenueId?: Map<string, MapPinStatus>
  userLocation?: { latitude: number; longitude: number } | null
  onVenueSelect: (venueId: string) => void
  onFilterDrawerChange: (open: boolean) => void
  onSwitchToList: () => void
  onUseMyLocation: () => void
  onSelectEvent: (eventId: string, venueId: string) => void
  onDismissSelection: () => void
  onSubmitSearch?: () => void
  onSearchThisLocation?: () => void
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
  resultCount,
  carouselVenueEntries,
  carouselEventEntries,
  selectedVenueEntry,
  selectedEventEntry,
  isLiveDay,
  hasCity,
  eventPinStatusByVenueId,
  userLocation,
  onVenueSelect,
  onFilterDrawerChange,
  onSwitchToList,
  onUseMyLocation,
  onSelectEvent,
  onDismissSelection,
  onSubmitSearch,
  onSearchThisLocation,
}: ExploreMapViewProps) {
  const { colors } = useTheme()
  const { contentType, search } = discoveryFilters.applied
  const [carouselHeight, setCarouselHeight] = useState(0)
  const isSearching = search.trim().length > 0

  const searchPlaceholder =
    contentType === 'events'
      ? 'Search events, venues, or location…'
      : 'Search venues, vibes, and deals…'

  return (
    <View style={styles.container}>
      <VenueMap
        venues={mapVenues}
        map={map}
        viewDay={discoveryFilters.applied.viewDay}
        loading={loading}
        selectedVenueId={map.selectedVenueId}
        onVenueSelect={onVenueSelect}
        zoomControlsBottom={
          !map.selectedVenueId ? floatingControlsBottom + carouselHeight + spacing.sm : floatingControlsBottom
        }
        eventPinStatusByVenueId={eventPinStatusByVenueId}
        userLocation={userLocation}
      />

      {!loading && contentType === 'happy_hours' && mapVenues.length === 0 && (
        <View style={styles.emptyStateOverlay} pointerEvents="box-none">
          <MapEmptyState hasActiveFilters={discoveryFilters.hasActiveFilters} hasCity={hasCity} />
        </View>
      )}

      {!loading && onSearchThisLocation ? (
        <View style={styles.searchAreaOverlay} pointerEvents="box-none">
          <Pressable
            onPress={onSearchThisLocation}
            style={[styles.searchAreaButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            accessibilityRole="button"
            accessibilityLabel="Search this location"
          >
            <Search size={14} color={colors.dark} strokeWidth={2.25} />
            <Text style={[styles.searchAreaText, { color: colors.dark }]}>Search this location</Text>
          </Pressable>
        </View>
      ) : null}

      {!loading && (
        <>
          <View style={styles.topOverlay}>
            <MapSearchBar
              search={discoveryFilters.applied.search}
              onChangeSearch={discoveryFilters.setSearch}
              onSubmitSearch={onSubmitSearch}
              placeholder={searchPlaceholder}
              onUseMyLocation={onUseMyLocation}
              useMyLocationLoading={locatingUser}
              useMyLocationActive={userLocationActive}
              locationError={locationError}
            />
            <View style={styles.filtersRow}>
              <Pressable
                onPress={onSwitchToList}
                style={[styles.listViewButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                accessibilityRole="button"
                accessibilityLabel="Show list"
              >
                <List size={18} color={colors.dark} strokeWidth={2} />
              </Pressable>
              <View style={[styles.countPill, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.countText, { color: colors.dark }]}>
                  {resultCount} {contentType === 'events' ? 'events' : 'spots'}
                </Text>
              </View>
              <MapFiltersPill
                active={filterDrawerOpen}
                badgeCount={discoveryFilters.chipFilterCount}
                onPress={() => onFilterDrawerChange(!filterDrawerOpen)}
              />
            </View>
          </View>

          <View style={[styles.legendOverlay, { bottom: carouselHeight + spacing.sm }]}>
            <MapLegend vertical />
          </View>

          <View style={styles.carouselOverlay} pointerEvents="box-none">
            <MapResultsPanel
              contentType={contentType}
              venueEntries={carouselVenueEntries}
              eventEntries={carouselEventEntries}
              selectedVenueId={map.selectedVenueId}
              selectedEntry={selectedVenueEntry}
              selectedEventEntry={selectedEventEntry}
              viewDay={discoveryFilters.applied.viewDay}
              isLiveDay={isLiveDay}
              hasUserLocation={userLocation != null}
              expanded={isSearching}
              onSelectVenue={onVenueSelect}
              onSelectEvent={onSelectEvent}
              onHeightChange={setCarouselHeight}
              onDismissSelection={onDismissSelection}
            />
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
    gap: spacing.sm,
  },
  countPill: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
  countText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  listViewButton: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    borderWidth: 1,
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
  searchAreaOverlay: {
    position: 'absolute',
    top: 130,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 11,
  },
  searchAreaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
  searchAreaText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyStateOverlay: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    top: '40%',
    zIndex: 8,
  },
  carouselOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
})
