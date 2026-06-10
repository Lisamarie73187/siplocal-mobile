import { ArrowRight } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'

import { DealDisclaimer } from '@/components/DealDisclaimer/DealDisclaimer'
import { VenueInfoCorrection } from '@/components/VenueInfoCorrection/VenueInfoCorrection'
import { VenueTrustFooter } from '@/components/VenueTrustFooter/VenueTrustFooter'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import { formatHappyHourWindow } from '@/utils/happyHour'
import { groupHappyHourSlotsForDisplay } from '@/utils/happyHourSchedule'
import { formatVenueHours } from '@/utils/venueHours/venueHours'
import type { VenueTrustMeta } from '@/utils/venueTrust'
import type { HappyHourSlotWithDeals } from '@/types/venue'

import { HappyHourMenuSection } from './HappyHourMenuSection'

export interface VenueDetailSectionsProps {
  venueId: string
  dealChips: string[]
  happyHourSlots: HappyHourSlotWithDeals[]
  todayHours: { open: string; close: string } | null
  trustMeta: VenueTrustMeta
}

export function VenueDetailSections({
  venueId,
  dealChips,
  happyHourSlots,
  todayHours,
  trustMeta,
}: VenueDetailSectionsProps) {
  const { colors } = useTheme()
  const scheduleGroups = groupHappyHourSlotsForDisplay(happyHourSlots)

  return (
    <>
      {dealChips.length > 0 ? (
        <View style={[styles.specials, { borderTopColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>DEALS</Text>
          <View style={styles.chipRow}>
            {dealChips.map((chip) => (
              <View
                key={chip}
                style={[styles.chip, { backgroundColor: `${colors.primary}22`, borderColor: `${colors.primary}50` }]}
              >
                <Text style={[styles.chipText, { color: colors.dark }]}>{chip}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={[styles.schedule, { borderTopColor: colors.border }]}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HAPPY HOUR SCHEDULE</Text>
        {scheduleGroups.length === 0 ? (
          <Text style={[styles.muted, { color: colors.mutedForeground }]}>No happy hour times listed yet.</Text>
        ) : (
          scheduleGroups.map((group) => (
            <View key={group.key} style={styles.scheduleItem}>
              <Text style={[styles.dayLabel, { color: colors.dark }]}>{group.dayLabel}</Text>
              <Text style={[styles.scheduleTime, { color: colors.mutedForeground }]}>
                {formatHappyHourWindow({
                  start_time: group.start_time,
                  end_time: group.end_time,
                })}
              </Text>
              {group.deal_summary?.trim() ? (
                <Text style={[styles.dealSummary, { color: colors.mutedForeground }]}>{group.deal_summary.trim()}</Text>
              ) : null}
            </View>
          ))
        )}
      </View>

      <HappyHourMenuSection venueId={venueId} />

      {todayHours ? (
        <View style={[styles.hoursSection, { borderTopColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HOURS TODAY</Text>
          <Text style={[styles.hoursText, { color: colors.dark }]}>{formatVenueHours(todayHours.open, todayHours.close)}</Text>
        </View>
      ) : null}

      <VenueTrustFooter meta={trustMeta} venueId={venueId} showInfoCorrection={false} />

      <View
        style={[
          styles.correctionSection,
          { backgroundColor: `${colors.primary}0F`, borderColor: `${colors.primary}25` },
        ]}
      >
        <View style={styles.correctionBody}>
          <Text style={[styles.correctionTitle, { color: colors.dark }]}>Help keep the good times accurate</Text>
          <Text style={[styles.correctionHint, { color: colors.mutedForeground }]}>
            Spot a happy hour that's changed or missing? You could be the hero this venue needs.
          </Text>
          <VenueInfoCorrection
            venueId={venueId}
            triggerContent={
              <View style={[styles.correctionButton, { backgroundColor: colors.primary }]}>
                <Text style={styles.correctionButtonText}>Spill the Tea</Text>
                <ArrowRight size={14} color="#FFFFFF" strokeWidth={2.5} />
              </View>
            }
          />
        </View>
      </View>

      <DealDisclaimer />
    </>
  )
}

const styles = StyleSheet.create({
  specials: {
    gap: spacing.sm,
    borderTopWidth: 1,
    paddingTop: spacing.lg,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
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
  schedule: {
    borderTopWidth: 1,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  scheduleItem: {
    gap: 4,
  },
  dayLabel: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
  },
  scheduleTime: {
    fontFamily: fonts.body,
    fontSize: 16,
  },
  dealSummary: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
  },
  muted: {
    fontFamily: fonts.body,
    fontSize: 14,
  },
  hoursSection: {
    borderTopWidth: 1,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  hoursText: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '500',
  },
  correctionSection: {
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  correctionBody: {
    gap: 4,
    alignItems: 'center',
  },
  correctionTitle: {
    fontFamily: fonts.heading,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  correctionHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
  },
  correctionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 4,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  correctionButtonText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
})
