import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { useContext } from 'react'

import { FavoriteButton } from '@/components/FavoriteButton/FavoriteButton'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import { VenueTrustFooter } from '@/components/VenueTrustFooter/VenueTrustFooter'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { VenueDetail } from '@/types/venue'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { getDealChipsForVenuePanel } from '@/utils/dealChips'
import { formatHappyHourWindow } from '@/utils/happyHour'
import { groupHappyHourSlotsForDisplay } from '@/utils/happyHourSchedule'
import { getVenueDisplaySubtitle } from '@/utils/venueDisplay'
import { getVenueOverlayStatusForVenue } from '@/utils/venueOverlayStatus'
import { formatVenueWebsiteUrl, openVenueDirections } from '@/utils/venueLinks'
import { getVenueTrustMeta } from '@/utils/venueTrust'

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
  const isOpenNow = pinStatus === 'happening_now'
  const showStartsInPill = isLiveDay && pinStatus === 'starting_soon'
  const trustMeta = getVenueTrustMeta(venue, placement?.focusSlot)
  const scheduleGroups = groupHappyHourSlotsForDisplay(venue.happy_hour_slots)
  const websiteUrl = venue.website_url?.trim() ? formatVenueWebsiteUrl(venue.website_url) : null
  const sheetScroll = useContext(VenueDetailSheetScrollContext)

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
              <Text style={styles.name}>{venue.name}</Text>
              <VenuePriceLevel level={venue.price_level} />
            </View>
          </View>
          <FavoriteButton venueId={venue.id} />
        </View>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <View style={styles.badges}>
          {isOpenNow ? (
            <NowBadge />
          ) : statusBadgeLabel ? (
            <View style={[styles.statusBadge, showStartsInPill && styles.statusBadgeSoon]}>
              <Text style={[styles.statusText, showStartsInPill && styles.statusTextSoon]}>
                {statusBadgeLabel}
              </Text>
            </View>
          ) : null}
          {distanceLabel ? (
            <Text style={styles.distance}>{distanceLabel}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.info}>
        {hhWindow ? <Text style={styles.hhWindow}>🕐 {hhWindow}</Text> : null}
        <Text style={styles.address}>📍 {venue.address_line1}</Text>
      </View>

      {dealChips.length > 0 ? (
        <View style={styles.specials}>
          <Text style={styles.sectionLabel}>SPECIALS</Text>
          <View style={styles.chipRow}>
            {dealChips.map((chip) => (
              <View key={chip} style={styles.chip}>
                <Text style={styles.chipText}>{chip}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <Pressable
        style={styles.directionsButton}
        onPress={() => void openVenueDirections(venue)}
      >
        <Text style={styles.directionsText}>Get directions</Text>
      </Pressable>

      <View style={styles.schedule}>
        <Text style={styles.sectionLabel}>HAPPY HOUR SCHEDULE</Text>
        {scheduleGroups.length === 0 ? (
          <Text style={styles.muted}>No happy hour times listed yet.</Text>
        ) : (
          scheduleGroups.map((group) => (
            <View key={group.key} style={styles.scheduleItem}>
              <Text style={styles.dayLabel}>{group.dayLabel}</Text>
              <Text style={styles.scheduleTime}>
                {formatHappyHourWindow({
                  start_time: group.start_time,
                  end_time: group.end_time,
                })}
              </Text>
              {group.deal_summary?.trim() ? (
                <Text style={styles.dealSummary}>{group.deal_summary.trim()}</Text>
              ) : null}
            </View>
          ))
        )}
      </View>

      <VenueTrustFooter meta={trustMeta} venueId={venue.id} />

      {websiteUrl ? (
        <Pressable
          style={styles.websiteButton}
          onPress={() => void Linking.openURL(websiteUrl)}
        >
          <Text style={styles.websiteText}>Website</Text>
        </Pressable>
      ) : null}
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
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
    fontSize: 20,
    fontWeight: '700',
    color: colors.dark,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    backgroundColor: colors.muted,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  statusBadgeSoon: {
    backgroundColor: `${colors.goldenPeach}28`,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
  },
  statusTextSoon: {
    color: colors.deepPlum,
  },
  distance: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  info: {
    gap: 6,
  },
  hhWindow: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  address: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  specials: {
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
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
  directionsButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  directionsText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  schedule: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  scheduleItem: {
    gap: 4,
  },
  dayLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },
  scheduleTime: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  dealSummary: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
  },
  muted: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  websiteButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  websiteText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },
})
