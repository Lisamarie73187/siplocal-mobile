import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { ContentTypeToggle } from '@/components/ContentTypeToggle/ContentTypeToggle'
import { FilterChipGroup } from '@/components/FilterChip/FilterChipGroup'
import {
  DEAL_FILTER_OPTIONS,
  EVENT_TYPE_FILTER_OPTIONS,
  PRICE_FILTER_OPTIONS,
  VENUE_TYPE_FILTER_OPTIONS,
  VIBE_FILTER_OPTIONS,
} from '@/components/FilterChip/filterConfig'
import { LeftSlideDrawer } from '@/components/LeftSlideDrawer/LeftSlideDrawer'
import { DayTimeControls } from '@/components/TimelineFilters/DayTimeControls'
import type { UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { fonts, spacing } from '@/theme/tokens'

export interface MapFilterDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  filters: UseDiscoveryFiltersResult
}

export function MapFilterDrawer({ open, onOpenChange, filters }: MapFilterDrawerProps) {
  const { colors } = useTheme()
  const {
    applied,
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
    hasActiveFilters,
  } = filters

  const showHappyHourFilters = applied.contentType === 'happy_hours'
  const showEventFilters = applied.contentType === 'events'

  return (
    <LeftSlideDrawer open={open} onOpenChange={onOpenChange} enabled={open}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, styles.contentTopSpacing]}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.heading, { color: colors.dark }]}>Filters</Text>
          {hasActiveFilters ? (
            <Text
              style={[styles.clearText, { color: colors.primary }]}
              onPress={clearAllFilters}
              accessibilityRole="button"
              accessibilityLabel="Clear all filters"
            >
              Clear all
            </Text>
          ) : null}
        </View>

        <ContentTypeToggle value={applied.contentType} onChange={setContentType} />

        <DayTimeControls
          applied={applied}
          setAppliedViewDay={setAppliedViewDay}
          setAppliedTimeAt={setAppliedTimeAt}
          clearAppliedTime={clearAppliedTime}
          layout="inline"
        />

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
    </LeftSlideDrawer>
  )
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  contentTopSpacing: {
    paddingTop: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  heading: {
    fontFamily: fonts.heading,
    fontSize: 20,
    fontWeight: '700',
  },
  clearText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
})
