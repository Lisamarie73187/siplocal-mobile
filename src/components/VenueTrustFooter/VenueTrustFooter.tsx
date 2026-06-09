import { StyleSheet, Text, View } from 'react-native'

import { CommunityVerifiedBadge } from '@/components/icons/CommunityVerifiedBadge'
import { VenueInfoCorrection } from '@/components/VenueInfoCorrection/VenueInfoCorrection'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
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
        style={styles.communityContainer}
        accessibilityLabel="Community verified"
        accessibilityRole="summary"
      >
        <View style={styles.communityLeft}>
          <CommunityVerifiedBadge size={28} />
          <View style={styles.communityTextBlock}>
            <Text style={styles.communityTitle}>Verified by Locals</Text>
            {freshnessLabel ? (
              <Text style={styles.communityDate}>{freshnessLabel}</Text>
            ) : null}
          </View>
        </View>

        {showConfidence ? (
          <View
            style={[
              styles.communityRight,
              unverified ? styles.badgeUnverified : styles.badgeVerified,
            ]}
          >
            <Text
              style={[
                styles.confidenceText,
                unverified ? styles.badgeTextUnverified : styles.badgeTextVerified,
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
      style={styles.container}
      accessibilityLabel="Happy hour data sources"
      accessibilityRole="summary"
    >
      {meta.freshnessDate && meta.freshnessKind ? (
        <View style={styles.freshnessBlock}>
          <Text style={styles.updated}>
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
            unverified ? styles.badgeUnverified : styles.badgeVerified,
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              unverified ? styles.badgeTextUnverified : styles.badgeTextVerified,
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
    borderTopColor: colors.border,
  },
  communityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: `${colors.primary}60`,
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
    color: colors.primary,
  },
  communityDate: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.mutedForeground,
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
    color: colors.mutedForeground,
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
  badgeVerified: {
    backgroundColor: `${colors.dustyMauve}1F`,
  },
  badgeUnverified: {
    backgroundColor: `${colors.primary}24`,
  },
  badgeText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  badgeTextVerified: {
    color: colors.dustyMauve,
  },
  badgeTextUnverified: {
    color: colors.deepPlum,
  },
})
