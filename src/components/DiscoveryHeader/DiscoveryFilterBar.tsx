import { Calendar, Clock, SlidersHorizontal } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'

import { ContentTypeToggle } from '@/components/ContentTypeToggle/ContentTypeToggle'
import { FilterChip } from '@/components/FilterChip/FilterChip'
import {
  DEAL_FILTER_OPTIONS,
  PRICE_FILTER_OPTIONS,
  VENUE_TYPE_FILTER_OPTIONS,
} from '@/components/FilterChip/filterConfig'
import { TimePointSlider } from '@/components/TimelineFilters/TimePointSlider'
import {
  TIME_FILTER_MIN_MINUTES,
  type UseDiscoveryFiltersResult,
  type ViewDayFilter,
} from '@/hooks/useDiscoveryFilters'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { getTimeFilterButtonLabel, type TimelineCategoryCounts } from '@/utils/discoveryFilters'
import {
  getViewDayButtonLabel,
  isViewDayOptionActive,
  WEEKDAY_PICKER_OPTIONS,
} from '@/utils/viewDayPicker'

import { DiscoveryFilterButton } from './DiscoveryFilterButton'
import { TimelineCategoryCards } from './TimelineCategoryCards'

export interface DiscoveryFilterBarProps {
  filters: UseDiscoveryFiltersResult
  resultCount: number
  isLiveDay: boolean
  categoryCounts: TimelineCategoryCounts
  onSuggestVenue?: () => void
}

function getDayFilterLabel(viewDay: ViewDayFilter): string {
  if (viewDay === 'any') {
    return 'Today'
  }
  return getViewDayButtonLabel(viewDay)
}

