import { Clock, Globe, MapPin, Navigation, Phone, Share as ShareIcon } from 'lucide-react-native'
import { Image, Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { useContext } from 'react'

import { FavoriteButton } from '@/components/FavoriteButton/FavoriteButton'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { VenueDetail } from '@/types/venue'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import { getDealChipsForVenuePanel } from '@/utils/dealChips'
import { resolveViewDayForSlots } from '@/utils/happyHour'
import { getVenueDisplaySubtitle, getVenueShortAddress } from '@/utils/venueDisplay'
import { getVenueOverlayStatusForVenue } from '@/utils/venueOverlayStatus'
import { formatVenueWebsiteUrl, openVenueDirections } from '@/utils/venueLinks'
import { getVenueTrustMeta } from '@/utils/venueTrust'
import { getVenueHoursForDay } from '@/utils/venueHours/venueHours'

import { VenueDetailSheetScrollContext } from './VenueDetailSheetScrollContext'
import { VenueDetailSections } from './VenueDetailSections'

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
      {venue.image_url ? (
        <Image
          source={{ uri: venue.image_url }}
          style={[styles.heroImage, { backgroundColor: colors.muted }]}
          resizeMode="cover"
          accessibilityLabel={`${venue.name} photo`}
        />
      ) : null}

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

      <VenueDetailSections
        venueId={venue.id}
        dealChips={dealChips}
        happyHourSlots={venue.happy_hour_slots}
        todayHours={todayHours}
        trustMeta={trustMeta}
      />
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
  heroImage: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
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
})
