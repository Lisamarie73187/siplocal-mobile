import { Clock, Globe, Navigation, Phone, Share as ShareIcon, X } from 'lucide-react-native'
import { Image, Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native'

import { FavoriteButton } from '@/components/FavoriteButton/FavoriteButton'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenueDetailSections } from '@/components/VenueDetailSheet/VenueDetailSections'
import { VenuePriceLevel } from '@/components/VenuePriceLevel/VenuePriceLevel'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import type { VenueDetail } from '@/types/venue'
import { fonts, radius, spacing } from '@/theme/tokens'
import { getDealChipsForVenuePanel } from '@/utils/dealChips'
import { resolveViewDayForSlots } from '@/utils/happyHour'
import { getVenueShortAddress } from '@/utils/venueDisplay'
import { getVenueOverlayStatusForVenue } from '@/utils/venueOverlayStatus'
import { formatVenueWebsiteUrl, openVenueDirections } from '@/utils/venueLinks'
import { getVenueTrustMeta } from '@/utils/venueTrust'
import { getVenueHoursForDay } from '@/utils/venueHours/venueHours'

export interface MapVenueDetailCardProps {
  venue: VenueDetail
  viewDay: ViewDayFilter
  distanceLabel?: string
  onClose: () => void
}

export function MapVenueDetailCard({ venue, viewDay, distanceLabel, onClose }: MapVenueDetailCardProps) {
  const { colors } = useTheme()
  const timeZone = venue.city.timezone
  const now = new Date()
  const { placement, pinStatus, isLiveDay, statusBadgeLabel } = getVenueOverlayStatusForVenue(venue, viewDay, now)
  const dealChips = getDealChipsForVenuePanel(venue.happy_hour_slots, placement?.focusSlot ?? null, now, timeZone, 6)
  const hhWindow = placement?.hhWindow ?? null
  const isOpenNow = pinStatus === 'happening_now'
  const showStartsInPill = isLiveDay && pinStatus === 'starting_soon'
  const trustMeta = getVenueTrustMeta(venue, placement?.focusSlot)
  const resolvedDay = resolveViewDayForSlots(viewDay, now, timeZone)
  const todayHours = getVenueHoursForDay(venue.hours_of_operation, resolvedDay)
  const websiteUrl = venue.website_url?.trim() ? formatVenueWebsiteUrl(venue.website_url) : null
  const phoneNumber = venue.phone?.trim() || null
  const shortAddress = getVenueShortAddress(venue.address_line1)

  const handleCall = (): void => {
    if (phoneNumber) {
      void Linking.openURL(`tel:${phoneNumber}`)
    }
  }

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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: colors.dark }]} numberOfLines={1}>
                {venue.name}
              </Text>
              <VenuePriceLevel level={venue.price_level} />
            </View>
          </View>
          <View style={styles.headerActions}>
            <FavoriteButton venueId={venue.id} style={[styles.iconButton, { backgroundColor: colors.muted }]} />
            <Pressable
              onPress={handleShare}
              style={[styles.iconButton, { backgroundColor: colors.muted }]}
              accessibilityRole="button"
              accessibilityLabel={`Share ${venue.name}`}
            >
              <ShareIcon size={18} color={colors.dark} strokeWidth={2} />
            </Pressable>
            <Pressable
              onPress={onClose}
              style={[styles.iconButton, { backgroundColor: colors.muted }]}
              accessibilityRole="button"
              accessibilityLabel={`Close ${venue.name} details`}
            >
              <X size={18} color={colors.dark} strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {isOpenNow ? (
          <NowBadge />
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

        <View style={styles.info}>
          {hhWindow ? (
            <View style={styles.infoRow}>
              <Clock size={13} color={colors.secondary} strokeWidth={2} />
              <Text style={[styles.infoText, styles.hhWindow, { color: colors.secondary }]}>{hhWindow}</Text>
            </View>
          ) : null}
          {distanceLabel ? (
            <Text style={[styles.distance, { color: colors.mutedForeground }]}>{distanceLabel} away</Text>
          ) : null}
        </View>
      </View>

      {venue.image_url ? (
        <Image
          source={{ uri: venue.image_url }}
          style={[styles.heroImage, { backgroundColor: colors.muted }]}
          resizeMode="cover"
          accessibilityLabel={`${venue.name} photo`}
        />
      ) : null}

      {venue.description?.trim() ? (
        <Text style={[styles.description, { color: colors.mutedForeground }]}>{venue.description.trim()}</Text>
      ) : null}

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
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  header: {
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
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
    fontSize: 18,
    fontWeight: '700',
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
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
  distance: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
  },
  heroImage: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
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
