import { Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { formatEventDateLabel, formatEventTimeRange } from '@/utils/eventTime'
import { getEventTypeLabel } from '@/utils/eventType'

export interface EventTimelineCardProps {
  entry: TimelineEventEntry
  selected?: boolean
  onSelect: () => void
}

export function EventTimelineCard({ entry, selected, onSelect }: EventTimelineCardProps) {
  const { event, badgeTone, badgeLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge = !isOpenNow && badgeLabel
  const dateLabel = formatEventDateLabel(event)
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
          <View style={styles.timeRow}>
            {dateLabel ? <Text style={styles.dateText}>📅 {dateLabel}</Text> : null}
            <Text style={styles.timeText}>🕐 {timeLabel}</Text>
          </View>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.venueName}>{event.venue.name}</Text>
          {event.description?.trim() ? (
            <Text style={styles.description} numberOfLines={2}>
              {event.description}
            </Text>
          ) : null}
        </View>
        {isOpenNow ? (
          <NowBadge label={badgeLabel} />
        ) : showScheduleBadge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeLabel}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Text style={styles.address}>📍 {event.venue.address_line1}</Text>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>{getEventTypeLabel(event.event_type)}</Text>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: `${colors.secondary}55`,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardSelected: {
    borderColor: colors.secondary,
    borderWidth: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  dateText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },
  timeText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark,
  },
  venueName: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 4,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 4,
  },
  badge: {
    backgroundColor: `${colors.secondary}30`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.dark,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  address: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    flex: 1,
  },
  typePill: {
    backgroundColor: colors.muted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  typeText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.dark,
  },
})