export function DiscoveryFilterBar({
  filters,
  resultCount,
  isLiveDay,
  categoryCounts,
  onSuggestVenue,
}: DiscoveryFilterBarProps) {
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
    toggleAppliedStatus,
    toggleAppliedDeal,
    toggleAppliedVenueType,
    toggleAppliedPriceLevel,
    setContentType,
  } = filters

  const [dayPopoverOpen, setDayPopoverOpen] = useState(false)
  const [timePopoverOpen, setTimePopoverOpen] = useState(false)
  const [draftTimeAtMinutes, setDraftTimeAtMinutes] = useState(TIME_FILTER_MIN_MINUTES)

  useEffect(() => {
    if (timePopoverOpen) {
      setDraftTimeAtMinutes(applied.timeAtMinutes ?? TIME_FILTER_MIN_MINUTES)
    }
  }, [timePopoverOpen, applied.timeAtMinutes])

  const showHappyHourFilters = applied.contentType === 'happy_hours'
  const showCategoryCards = showHappyHourFilters && isLiveDay
  const dayLabel = getDayFilterLabel(applied.viewDay)
  const timeLabel = getTimeFilterButtonLabel(applied.timeAtMinutes)
  const timeActive = applied.timeAtMinutes !== null

  const resultLabel =
    applied.contentType === 'events'
      ? resultCount === 1
        ? 'event'
        : 'events'
      : resultCount === 1
        ? 'venue'
        : 'venues'

  const selectViewDay = (viewDay: ViewDayFilter): void => {
    setAppliedViewDay(viewDay)
    setDayPopoverOpen(false)
  }

  const openTimePopover = (): void => {
    setDayPopoverOpen(false)
    setDraftTimeAtMinutes(applied.timeAtMinutes ?? TIME_FILTER_MIN_MINUTES)
    setTimePopoverOpen(true)
  }

  return (
    <View style={styles.container}>
      <ContentTypeToggle value={applied.contentType} onChange={setContentType} />

      <View style={styles.filterRow}>
        <DiscoveryFilterButton
          label={dayLabel}
          icon={Calendar}
          showChevron
          onPress={() => {
            setTimePopoverOpen(false)
            setDayPopoverOpen(true)
          }}
          style={styles.dayButton}
        />

        <DiscoveryFilterButton
          label={timeLabel}
          icon={Clock}
          tone="soft"
          active={timeActive}
          onPress={openTimePopover}
          style={styles.timeButton}
        />

        <DiscoveryFilterButton
          label="Filters"
          icon={SlidersHorizontal}
          active={isFiltersExpanded}
          onPress={toggleFiltersExpanded}
          badge={
            chipFilterCount > 0 && !isFiltersExpanded ? (
              <Text style={styles.filterCountBadge}>{chipFilterCount}</Text>
            ) : undefined
          }
          style={styles.filtersButton}
        />
      </View>

      {showCategoryCards ? (
        <TimelineCategoryCards
          counts={categoryCounts}
          statusFilters={applied.statusFilters}
          onToggleStatus={toggleAppliedStatus}
        />
      ) : null}

      <View style={styles.metaRow}>
        <Text style={styles.resultCount}>
          {resultCount} {resultLabel}
        </Text>
        <View style={styles.metaActions}>
          {hasActiveFilters ? (
            <Pressable onPress={clearAllFilters} style={styles.clearButton}>
              <Text style={styles.clearText}>Clear all</Text>
            </Pressable>
          ) : null}
          {applied.contentType === 'happy_hours' && onSuggestVenue ? (
            <Pressable onPress={onSuggestVenue} style={styles.suggestButton} accessibilityRole="button">
              <Text style={styles.suggestText}>Suggest a venue</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {isFiltersExpanded ? (
        <View style={styles.expandedPanel}>
          {showHappyHourFilters ? (
            <View style={styles.filterGroup}>
              <Text style={styles.groupLabel}>DEAL TYPE</Text>
              <View style={styles.chipRow}>
                {DEAL_FILTER_OPTIONS.map((option) => (
                  <FilterChip
                    key={option.id}
                    label={option.label}
                    emoji={option.emoji}
                    active={applied.deals.includes(option.id)}
                    onPress={() => toggleAppliedDeal(option.id)}
                  />
                ))}
              </View>
            </View>
          ) : null}
          <View style={styles.filterGroup}>
            <Text style={styles.groupLabel}>VENUE TYPE</Text>
            <View style={styles.chipRow}>
              {VENUE_TYPE_FILTER_OPTIONS.map((option) => (
                <FilterChip
                  key={option.id}
                  label={option.label}
                  emoji={option.emoji}
                  active={applied.venueTypes.includes(option.id)}
                  onPress={() => toggleAppliedVenueType(option.id)}
                />
              ))}
            </View>
          </View>
          <View style={styles.filterGroup}>
            <Text style={styles.groupLabel}>PRICE</Text>
            <View style={styles.chipRow}>
              {PRICE_FILTER_OPTIONS.map((option) => (
                <FilterChip
                  key={option.id}
                  label={option.label}
                  active={applied.priceLevels.includes(option.id)}
                  onPress={() => toggleAppliedPriceLevel(option.id)}
                />
              ))}
            </View>
          </View>
        </View>
      ) : null}

      <Modal visible={dayPopoverOpen} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setDayPopoverOpen(false)}>
          <View style={styles.popover}>
            <Pressable
              style={[styles.popoverItem, isViewDayOptionActive(applied.viewDay, 'any') && styles.popoverItemActive]}
              onPress={() => selectViewDay('any')}
            >
              <Text style={styles.popoverText}>Today</Text>
            </Pressable>
            {WEEKDAY_PICKER_OPTIONS.map((option) => (
              <Pressable
                key={String(option.id)}
                style={[
                  styles.popoverItem,
                  isViewDayOptionActive(applied.viewDay, option.id) && styles.popoverItemActive,
                ]}
                onPress={() => selectViewDay(option.id)}
              >
                <Text style={styles.popoverText}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={timePopoverOpen} transparent animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={() => setTimePopoverOpen(false)}>
          <View style={styles.timePopover}>
            <TimePointSlider
              value={draftTimeAtMinutes}
              onChange={(minutes) => {
                setDraftTimeAtMinutes(minutes)
                setAppliedTimeAt(minutes)
              }}
            />
            {timeActive ? (
              <Pressable
                style={styles.clearTimeButton}
                onPress={() => {
                  clearAppliedTime()
                  setTimePopoverOpen(false)
                }}
              >
                <Text style={styles.clearTimeText}>Any time</Text>
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Modal>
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
  dayButton: {
    flex: 1.1,
  },
  timeButton: {
    flex: 1.2,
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
    color: '#FFFFFF',
    backgroundColor: colors.primary,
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
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  clearText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  resultCount: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '500',
    color: colors.mutedForeground,
  },
  expandedPanel: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  filterGroup: {
    gap: spacing.sm,
  },
  groupLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.mutedForeground,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  popover: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: 4,
  },
  popoverItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  popoverItemActive: {
    backgroundColor: `${colors.primary}18`,
  },
  popoverText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },
  timePopover: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  clearTimeButton: {
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  clearTimeText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
})
