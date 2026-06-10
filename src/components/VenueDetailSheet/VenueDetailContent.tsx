import { ArrowRight, Clock, Globe, MapPin, Navigation, Phone, Share as ShareIcon } from 'lucide-react-native'
import { Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { useContext } from 'react'

import { FavoriteButton } from '@/components/FavoriteButton/FavoriteButton'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenueInfoCorrection } from '@/components/VenueInfoCorrection/VenueInfoCorrection'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import { VenueTrustFooter } from '@/components/VenueTrustFooter/VenueTrustFooter'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { VenueDetail } from '@/types/venue'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import { getDealChipsForVenuePanel } from '@/utils/dealChips'
import { formatHappyHourWindow, resolveViewDayForSlots } from '@/utils/happyHour'
import { groupHappyHourSlotsForDisplay } from '@/utils/happyHourSchedule'
import { getVenueDisplaySubtitle, getVenueShortAddress } from '@/utils/venueDisplay'
import { getVenueOverlayStatusForVenue } from '@/utils/venueOverlayStatus'
import { formatVenueWebsiteUrl, openVenueDirections } from '@/utils/venueLinks'
import { getVenueTrustMeta } from '@/utils/venueTrust'
import { formatVenueHours, getVenueHoursForDay } from '@/utils/venueHours/venueHours'

import { DealDisclaimer } from '@/components/DealDisclaimer/DealDisclaimer'

import { HappyHourMenuSection } from './HappyHourMenuSection'
import { VenueDetailSheetScrollContext } from './VenueDetailSheetScrollContext'

export interface VenueDetailContentProps {
  venue: VenueDetail
  viewDay: ViewDayFilter
  distanceLabel?: string
}

