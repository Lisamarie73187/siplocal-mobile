import { Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { formatEventTimeRange } from '@/utils/eventTime'
import { getEventTypeLabel } from '@/utils/eventType'

import { MAP_CAROUSEL_CARD_WIDTH } from './MapVenueCard'

export interface MapEventCardProps {
  entry: TimelineEventEntry
  selected?: boolean
  onSelect: () => void
}

export function MapEventCard({ entry, selected, onSelect }: MapEventCardProps) {
  const { event, badgeTone, badgeLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge = !isOpenNow && badgeLabel
  const timeLabel = formatEventTimeRange(event)

  return (
    <Pressable
      onPress={onSelect}
      style={[styles.card, selected && styles.cardSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        <View style={styles.content}>
          <Text style={styles.timeText} numberOfLines={1}>
            🕐 {timeLabel}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={styles.venueName} numberOfLines={1}>
            {event.venue.name}
          </Text>
        </View>
        {isOpenNow ? (
          <NowBadge label={badgeLabel} />
        ) : showScheduleBadge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText} numberOfLines={1}>
              {badgeLabel}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Text style={styles.address} numberOfLines={1}>
          📍 {event.venue.address_line1}
        </Text>
        <View style={styles.typePill}>
          <Text style={styles.typeText} numberOfLines={1}>
            {getEventTypeLabel(event.event_type)}
          </Text>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    width: MAP_CAROUSEL_CARD_WIDTH,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: `${colors.secondary}55`,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardSelected: {
    borderColor: colors.secondary,
    borderWidth: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  timeText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
    marginTop: 2,
  },
  venueName: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  badge: {
    backgroundColor: `${colors.secondary}30`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.dark,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  address: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.mutedForeground,
    flex: 1,
  },
  typePill: {
    backgroundColor: colors.muted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  typeText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '600',
    color: colors.dark,
  },
})
