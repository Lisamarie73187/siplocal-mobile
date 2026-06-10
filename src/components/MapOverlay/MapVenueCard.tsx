import { Clock, Navigation } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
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
  const { colors } = useTheme()
  const { venue, hhWindow, badgeTone, badgeLabel, distanceLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge =
    !isOpenNow && badgeLabel && (!isStartsInBadgeLabel(badgeLabel) || isLiveDay)
  const subtitle = getVenueDisplaySubtitle(venue)

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: `${colors.primary}55` },
        selected && { borderColor: colors.primary, borderWidth: 2 },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.dark }]} numberOfLines={1}>
              {venue.name}
            </Text>
            <VenuePriceLevel level={venue.price_level} />
          </View>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        {isOpenNow ? (
          <NowBadge />
        ) : showScheduleBadge ? (
          <View
            style={[
              styles.badge,
              { backgroundColor: colors.muted },
              isLiveDay && badgeTone === 'soon' && { backgroundColor: `${colors.goldenPeach}28` },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: colors.mutedForeground },
                isLiveDay && badgeTone === 'soon' && { color: colors.deepPlum },
              ]}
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
            <Text style={[styles.metaText, styles.timeText, { color: colors.secondary }]} numberOfLines={1}>{hhWindow}</Text>
          </View>
        ) : null}
        <View style={styles.metaItem}>
          <Navigation size={12} color={colors.mutedForeground} strokeWidth={2} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>{distanceLabel} away</Text>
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
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
    flexShrink: 1,
  },
  timeText: {
    fontWeight: '600',
  },
})
