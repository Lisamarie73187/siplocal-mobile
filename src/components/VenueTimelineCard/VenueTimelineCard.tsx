import { Clock, Navigation } from 'lucide-react-native'
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { CommunityVerifiedBadge } from '@/components/icons/CommunityVerifiedBadge'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import { isStartsInBadgeLabel } from '@/utils/happyHour'

const DEAL_CHIP_OVERFLOW_THRESHOLD = 4
const DEAL_CHIP_DISPLAY_LIMIT = 3

export interface VenueTimelineCardProps {
  entry: TimelineVenueEntry
  selected?: boolean
  isLiveDay: boolean
  hasUserLocation: boolean
  showDealChips?: boolean
  showStatusBadge?: boolean
  style?: StyleProp<ViewStyle>
  onSelect: () => void
}

export function VenueTimelineCard({
  entry,
  selected,
  isLiveDay,
  hasUserLocation,
  showDealChips = true,
  showStatusBadge = true,
  style,
  onSelect,
}: VenueTimelineCardProps) {
  const { colors } = useTheme()
  const { venue, hhWindow, dealChips, badgeTone, badgeLabel, emphasis, distanceLabel } = entry
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge =
    !isOpenNow && badgeLabel && (!isStartsInBadgeLabel(badgeLabel) || isLiveDay)

  return (
    <Pressable
      onPress={onSelect}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: `${colors.primary}55` },
        selected && {
          borderColor: colors.primary,
          borderWidth: 2,
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 6,
          elevation: 3,
        },
        emphasis && !selected && { borderColor: `${colors.primary}66` },
        style,
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={styles.contentRow}>
        {venue.image_url ? (
          <Image
            source={{ uri: venue.image_url }}
            style={[styles.thumbnail, { backgroundColor: colors.muted }]}
            resizeMode="cover"
            accessibilityLabel={`${venue.name} photo`}
          />
        ) : null}

        <View style={styles.body}>
          <View style={styles.topRow}>
            <View style={styles.titleBlock}>
              <View style={styles.nameRow}>
                <Text style={[styles.name, { color: colors.dark }]}>{venue.name}</Text>
                <VenuePriceLevel level={venue.price_level} />
              </View>
            </View>
            {!showStatusBadge ? null : isOpenNow ? (
              <View style={styles.badgeContainer}>
                <NowBadge />
              </View>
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
                <Text style={[styles.metaItem, styles.metaItemTime, { color: colors.secondary }]}>{hhWindow}</Text>
              </View>
            ) : null}
            {hasUserLocation ? (
              <View style={styles.metaItemRow}>
                <Navigation size={13} color={colors.mutedForeground} strokeWidth={2} />
                <Text style={[styles.metaItem, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {distanceLabel} away
                </Text>
              </View>
            ) : null}
          </View>

          {showDealChips && dealChips.length > 0 ? (
            <View style={styles.chipRow}>
              {dealChips.slice(0, DEAL_CHIP_DISPLAY_LIMIT).map((chip) => (
                <View
                  key={chip}
                  style={[styles.chip, { backgroundColor: `${colors.primary}22`, borderColor: `${colors.primary}50` }]}
                >
                  <Text style={[styles.chipText, { color: colors.dark }]}>{chip}</Text>
                </View>
              ))}
              {dealChips.length >= DEAL_CHIP_OVERFLOW_THRESHOLD ? (
                <Text style={[styles.chipMoreText, { color: colors.mutedForeground }]}>and more...</Text>
              ) : null}
            </View>
          ) : null}

          {venue.community_verified_at ? (
            <View style={styles.communityRow}>
              <CommunityVerifiedBadge size={20} />
              <Text style={[styles.communityText, { color: colors.primary }]}>Community verified</Text>
            </View>
          ) : null}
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
  },
  contentRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: spacing.md,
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
  },
  badgeContainer: {
    // flexShrink: 0,
    // flexGrow: 0,
    // alignItems: 'flex-end',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
  },
  metaItemTime: {
    fontSize: 16,
    fontWeight: '600',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  chipMoreText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    alignSelf: 'center',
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
    letterSpacing: 0.3,
  },
})
