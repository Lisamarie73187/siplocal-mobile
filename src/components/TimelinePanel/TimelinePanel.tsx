import { Pressable, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native'

import { VenueTimelineCard } from '@/components/VenueTimelineCard/VenueTimelineCard'
import type { EventTimelineSection } from '@/hooks/useEventTimeline'
import type { TimelineSection, TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import type { DiscoveryContentType, UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { fonts, radius, spacing } from '@/theme/tokens'

import { TimelineEmptyVenueSuggest } from '@/components/TimelineEmptyVenueSuggest/TimelineEmptyVenueSuggest'

import { EventTimelineList } from './EventTimelineList'
import { TimelineSectionHeader } from './TimelineSectionBlock'
import { TimelineSkeleton } from './TimelineSkeleton'

export interface TimelinePanelProps {
  contentType: DiscoveryContentType
  venueSections: TimelineSection[]
  eventSections: EventTimelineSection[]
  isLiveDay: boolean
  loading: boolean
  error?: Error | null
  selectedVenueId: string | null
  selectedEventId: string | null
  hasUserLocation: boolean
  filters: UseDiscoveryFiltersResult
  onSelectVenue: (venueId: string) => void
  onSelectEvent: (eventId: string, venueId: string) => void
  nowLabel: string
  onRefresh?: () => void
  refreshing?: boolean
  onRetry?: () => void
  variant?: 'default' | 'drawer'
  citySlug?: string
  hasCity?: boolean
  onSuggestVenue?: () => void
}


export function TimelinePanel({
  contentType,
  venueSections,
  eventSections,
  isLiveDay,
  loading,
  error,
  selectedVenueId,
  selectedEventId,
  hasUserLocation,
  filters,
  onSelectVenue,
  onSelectEvent,
  nowLabel,
  onRefresh,
  refreshing,
  onRetry,
  variant = 'default',
  citySlug = DEFAULT_CITY_SLUG,
  hasCity = true,
  onSuggestVenue,
}: TimelinePanelProps) {
  const { colors } = useTheme()
  const isDrawer = variant === 'drawer'
  const { hasActiveFilters, clearAllFilters } = filters
  const isEventsMode = contentType === 'events'
  const hasVenueSections = !isEventsMode && venueSections.length > 0
  const hasEventEntries = isEventsMode && eventSections.some((section) => section.entries.length > 0)
  const isEmpty = isEventsMode ? !hasEventEntries : !hasVenueSections

  if (error) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorTitle, { color: colors.dark }]}>Couldn't load places</Text>
        <Text style={[styles.errorMessage, { color: colors.mutedForeground }]}>{error.message}</Text>
        {onRetry ? (
          <Pressable style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={onRetry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        ) : null}
      </View>
    )
  }

  const refreshControl = onRefresh ? (
    <RefreshControl refreshing={refreshing ?? false} onRefresh={onRefresh} tintColor={colors.primary} />
  ) : undefined

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.content, isDrawer && styles.contentDrawer]}>
          <TimelineSkeleton />
        </View>
      </View>
    )
  }

  if (isEmpty) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.content, isDrawer && styles.contentDrawer]}>
          <TimelineEmptyVenueSuggest
            citySlug={citySlug}
            contentType={contentType}
            hasActiveFilters={hasActiveFilters}
            hasCity={hasCity}
            onClearFilters={clearAllFilters}
            onSuggestVenuePress={onSuggestVenue}
          />
        </View>
      </View>
    )
  }

  if (isEventsMode) {
    return (
      <EventTimelineList
        sections={eventSections}
        selectedEventId={selectedEventId}
        onSelectEvent={onSelectEvent}
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.content, isDrawer && styles.contentDrawer]}
        refreshControl={refreshControl}
      />
    )
  }

  return (
    <SectionList
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, isDrawer && styles.contentDrawer]}
      sections={venueSections.map((section) => ({ ...section, data: section.entries }))}
      keyExtractor={(entry) => entry.venue.id}
      renderItem={({ item }: { item: TimelineVenueEntry }) => (
        <VenueTimelineCard
          entry={item}
          isLiveDay={isLiveDay}
          hasUserLocation={hasUserLocation}
          selected={selectedVenueId === item.venue.id}
          onSelect={() => onSelectVenue(item.venue.id)}
          style={styles.cardSpacing}
        />
      )}
      renderSectionHeader={({ section }) => (
        <TimelineSectionHeader
          section={section}
          nowLabel={section.id === 'happening_now' && isLiveDay ? nowLabel : null}
        />
      )}
      stickySectionHeadersEnabled={false}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
    />
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxl,
  },
  contentDrawer: {
    paddingTop: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  cardSpacing: {
    marginBottom: spacing.md,
  },
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyTitle: {
    fontFamily: fonts.heading,
    fontSize: 14,
    fontWeight: '600',
    marginTop: spacing.sm,
  },
  emptyHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  clearButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    minHeight: 44,
    justifyContent: 'center',
  },
  clearButtonText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  errorTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '600',
  },
  errorMessage: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
})
