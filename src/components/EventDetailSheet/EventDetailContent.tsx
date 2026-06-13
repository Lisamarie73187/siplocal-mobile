import { ArrowRight, Calendar, Clock, Globe, Heart, Navigation, Phone, Share as ShareIcon } from 'lucide-react-native'
import { Image, Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { useContext, useState } from 'react'

import { DealDisclaimer } from '@/components/DealDisclaimer/DealDisclaimer'
import { EventInfoCorrection } from '@/components/EventInfoCorrection/EventInfoCorrection'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenueTrustFooter } from '@/components/VenueTrustFooter/VenueTrustFooter'
import { VenueDetailSheetScrollContext } from '@/components/VenueDetailSheet/VenueDetailSheetScrollContext'
import { useFavorites } from '@/hooks/useFavorites'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { EventDetail } from '@/types/event'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import {
  formatEventDateLabel,
  formatEventTimeRange,
  getEventTimelinePlacement,
} from '@/utils/eventTime'
import { EVENT_TYPE_COLORS, EVENT_TYPE_ICONS, getEventTypeLabel } from '@/utils/eventType'
import { formatVenueWebsiteUrl, openVenueDirections } from '@/utils/venueLinks'
import { getEventTrustMeta } from '@/utils/venueTrust'

export interface EventDetailContentProps {
  event: EventDetail
  viewDay: ViewDayFilter
  distanceLabel?: string
}

