import { StyleSheet, Text, View } from 'react-native'

import { CommunityVerifiedBadge } from '@/components/icons/CommunityVerifiedBadge'
import { VenueInfoCorrection } from '@/components/VenueInfoCorrection/VenueInfoCorrection'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import type { VenueTrustMeta } from '@/utils/venueTrust'
import {
  formatSourceCountLabel,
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
    return (
      <View
        style={styles.communityContainer}
        accessibilityLabel="Community verified event"
        accessibilityRole="summary"
      >
        <View style={styles.communityInfo}>
          <View style={styles.communityTitleRow}>
            <CommunityVerifiedBadge size={20} />
            <Text style={styles.communityTitle}>Community Verified</Text>
          </View>
          {meta.freshnessDate && meta.freshnessKind ? (
            <Text style={styles.updated}>
              {formatTrustFreshnessLabel(meta.freshnessKind, meta.freshnessDate)}
            </Text>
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

      {meta.sourceCount > 0 ? (
        <Text style={styles.sources}>{formatSourceCountLabel(meta.sourceCount)}</Text>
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  communityInfo: {
    gap: 5,
  },
  communityTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  communityTitle: {
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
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
  sources: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
  },
})
