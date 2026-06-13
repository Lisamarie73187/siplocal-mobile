import { Clock, Navigation } from 'lucide-react-native'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import { formatEventTimeRange } from '@/utils/eventTime'
import { EVENT_TYPE_COLORS, EVENT_TYPE_ICONS, getEventTypeLabel } from '@/utils/eventType'

import { MAP_CAROUSEL_CARD_WIDTH } from './MapVenueCard'

export interface MapEventCardProps {
  entry: TimelineEventEntry
  selected?: boolean
  onSelect: () => void
}

export function MapEventCard({ entry, selected, onSelect }: MapEventCardProps) {
  const { colors } = useTheme()
  const { event, badgeTone, badgeLabel, distanceLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge = !isOpenNow && badgeLabel
  const timeLabel = formatEventTimeRange(event)
  const TypeIcon = EVENT_TYPE_ICONS[event.event_type]

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: `${colors.secondary}55` },
        selected && { borderColor: colors.secondary, borderWidth: 2 },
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
          <View style={styles.metaItem}>
            <Clock size={12} color={colors.secondary} strokeWidth={2} />
            <Text style={[styles.metaText, { color: colors.secondary }]} numberOfLines={1}>{timeLabel}</Text>
          </View>
          <Text style={[styles.title, { color: colors.dark }]} numberOfLines={1}>
            {event.title}
          </Text>
          <Text style={[styles.venueName, { color: colors.mutedForeground }]} numberOfLines={1}>
            {event.venue.name}
          </Text>
        </View>
        {isOpenNow ? (
          <NowBadge label={badgeLabel} />
        ) : showScheduleBadge ? (
          <View style={[styles.badge, { backgroundColor: `${colors.secondary}30` }]}>
            <Text style={[styles.badgeText, { color: colors.dark }]} numberOfLines={1}>
              {badgeLabel}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.footer}>
        <View style={styles.metaItem}>
          <Navigation size={12} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>{distanceLabel} away</Text>
        </View>
        <View style={[styles.typePill, { backgroundColor: EVENT_TYPE_COLORS[event.event_type].bg }]}>
          <TypeIcon size={11} color={EVENT_TYPE_COLORS[event.event_type].text} strokeWidth={2.5} />
          <Text style={[styles.typeText, { color: EVENT_TYPE_COLORS[event.event_type].text }]} numberOfLines={1}>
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
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: 13,
    flexShrink: 1,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 17,
    fontWeight: '700',
  },
  venueName: {
    fontFamily: fonts.body,
    fontSize: 14,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  typeText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
})
