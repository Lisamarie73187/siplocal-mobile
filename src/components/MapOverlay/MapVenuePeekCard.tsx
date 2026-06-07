import { Clock, X } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { VenueDetail } from '@/types/venue'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { isStartsInBadgeLabel } from '@/utils/happyHour'
import { getVenueDisplaySubtitle } from '@/utils/venueDisplay'

export interface MapVenuePeekCardProps {
  venue: VenueDetail
  distanceLabel?: string
  hhWindow?: string
  dealChips?: string[]
  badgeTone: 'open' | 'soon' | 'scheduled'
  badgeLabel: string
  isLiveDay: boolean
  onDetails: () => void
  onDismiss: () => void
}

export function MapVenuePeekCard({
  venue,
  distanceLabel,
  hhWindow,
  dealChips = [],
  badgeTone,
  badgeLabel,
  isLiveDay,
  onDetails,
  onDismiss,
}: MapVenuePeekCardProps) {
  const isOpenNow = badgeTone === 'open'
  const showScheduleBadge =
    !isOpenNow && badgeLabel && (!isStartsInBadgeLabel(badgeLabel) || isLiveDay)
  const visibleDealChips = dealChips.slice(0, 4)
  const subtitle = getVenueDisplaySubtitle(venue)

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {venue.name}
            </Text>
            <VenuePriceLevel level={venue.price_level} />
          </View>
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        </View>
        <View style={styles.topRowEnd}>
          {isOpenNow ? (
            <NowBadge />
          ) : showScheduleBadge ? (
            <View style={[styles.badge, isLiveDay && badgeTone === 'soon' && styles.badgeSoon]}>
              <Text
                style={[
                  styles.badgeText,
                  isLiveDay && badgeTone === 'soon' && styles.badgeTextSoon,
                ]}
                numberOfLines={1}
              >
                {badgeLabel}
              </Text>
            </View>
          ) : null}
          <Pressable
            onPress={onDismiss}
            style={styles.dismissButton}
            accessibilityRole="button"
            accessibilityLabel="Dismiss"
            hitSlop={8}
          >
            <X size={18} color={colors.mutedForeground} strokeWidth={2.25} />
          </Pressable>
        </View>
      </View>

      {hhWindow ? (
        <View style={styles.metaRow}>
          <View style={styles.metaItemRow}>
            <Clock size={15} color={colors.secondary} strokeWidth={2} />
            <Text style={[styles.metaItem, styles.metaItemTime]} numberOfLines={1}>
              {hhWindow}
            </Text>
          </View>
          {distanceLabel ? (
            <Text style={styles.distanceLabel} numberOfLines={1}>
              Nearby · {distanceLabel}
            </Text>
          ) : null}
        </View>
      ) : null}

      {visibleDealChips.length > 0 ? (
        <View style={styles.chipRow}>
          {visibleDealChips.map((chip) => (
            <View key={chip} style={styles.chip}>
              <Text style={styles.chipText} numberOfLines={1}>
                {chip}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <Pressable
        onPress={onDetails}
        style={({ pressed }) => [styles.detailsLink, pressed && styles.detailsLinkPressed]}
        accessibilityRole="button"
        accessibilityLabel={`View details for ${venue.name}`}
        hitSlop={8}
      >
        <Text style={styles.detailsLinkText}>View more</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  dismissButton: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.muted,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  topRowEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: -spacing.xs,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.heading,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
  badge: {
    backgroundColor: colors.muted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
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
  metaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItem: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  metaItemTime: {
    fontSize: 15,
    color: colors.secondary,
    fontWeight: '600',
  },
  distanceLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    backgroundColor: `${colors.primary}14`,
    borderWidth: 1,
    borderColor: `${colors.primary}30`,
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
  detailsLink: {
    alignSelf: 'center',
    paddingVertical: 0,
    paddingHorizontal: spacing.xs,
    minHeight: 18,
    justifyContent: 'center',
  },
  detailsLinkPressed: {
    opacity: 0.6,
  },
  detailsLinkText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
})
