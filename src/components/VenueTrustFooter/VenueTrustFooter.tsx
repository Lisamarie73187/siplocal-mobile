import { StyleSheet, Text, View } from 'react-native'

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

      {meta.confidence != null || unverified ? (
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
  freshnessBlock: {
    gap: spacing.xs,
  },
  updated: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  badge: {
    alignSelf: 'flex-start',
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
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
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