export function EventDetailContent({ event, viewDay, distanceLabel }: EventDetailContentProps) {
  const { colors } = useTheme()
  const timeZone = event.city.timezone
  const now = new Date()
  const placement = getEventTimelinePlacement(event, viewDay, now, timeZone)
  const dateLabel = formatEventDateLabel(event, { long: true })
  const timeLabel = formatEventTimeRange(event)
  const isOpenNow = placement?.badgeTone === 'open'
  const showStatusPill = placement && !isOpenNow && placement.badgeLabel
  const trustMeta = getEventTrustMeta(event)
  const websiteUrl = event.venue.website_url?.trim()
    ? formatVenueWebsiteUrl(event.venue.website_url)
    : null
  const phoneNumber = event.venue.phone?.trim() || null
  const sheetScroll = useContext(VenueDetailSheetScrollContext)
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorited = isFavorite(event.venue.id)
  const [correctionOpen, setCorrectionOpen] = useState(false)

  const handleCall = (): void => {
    if (phoneNumber) {
      void Linking.openURL(`tel:${phoneNumber}`)
    }
  }

  const handleShare = (): void => {
    const details = [`${event.title} — ${event.venue.name}`, dateLabel, timeLabel]
      .filter(Boolean)
      .join('\n')
    const message = websiteUrl ? `${details}\n${websiteUrl}` : details

    void Share.share(
      Platform.OS === 'ios' && websiteUrl
        ? { message: details, url: websiteUrl, title: event.title }
        : { message, title: event.title },
    )
  }

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (scrollEvent) => {
      if (sheetScroll) {
        sheetScroll.scrollY.value = scrollEvent.contentOffset.y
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
      {event.venue.image_url ? (
        <Image
          source={{ uri: event.venue.image_url }}
          style={[styles.heroImage, { backgroundColor: colors.muted }]}
          resizeMode="cover"
          accessibilityLabel={`${event.venue.name} photo`}
        />
      ) : null}

      <View style={styles.header}>
        <View style={[styles.typePill, { backgroundColor: EVENT_TYPE_COLORS[event.event_type].bg }]}>
          {(() => { const Icon = EVENT_TYPE_ICONS[event.event_type]; return <Icon size={12} color={EVENT_TYPE_COLORS[event.event_type].text} strokeWidth={2.5} /> })()}
          <Text style={[styles.typeText, { color: EVENT_TYPE_COLORS[event.event_type].text }]}>{getEventTypeLabel(event.event_type)}</Text>
        </View>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.dark }]}>{event.title}</Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => void toggleFavorite(event.venue.id)}
              style={[styles.iconButton, { backgroundColor: colors.muted }]}
              accessibilityRole="button"
              accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
              accessibilityState={{ selected: favorited }}
            >
              <Heart
                size={18}
                color={favorited ? colors.primary : colors.dark}
                fill={favorited ? colors.primary : 'transparent'}
                strokeWidth={2}
              />
            </Pressable>
            <Pressable
              onPress={handleShare}
              style={[styles.iconButton, { backgroundColor: colors.muted }]}
              accessibilityRole="button"
              accessibilityLabel={`Share ${event.title}`}
            >
              <ShareIcon size={18} color={colors.dark} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
        <Text style={[styles.venueName, { color: colors.mutedForeground }]}>{event.venue.name}</Text>
        {event.description?.trim() ? (
          <Text style={[styles.description, { color: colors.mutedForeground }]}>{event.description.trim()}</Text>
        ) : null}
      </View>

      <View style={styles.scheduleBlock}>
        <View style={styles.badges}>
          {isOpenNow ? (
            <NowBadge label={placement?.badgeLabel} />
          ) : showStatusPill ? (
            <View style={[styles.statusBadge, { backgroundColor: colors.muted }]}>
              <Text style={[styles.statusText, { color: colors.mutedForeground }]}>{placement.badgeLabel}</Text>
            </View>
          ) : null}
          {distanceLabel ? (
            <View style={styles.distanceRow}>
              <Navigation size={13} color={colors.mutedForeground} strokeWidth={2} />
              <Text style={[styles.distance, { color: colors.mutedForeground }]}>{distanceLabel}</Text>
            </View>
          ) : null}
        </View>
        <View style={[styles.scheduleCard, { backgroundColor: colors.card }]}>
          {dateLabel ? (
            <>
              <View style={styles.scheduleCardDateRow}>
                <Calendar size={16} color={colors.dark} strokeWidth={2} />
                <Text style={[styles.scheduleText, { color: colors.dark }]}>{dateLabel}</Text>
              </View>
              <View style={styles.divider} />
            </>
          ) : null}
          <View style={styles.scheduleCardRow}>
            <Clock size={16} color={colors.secondary} strokeWidth={2} />
            <Text style={[styles.scheduleText, { color: colors.secondary }]}>{timeLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={[styles.actionChip, { backgroundColor: colors.muted }]}
          onPress={() => void openVenueDirections(event.venue)}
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
            accessibilityLabel={`Call ${event.venue.name}`}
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
            accessibilityLabel={`Open website for ${event.venue.name}`}
          >
            <Globe size={16} color={colors.primary} strokeWidth={2} />
            <Text style={[styles.actionChipText, { color: colors.dark }]} numberOfLines={1}>
              Website
            </Text>
          </Pressable>
        ) : null}
      </View>

      <VenueTrustFooter meta={trustMeta} />

      <Pressable
        style={[
          styles.correctionSection,
          { backgroundColor: `${colors.primary}0F`, borderColor: `${colors.primary}25` },
        ]}
        onPress={() => setCorrectionOpen(true)}
        accessibilityRole="button"
      >
        <View style={styles.correctionBody}>
          <Text style={[styles.correctionTitle, { color: colors.dark }]}>Know something we don't?</Text>
          <Text style={[styles.correctionHint, { color: colors.mutedForeground }]}>
            Become a Local Legend, Share the scoop and help us keep our event info fresh.
          </Text>
          <View style={[styles.correctionButton, { backgroundColor: colors.primary }]}>
            <Text style={styles.correctionButtonText}>Share a tip</Text>
            <ArrowRight size={12} color="#FFFFFF" strokeWidth={2.5} />
          </View>
        </View>
      </Pressable>

      <EventInfoCorrection
        visible={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        eventId={event.id}
        venueId={event.venue.id}
        venueName={event.venue.name}
        eventTitle={event.title}
      />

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
  heroImage: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
  },
  header: {
    gap: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: fonts.heading,
    fontSize: 26,
    fontWeight: '700',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: -4,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  venueName: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    marginTop: spacing.xs,
  },
  scheduleBlock: {
    gap: spacing.xs,
  },
  scheduleCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  scheduleCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  scheduleCardDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  divider: {
    height: 0,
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
    letterSpacing: 0.5,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distance: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  scheduleText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  typeText: {
    fontFamily: fonts.body,
    fontSize: 12,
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
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  correctionHint: {
    fontFamily: fonts.body,
    fontSize: 12,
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
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
})
