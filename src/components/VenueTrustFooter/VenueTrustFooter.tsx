import { StyleSheet, Text, View } from 'react-native'

import { CommunityVerifiedBadge } from '@/components/icons/CommunityVerifiedBadge'
import { VenueInfoCorrection } from '@/components/VenueInfoCorrection/VenueInfoCorrection'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import type { VenueTrustMeta } from '@/utils/venueTrust'
import {
  formatTrustFreshnessLabel,
  getConfidenceBadgeLabel,
  isUnverifiedConfidence,
  shouldShowVenueTrustFooter,
} from '@/utils/venueTrust'

export interface VenueTrustFooterProps {
  meta: VenueTrustMeta
  venueId?: string
  showInfoCorrection?: boolean
}

export function VenueTrustFooter({
  meta,
  venueId,
  showInfoCorrection = true,
}: VenueTrustFooterProps) {
  const { colors } = useTheme()

  if (!shouldShowVenueTrustFooter(meta)) {
    return null
  }

  const unverified = isUnverifiedConfidence(meta.confidence)
  const canShowCorrection = showInfoCorrection && venueId
  const showConfidence = meta.confidence != null || unverified

  if (meta.communityVerifiedAt) {
    const freshnessLabel = meta.freshnessDate && meta.freshnessKind
      ? formatTrustFreshnessLabel(meta.freshnessKind, meta.freshnessDate).replace('Last verified', 'Last confirmed').replace('Last updated', 'Last confirmed')
      : null

    return (
      <View
        style={[
          styles.communityContainer,
          { backgroundColor: colors.card, borderColor: `${colors.primary}60` },
        ]}
        accessibilityLabel="Community verified"
        accessibilityRole="summary"
      >
        <View style={styles.communityLeft}>
          <CommunityVerifiedBadge size={28} />
          <View style={styles.communityTextBlock}>
            <Text style={[styles.communityTitle, { color: colors.primary }]}>Verified by Locals</Text>
            {freshnessLabel ? (
              <Text style={[styles.communityDate, { color: colors.mutedForeground }]}>{freshnessLabel}</Text>
            ) : null}
          </View>
        </View>

        {showConfidence ? (
          <View
            style={[
              styles.communityRight,
              unverified
                ? { backgroundColor: `${colors.primary}24` }
                : { backgroundColor: `${colors.openGreen}24` },
            ]}
          >
            <Text
              style={[
                styles.confidenceText,
                unverified ? { color: colors.deepPlum } : { color: colors.openGreen },
              ]}
            >
              {getConfidenceBadgeLabel(meta.confidence)}
            </Text>
          </View>
        ) : null}
      </View>
    )
  }

  return (
    <View
      style={[styles.container, { borderTopColor: colors.border }]}
      accessibilityLabel="Happy hour data sources"
      accessibilityRole="summary"
    >
      {meta.freshnessDate && meta.freshnessKind ? (
        <View style={styles.freshnessBlock}>
          <Text style={[styles.updated, { color: colors.mutedForeground }]}>
            {formatTrustFreshnessLabel(meta.freshnessKind, meta.freshnessDate)}
          </Text>
          {canShowCorrection ? <VenueInfoCorrection venueId={venueId} /> : null}
        </View>
      ) : canShowCorrection ? (
        <VenueInfoCorrection venueId={venueId} />
      ) : null}

      {showConfidence ? (
        <View
          style={[
            styles.badge,
            unverified
              ? { backgroundColor: `${colors.primary}24` }
              : { backgroundColor: `${colors.openGreen}24` },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              unverified ? { color: colors.deepPlum } : { color: colors.openGreen },
            ]}
          >
            {getConfidenceBadgeLabel(meta.confidence)}
          </Text>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
  },
  communityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  communityLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  communityTextBlock: {
    gap: 2,
  },
  communityTitle: {
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: '700',
  },
  communityDate: {
    fontFamily: fonts.body,
    fontSize: 11,
  },
  communityRight: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  confidenceText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  freshnessBlock: {
    gap: spacing.xs,
  },
  updated: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
})
