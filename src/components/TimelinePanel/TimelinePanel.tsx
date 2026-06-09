import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native'

import type { EventTimelineSection } from '@/hooks/useEventTimeline'
import type { TimelineSection } from '@/hooks/useHappyHourTimeline'
import type { DiscoveryContentType, UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

import { TimelineEmptyVenueSuggest } from '@/components/TimelineEmptyVenueSuggest/TimelineEmptyVenueSuggest'

import { EventTimelineList } from './EventTimelineList'
import { TimelineSectionBlock } from './TimelineSectionBlock'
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
  onSuggestVenue?: () => void
}

function emptyMessage(contentType: DiscoveryContentType): string {
  if (contentType === 'events') {
    return 'No events found'
  }
  return 'No happy hours found'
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
  onSuggestVenue,
}: TimelinePanelProps) {
  const isDrawer = variant === 'drawer'
  const { hasActiveFilters, clearAllFilters } = filters
  const isEventsMode = contentType === 'events'
  const hasVenueSections = !isEventsMode && venueSections.length > 0
  const hasEventEntries = isEventsMode && eventSections.some((section) => section.entries.length > 0)
  const isEmpty = isEventsMode ? !hasEventEntries : !hasVenueSections

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Couldn't load places</Text>
        <Text style={styles.errorMessage}>{error.message}</Text>
        {onRetry ? (
          <Pressable style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        ) : null}
      </View>
    )
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, isDrawer && styles.contentDrawer]}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing ?? false}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        ) : undefined
      }
    >
      {loading ? (
        <TimelineSkeleton />
      ) : isEmpty ? (
        contentType === 'happy_hours' ? (
          <TimelineEmptyVenueSuggest
            citySlug={citySlug}
            hasActiveFilters={hasActiveFilters}
            onClearFilters={clearAllFilters}
            onSuggestVenuePress={onSuggestVenue}
          />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>{contentType === 'events' ? '🎟️' : '🌅'}</Text>
            <Text style={styles.emptyTitle}>{emptyMessage(contentType)}</Text>
            {hasActiveFilters ? (
              <>
                <Text style={styles.emptyHint}>Try clearing some filters.</Text>
                <Pressable style={styles.clearButton} onPress={clearAllFilters}>
                  <Text style={styles.clearButtonText}>Clear filters</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        )
      ) : isEventsMode ? (
        <EventTimelineList
          sections={eventSections}
          selectedEventId={selectedEventId}
          onSelectEvent={onSelectEvent}
        />
      ) : (
        <View>
          {venueSections.map((section) => (
            <TimelineSectionBlock
              key={`venue-${section.id}`}
              section={section}
              nowLabel={section.id === 'happening_now' && isLiveDay ? nowLabel : null}
              isLiveDay={isLiveDay}
              selectedVenueId={selectedVenueId}
              hasUserLocation={hasUserLocation}
              onSelectVenue={onSelectVenue}
            />
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  empty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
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
    color: colors.dark,
    marginTop: spacing.sm,
  },
  emptyHint: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  clearButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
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
    backgroundColor: colors.background,
  },
  errorTitle: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '600',
    color: colors.dark,
  },
  errorMessage: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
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
