import { Calendar, Clock, MapPin } from 'lucide-react-native'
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
  const { event, badgeTone, badgeLabel, distanceLabel } = entry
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
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.venueName}>{event.venue.name}</Text>
          {dateLabel ? (
            <View style={styles.metaItemRow}>
              <Calendar size={14} color={colors.mutedForeground} strokeWidth={2} />
              <Text style={styles.dateText}>{dateLabel}</Text>
            </View>
          ) : null}
          <View style={styles.metaItemRow}>
            <Clock size={14} color={colors.secondary} strokeWidth={2.25} />
            <Text style={styles.timeText}>{timeLabel}</Text>
          </View>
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
        <View style={styles.distanceSlot}>
          {distanceLabel ? (
            <View style={styles.distanceRow}>
              <MapPin size={14} color={colors.mutedForeground} strokeWidth={2} />
              <Text style={styles.address} numberOfLines={1}>
                {distanceLabel}
              </Text>
            </View>
          ) : null}
        </View>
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
  metaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xs,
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
    fontWeight: '600',
    color: colors.secondary,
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  distanceSlot: {
    flex: 1,
    minWidth: 0,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  address: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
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
