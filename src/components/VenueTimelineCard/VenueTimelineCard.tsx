import { Clock, MapPin, Navigation } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { CommunityVerifiedBadge } from '@/components/icons/CommunityVerifiedBadge'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { isStartsInBadgeLabel } from '@/utils/happyHour'
import { getVenueShortAddress } from '@/utils/venueDisplay'

export interface VenueTimelineCardProps {
  entry: TimelineVenueEntry
  selected?: boolean
  isLiveDay: boolean
  hasUserLocation: boolean
  onSelect: () => void
}

export function VenueTimelineCard({
  entry,
  selected,
  isLiveDay,
  hasUserLocation,
  onSelect,
}: VenueTimelineCardProps) {
  const { venue, hhWindow, dealChips, badgeTone, badgeLabel, emphasis, distanceLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge =
    !isOpenNow && badgeLabel && (!isStartsInBadgeLabel(badgeLabel) || isLiveDay)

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
        </View>
        {isOpenNow ? (
          <View style={styles.badgeContainer}>
            <NowBadge />
          </View>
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
          <View style={styles.metaItemRow}>
            <Clock size={13} color={colors.secondary} strokeWidth={2} />
            <Text style={[styles.metaItem, styles.metaItemTime]}>{hhWindow}</Text>
          </View>
        ) : null}
        {hasUserLocation ? (
          <View style={styles.metaItemRow}>
            <Navigation size={13} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={styles.metaItem} numberOfLines={1}>
              {distanceLabel} away
            </Text>
          </View>
        ) : (
          <View style={styles.metaItemRow}>
            <MapPin size={13} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={styles.metaItem} numberOfLines={2}>
              {getVenueShortAddress(venue.address_line1)}
            </Text>
          </View>
        )}
      </View>

      {dealChips.length > 0 ? (
        <View style={styles.chipRow}>
          {dealChips.map((chip) => (
            <View key={chip} style={styles.chip}>
              <Text style={styles.chipText}>{chip}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {venue.community_verified_at ? (
        <View style={styles.communityRow}>
          <CommunityVerifiedBadge size={20} />
          <Text style={styles.communityText}>Community verified</Text>
        </View>
      ) : null}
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
    flexShrink: 1,
    flexGrow: 1,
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
  badgeContainer: {
    // flexShrink: 0,
    // flexGrow: 0,
    // alignItems: 'flex-end',
  },
  badge: {
    backgroundColor: `${colors.dustyMauve}25`,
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
    color: colors.dustyMauve,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badgeTextSoon: {
    color: colors.deepPlum,
  },
  metaRow: {
    gap: 6,
  },
  metaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItem: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  metaItemTime: {
    fontSize: 16,
    color: colors.secondary,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: `${colors.primary}22`,
    borderWidth: 1,
    borderColor: `${colors.primary}50`,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },
  communityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  communityText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 0.3,
  },
})
