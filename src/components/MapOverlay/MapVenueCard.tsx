import { Clock, Navigation } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { isStartsInBadgeLabel } from '@/utils/happyHour'
import { getVenueDisplaySubtitle } from '@/utils/venueDisplay'

export const MAP_CAROUSEL_CARD_WIDTH = 260

export interface MapVenueCardProps {
  entry: TimelineVenueEntry
  selected?: boolean
  isLiveDay: boolean
  onSelect: () => void
}

export function MapVenueCard({ entry, selected, isLiveDay, onSelect }: MapVenueCardProps) {
  const { venue, hhWindow, badgeTone, badgeLabel, distanceLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge =
    !isOpenNow && badgeLabel && (!isStartsInBadgeLabel(badgeLabel) || isLiveDay)
  const subtitle = getVenueDisplaySubtitle(venue)

  return (
    <Pressable
      onPress={onSelect}
      style={[styles.card, selected && styles.cardSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {venue.name}
            </Text>
            <VenuePriceLevel level={venue.price_level} />
          </View>
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        {isOpenNow ? (
          <NowBadge />
        ) : showScheduleBadge ? (
          <View style={[styles.badge, isLiveDay && badgeTone === 'soon' && styles.badgeSoon]}>
            <Text
              style={[styles.badgeText, isLiveDay && badgeTone === 'soon' && styles.badgeTextSoon]}
              numberOfLines={1}
            >
              {badgeLabel}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.metaRow}>
        {hhWindow ? (
          <View style={styles.metaItem}>
            <Clock size={12} color={colors.secondary} strokeWidth={2} />
            <Text style={[styles.metaText, styles.timeText]} numberOfLines={1}>{hhWindow}</Text>
          </View>
        ) : null}
        <View style={styles.metaItem}>
          <Navigation size={12} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={styles.metaText} numberOfLines={1}>{distanceLabel} away</Text>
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
    borderColor: `${colors.primary}55`,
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
    borderColor: colors.primary,
    borderWidth: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.heading,
    fontSize: 17,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  badge: {
    backgroundColor: colors.muted,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeSoon: {
    backgroundColor: `${colors.goldenPeach}28`,
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgeTextSoon: {
    color: colors.deepPlum,
  },
  metaRow: {
    gap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    flexShrink: 1,
  },
  timeText: {
    color: colors.secondary,
    fontWeight: '600',
  },
})
