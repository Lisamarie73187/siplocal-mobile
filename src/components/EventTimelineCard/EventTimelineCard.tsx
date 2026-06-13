import { Calendar, Clock, MapPin } from 'lucide-react-native'
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import { formatEventDateLabel, formatEventTimeRange } from '@/utils/eventTime'
import { EVENT_TYPE_COLORS, EVENT_TYPE_ICONS, getEventTypeLabel } from '@/utils/eventType'

export interface EventTimelineCardProps {
  entry: TimelineEventEntry
  selected?: boolean
  style?: StyleProp<ViewStyle>
  onSelect: () => void
}

export function EventTimelineCard({ entry, selected, style, onSelect }: EventTimelineCardProps) {
  const { colors } = useTheme()
  const { event, badgeTone, badgeLabel, distanceLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge = !isOpenNow && badgeLabel
  const dateLabel = formatEventDateLabel(event)
  const timeLabel = formatEventTimeRange(event)

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: `${colors.secondary}55` },
        selected && { borderColor: colors.secondary, borderWidth: 2 },
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        {event.venue.image_url ? (
          <Image
            source={{ uri: event.venue.image_url }}
            style={[styles.thumbnail, { backgroundColor: colors.muted }]}
            resizeMode="cover"
            accessibilityLabel={`${event.venue.name} photo`}
          />
        ) : null}
        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.dark }]}>{event.title}</Text>
          <Text style={[styles.venueName, { color: colors.mutedForeground }]}>{event.venue.name}</Text>
          {dateLabel ? (
            <View style={[styles.metaItemRow, styles.dateRow]}>
              <Calendar size={14} color={colors.mutedForeground} strokeWidth={2} />
              <Text style={[styles.dateText, { color: colors.dark }]}>{dateLabel}</Text>
            </View>
          ) : null}
          <View style={styles.metaItemRow}>
            <Clock size={14} color={colors.secondary} strokeWidth={2.25} />
            <Text style={[styles.timeText, { color: colors.secondary }]}>{timeLabel}</Text>
          </View>
        </View>
        {isOpenNow ? (
          <NowBadge label={badgeLabel} />
        ) : showScheduleBadge ? (
          <View style={[styles.badge, { backgroundColor: `${colors.secondary}30` }]}>
            <Text style={[styles.badgeText, { color: colors.deepPlum }]}>{badgeLabel}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.footer}>
        <View style={styles.distanceSlot}>
          {distanceLabel ? (
            <View style={styles.distanceRow}>
              <MapPin size={14} color={colors.mutedForeground} strokeWidth={2} />
              <Text style={[styles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
                {distanceLabel}
              </Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.typePill, { backgroundColor: EVENT_TYPE_COLORS[event.event_type].bg }]}>
          {(() => { const Icon = EVENT_TYPE_ICONS[event.event_type]; return <Icon size={11} color={EVENT_TYPE_COLORS[event.event_type].text} strokeWidth={2.5} /> })()}
          <Text style={[styles.typeText, { color: EVENT_TYPE_COLORS[event.event_type].text }]}>{getEventTypeLabel(event.event_type)}</Text>
        </View>
      </View>

    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
  },
  venueName: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 4,
  },
  metaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.xs,
  },
  dateRow: {
    marginTop: spacing.sm,
  },

  dateText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  timeText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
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
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  typeText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
  },
})
