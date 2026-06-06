import { Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { isStartsInBadgeLabel } from '@/utils/happyHour'
import { getVenueDisplaySubtitle } from '@/utils/venueDisplay'

export interface VenueTimelineCardProps {
  entry: TimelineVenueEntry
  selected?: boolean
  isLiveDay: boolean
  onSelect: () => void
}

export function VenueTimelineCard({
  entry,
  selected,
  isLiveDay,
  onSelect,
}: VenueTimelineCardProps) {
  const { venue, hhWindow, badgeTone, badgeLabel, emphasis } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge =
    !isOpenNow && badgeLabel && (!isStartsInBadgeLabel(badgeLabel) || isLiveDay)
  const subtitle = getVenueDisplaySubtitle(venue)

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.card,
        selected && styles.cardSelected,
        emphasis && !selected && styles.cardEmphasis,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{venue.name}</Text>
            <VenuePriceLevel level={venue.price_level} />
          </View>
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
        {isOpenNow ? (
          <NowBadge />
        ) : showScheduleBadge ? (
          <View
            style={[
              styles.badge,
              isLiveDay && badgeTone === 'soon' && styles.badgeSoon,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                isLiveDay && badgeTone === 'soon' && styles.badgeTextSoon,
              ]}
            >
              {badgeLabel}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.metaRow}>
        {hhWindow ? (
          <Text style={styles.metaItem}>🕐 {hhWindow}</Text>
        ) : null}
        <Text style={styles.metaItem} numberOfLines={2}>
          📍 {venue.address_line1}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: `${colors.primary}55`,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  cardEmphasis: {
    borderColor: `${colors.primary}66`,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  name: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 4,
    lineHeight: 20,
  },
  badge: {
    backgroundColor: colors.muted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeSoon: {
    backgroundColor: `${colors.goldenPeach}28`,
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 10,
    fontWeight: '700',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgeTextSoon: {
    color: colors.deepPlum,
  },
  metaRow: {
    gap: 6,
  },
  metaItem: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
})
