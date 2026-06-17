import { SlidersHorizontal } from 'lucide-react-native'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import { ContentTypeToggle } from '@/components/ContentTypeToggle/ContentTypeToggle'
import { FilterChipGroup } from '@/components/FilterChip/FilterChipGroup'
import {
  DEAL_FILTER_OPTIONS,
  EVENT_TYPE_FILTER_OPTIONS,
  PRICE_FILTER_OPTIONS,
  VENUE_TYPE_FILTER_OPTIONS,
  VIBE_FILTER_OPTIONS,
} from '@/components/FilterChip/filterConfig'
import { DayTimeControls } from '@/components/TimelineFilters/DayTimeControls'
import type { UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

import { DiscoveryFilterButton } from './DiscoveryFilterButton'

export interface DiscoveryFilterBarProps {
  filters: UseDiscoveryFiltersResult
  resultCount: number
  onSuggestVenue?: () => void
}

export function DiscoveryFilterBar({
  filters,
  resultCount,
  onSuggestVenue,
}: DiscoveryFilterBarProps) {
  const { colors } = useTheme()
  const {
    applied,
    isFiltersExpanded,
    toggleFiltersExpanded,
    clearAllFilters,
    hasActiveFilters,
    chipFilterCount,
    setAppliedViewDay,
    setAppliedTimeAt,
    clearAppliedTime,
    toggleAppliedDeal,
    toggleAppliedVenueType,
    toggleAppliedEventType,
    toggleAppliedPriceLevel,
    toggleAppliedAmenity,
    setContentType,
  } = filters

  const showHappyHourFilters = applied.contentType === 'happy_hours'
  const showEventFilters = applied.contentType === 'events'

  const resultLabel =
    applied.contentType === 'events'
      ? resultCount === 1
        ? 'event'
        : 'events'
      : resultCount === 1
        ? 'venue'
        : 'venues'

  return (
    <View style={styles.container}>
      <ContentTypeToggle value={applied.contentType} onChange={setContentType} minHeight={38} showIcons />

      <View style={styles.filterRow}>
        <DayTimeControls
          applied={applied}
          setAppliedViewDay={setAppliedViewDay}
          setAppliedTimeAt={setAppliedTimeAt}
          clearAppliedTime={clearAppliedTime}
        />

        <DiscoveryFilterButton
          label="Filters"
          icon={SlidersHorizontal}
          active={isFiltersExpanded}
          onPress={toggleFiltersExpanded}
          badge={
            chipFilterCount > 0 && !isFiltersExpanded ? (
              <Text style={[styles.filterCountBadge, { color: '#FFFFFF', backgroundColor: colors.primary }]}>
                {chipFilterCount}
              </Text>
            ) : undefined
          }
          style={styles.filtersButton}
        />
      </View>

      <View style={styles.metaRow}>
        <Text style={[styles.resultCount, { color: colors.mutedForeground }]}>
          {resultCount} {resultLabel}
        </Text>
        <View style={styles.metaActions}>
          {hasActiveFilters ? (
            <Pressable onPress={clearAllFilters} style={styles.clearButton}>
              <Text style={[styles.clearText, { color: colors.primary }]}>Clear all</Text>
            </Pressable>
          ) : null}
          {applied.contentType === 'happy_hours' && resultCount > 0 && onSuggestVenue ? (
            <Pressable onPress={onSuggestVenue} style={styles.suggestButton} accessibilityRole="button">
              <Text style={[styles.suggestText, { color: colors.primary }]}>Know a Spot? Let us know.</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {isFiltersExpanded ? (
        <View style={[styles.expandedPanel, { backgroundColor: colors.backgroundLighter, borderColor: colors.border }]}>
          <ScrollView
            style={styles.expandedPanelScroll}
            contentContainerStyle={styles.expandedPanelContent}
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
          >
            {showHappyHourFilters ? (
              <FilterChipGroup
                label="DEAL TYPE"
                options={DEAL_FILTER_OPTIONS}
                activeValues={applied.deals}
                onToggle={toggleAppliedDeal}
              />
            ) : null}
            {showEventFilters ? (
              <FilterChipGroup
                label="EVENT TYPE"
                options={EVENT_TYPE_FILTER_OPTIONS}
                activeValues={applied.eventTypes}
                onToggle={toggleAppliedEventType}
              />
            ) : null}
            <FilterChipGroup
              label="VENUE TYPE"
              options={VENUE_TYPE_FILTER_OPTIONS}
              activeValues={applied.venueTypes}
              onToggle={toggleAppliedVenueType}
            />
            {showHappyHourFilters ? (
              <FilterChipGroup
                label="VIBES"
                options={VIBE_FILTER_OPTIONS}
                activeValues={applied.amenities}
                onToggle={toggleAppliedAmenity}
              />
            ) : null}
            <FilterChipGroup
              label="PRICE"
              options={PRICE_FILTER_OPTIONS}
              activeValues={applied.priceLevels}
              onToggle={toggleAppliedPriceLevel}
            />
          </ScrollView>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'stretch',
  },
  filtersButton: {
    flex: 0.9,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 24,
  },
  filterCountBadge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  metaActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  clearButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    minHeight: 24,
    justifyContent: 'center',
  },
  suggestButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    minHeight: 24,
    justifyContent: 'center',
  },
  suggestText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  clearText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
  resultCount: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '500',
  },
  expandedPanel: {
    borderRadius: radius.lg,
    borderWidth: 1,
    maxHeight: 470,
  },
  expandedPanelScroll: {
    flexGrow: 0,
  },
  expandedPanelContent: {
    padding: spacing.md,
    gap: spacing.md,
  },
})
