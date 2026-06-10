import { type LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'

import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

import { MapEventCard } from './MapEventCard'
import { MapVenueCard, MAP_CAROUSEL_CARD_WIDTH } from './MapVenueCard'

export interface MapVenueCarouselProps {
  contentType: DiscoveryContentType
  venueEntries: TimelineVenueEntry[]
  eventEntries: TimelineEventEntry[]
  selectedVenueId: string | null
  isLiveDay: boolean
  onSelectVenue: (venueId: string) => void
  onSelectEvent: (eventId: string, venueId: string) => void
  onViewAll: () => void
  onHeightChange?: (height: number) => void
}

export function MapVenueCarousel({
  contentType,
  venueEntries,
  eventEntries,
  selectedVenueId,
  isLiveDay,
  onSelectVenue,
  onSelectEvent,
  onViewAll,
  onHeightChange,
}: MapVenueCarouselProps) {
  const { colors } = useTheme()
  const isEvents = contentType === 'events'
  const count = isEvents ? eventEntries.length : venueEntries.length
  const countLabel = isEvents
    ? count === 1
      ? 'event'
      : 'events'
    : count === 1
      ? 'spot'
      : 'spots'

  if (count === 0) return null

  const handleLayout = (e: LayoutChangeEvent): void => {
    onHeightChange?.(e.nativeEvent.layout.height)
  }

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background, borderColor: colors.border }]}
      onLayout={handleLayout}
    >
      <View style={styles.header}>
        <Text style={[styles.countText, { color: colors.mutedForeground }]}>
          {count} {countLabel}
        </Text>
        <Pressable onPress={onViewAll} accessibilityRole="button">
          <Text style={[styles.viewAllText, { color: colors.primary }]}>View all</Text>
        </Pressable>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={MAP_CAROUSEL_CARD_WIDTH + spacing.md}
        decelerationRate="fast"
        contentContainerStyle={styles.row}
      >
        {isEvents
          ? eventEntries.map((entry) => (
              <MapEventCard
                key={entry.event.id}
                entry={entry}
                selected={entry.event.venue.id === selectedVenueId}
                onSelect={() => onSelectEvent(entry.event.id, entry.event.venue.id)}
              />
            ))
          : venueEntries.map((entry) => (
              <MapVenueCard
                key={entry.venue.id}
                entry={entry}
                selected={entry.venue.id === selectedVenueId}
                isLiveDay={isLiveDay}
                onSelect={() => onSelectVenue(entry.venue.id)}
              />
            ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
  },
  countText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  viewAllText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
})