export function VenueDetailContent({
  venue,
  viewDay,
  distanceLabel,
}: VenueDetailContentProps) {
  const { colors } = useTheme()
  const timeZone = venue.city.timezone
  const now = new Date()
  const { placement, pinStatus, isLiveDay, statusBadgeLabel } = getVenueOverlayStatusForVenue(
    venue,
    viewDay,
    now,
  )
  const dealChips = getDealChipsForVenuePanel(
    venue.happy_hour_slots,
    placement?.focusSlot ?? null,
    now,
    timeZone,
    6,
  )
  const hhWindow = placement?.hhWindow ?? null
  const subtitle = getVenueDisplaySubtitle(venue)
  const shortAddress = getVenueShortAddress(venue.address_line1)
  const isOpenNow = pinStatus === 'happening_now'
  const showStartsInPill = isLiveDay && pinStatus === 'starting_soon'
  const trustMeta = getVenueTrustMeta(venue, placement?.focusSlot)
  const scheduleGroups = groupHappyHourSlotsForDisplay(venue.happy_hour_slots)
  const resolvedDay = resolveViewDayForSlots(viewDay, now, timeZone)
  const todayHours = getVenueHoursForDay(venue.hours_of_operation, resolvedDay)
  const websiteUrl = venue.website_url?.trim() ? formatVenueWebsiteUrl(venue.website_url) : null
  const phoneNumber = venue.phone?.trim() || null
  const sheetScroll = useContext(VenueDetailSheetScrollContext)

  const handleShare = (): void => {
    const details = [`${venue.name} — ${shortAddress}`, hhWindow ? `🕐 ${hhWindow}` : null]
      .filter(Boolean)
      .join('\n')
    const message = websiteUrl ? `${details}\n${websiteUrl}` : details

    void Share.share(
      Platform.OS === 'ios' && websiteUrl
        ? { message: details, url: websiteUrl, title: venue.name }
        : { message, title: venue.name },
    )
  }

  const handleCall = (): void => {
    if (phoneNumber) {
      void Linking.openURL(`tel:${phoneNumber}`)
    }
  }

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      if (sheetScroll) {
        sheetScroll.scrollY.value = event.contentOffset.y
      }
    },
  })

  const scrollView = (
    <Animated.ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      onScroll={scrollHandler}
      scrollEventThrottle={16}
      bounces={sheetScroll != null}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: colors.dark }]}>{venue.name}</Text>
              <VenuePriceLevel level={venue.price_level} />
            </View>
          </View>
          <View style={styles.headerActions}>
            <FavoriteButton venueId={venue.id} />
            <Pressable
              onPress={handleShare}
              style={[styles.iconButton, { backgroundColor: colors.muted }]}
              accessibilityRole="button"
              accessibilityLabel={`Share ${venue.name}`}
            >
              <ShareIcon size={18} color={colors.dark} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
        <View style={styles.badges}>
          {isOpenNow ? (
            <NowBadge size="lg" />
          ) : statusBadgeLabel ? (
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: colors.muted },
                showStartsInPill && { backgroundColor: `${colors.goldenPeach}28` },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: colors.mutedForeground },
                  showStartsInPill && { color: colors.deepPlum },
                ]}
              >
                {statusBadgeLabel}
              </Text>
            </View>
          ) : null}
          {distanceLabel ? (
            <Text style={[styles.distance, { color: colors.mutedForeground }]}>{distanceLabel}</Text>
          ) : null}
        </View>
        <View style={styles.info}>
          {hhWindow ? (
            <View style={styles.infoRow}>
              <Clock size={13} color={colors.secondary} strokeWidth={2} />
              <Text style={[styles.infoText, styles.hhWindow, { color: colors.secondary }]}>{hhWindow}</Text>
            </View>
          ) : null}
          <View style={styles.infoRow}>
            <MapPin size={13} color={colors.mutedForeground} strokeWidth={2} />
            <Text style={[styles.infoText, { color: colors.mutedForeground }]}>{shortAddress}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={[styles.actionChip, { backgroundColor: colors.muted }]}
          onPress={() => void openVenueDirections(venue)}
          accessibilityRole="button"
          accessibilityLabel="Get directions"
        >
          <Navigation size={16} color={colors.primary} strokeWidth={2} />
          <Text style={[styles.actionChipText, { color: colors.dark }]} numberOfLines={1}>
            Directions
          </Text>
        </Pressable>

        {phoneNumber ? (
          <Pressable
            style={[styles.actionChip, { backgroundColor: colors.muted }]}
            onPress={handleCall}
            accessibilityRole="button"
            accessibilityLabel={`Call ${venue.name}`}
          >
            <Phone size={16} color={colors.primary} strokeWidth={2} />
            <Text style={[styles.actionChipText, { color: colors.dark }]} numberOfLines={1}>
              Call
            </Text>
          </Pressable>
        ) : null}

        {websiteUrl ? (
          <Pressable
            style={[styles.actionChip, { backgroundColor: colors.muted }]}
            onPress={() => void Linking.openURL(websiteUrl)}
            accessibilityRole="button"
            accessibilityLabel={`Open website for ${venue.name}`}
          >
            <Globe size={16} color={colors.primary} strokeWidth={2} />
            <Text style={[styles.actionChipText, { color: colors.dark }]} numberOfLines={1}>
              Website
            </Text>
          </Pressable>
        ) : null}
      </View>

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

      <HappyHourMenuSection venueId={venue.id} />

      {todayHours ? (
        <View style={[styles.hoursSection, { borderTopColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HOURS TODAY</Text>
          <Text style={[styles.hoursText, { color: colors.dark }]}>{formatVenueHours(todayHours.open, todayHours.close)}</Text>
        </View>
      ) : null}

      <VenueTrustFooter meta={trustMeta} venueId={venue.id} showInfoCorrection={false} />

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
            venueId={venue.id}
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
    </Animated.ScrollView>
  )

  if (sheetScroll) {
    return (
      <GestureDetector gesture={sheetScroll.nativeScrollGesture}>
        {scrollView}
      </GestureDetector>
    )
  }

  return scrollView
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    fontFamily: fonts.heading,
    fontSize: 26,
    fontWeight: '700',
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 20,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  distance: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
  },
  info: {
    gap: 6,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 16,
  },
  hhWindow: {
    fontWeight: '600',
  },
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
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionChip: {
    flex: 1,
    flexDirection: 'row',
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
  },
  actionChipText: {
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 12,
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
