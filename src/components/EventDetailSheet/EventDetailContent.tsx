import { Calendar, Clock, Globe, Heart, Navigation, Phone, Share as ShareIcon } from 'lucide-react-native'
import { Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { useContext, useState } from 'react'

import { EventInfoCorrection } from '@/components/EventInfoCorrection/EventInfoCorrection'
import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenueTrustFooter } from '@/components/VenueTrustFooter/VenueTrustFooter'
import { VenueDetailSheetScrollContext } from '@/components/VenueDetailSheet/VenueDetailSheetScrollContext'
import { useFavorites } from '@/hooks/useFavorites'
import type { ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { EventDetail } from '@/types/event'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import {
  formatEventDateLabel,
  formatEventTimeRange,
  getEventTimelinePlacement,
} from '@/utils/eventTime'
import { getEventTypeLabel } from '@/utils/eventType'
import { formatVenueWebsiteUrl, openVenueDirections } from '@/utils/venueLinks'
import { getEventTrustMeta } from '@/utils/venueTrust'

export interface EventDetailContentProps {
  event: EventDetail
  viewDay: ViewDayFilter
  distanceLabel?: string
}

export function EventDetailContent({ event, viewDay, distanceLabel }: EventDetailContentProps) {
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
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{event.title}</Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => void toggleFavorite(event.venue.id)}
              style={styles.iconButton}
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
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel={`Share ${event.title}`}
            >
              <ShareIcon size={18} color={colors.dark} strokeWidth={2} />
            </Pressable>
          </View>
        </View>
        <Text style={styles.venueName}>{event.venue.name}</Text>
        {event.description?.trim() ? (
          <Text style={styles.description}>{event.description.trim()}</Text>
        ) : null}
      </View>

      <View style={styles.scheduleBlock}>
        <View style={styles.badges}>
          {isOpenNow ? (
            <NowBadge label={placement?.badgeLabel} />
          ) : showStatusPill ? (
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{placement.badgeLabel}</Text>
            </View>
          ) : null}
          {distanceLabel ? <Text style={styles.distance}>{distanceLabel}</Text> : null}
        </View>
        {dateLabel ? (
          <View style={styles.scheduleRow}>
            <Calendar size={16} color={colors.dark} strokeWidth={2} />
            <Text style={styles.scheduleText}>{dateLabel}</Text>
          </View>
        ) : null}
        <View style={styles.scheduleRow}>
          <Clock size={16} color={colors.secondary} strokeWidth={2} />
          <Text style={[styles.scheduleText, styles.scheduleTime]}>{timeLabel}</Text>
        </View>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>{getEventTypeLabel(event.event_type)}</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <Pressable
          style={styles.actionChip}
          onPress={() => void openVenueDirections(event.venue)}
          accessibilityRole="button"
          accessibilityLabel="Get directions"
        >
          <Navigation size={16} color={colors.primary} strokeWidth={2} />
          <Text style={styles.actionChipText} numberOfLines={1}>
            Directions
          </Text>
        </Pressable>

        {phoneNumber ? (
          <Pressable
            style={styles.actionChip}
            onPress={handleCall}
            accessibilityRole="button"
            accessibilityLabel={`Call ${event.venue.name}`}
          >
            <Phone size={16} color={colors.primary} strokeWidth={2} />
            <Text style={styles.actionChipText} numberOfLines={1}>
              Call
            </Text>
          </Pressable>
        ) : null}

        {websiteUrl ? (
          <Pressable
            style={styles.actionChip}
            onPress={() => void Linking.openURL(websiteUrl)}
            accessibilityRole="button"
            accessibilityLabel={`Open website for ${event.venue.name}`}
          >
            <Globe size={16} color={colors.primary} strokeWidth={2} />
            <Text style={styles.actionChipText} numberOfLines={1}>
              Website
            </Text>
          </Pressable>
        ) : null}
      </View>

      <VenueTrustFooter meta={trustMeta} />

      <View style={styles.correctionSection}>
        <Text style={styles.correctionTitle}>Got the inside scoop?</Text>
        <Text style={styles.correctionHint}>
          Help the fellow locals keep the good times fresh.
        </Text>
        <Pressable onPress={() => setCorrectionOpen(true)} accessibilityRole="button">
          <Text style={styles.correctionLink}>Fill us in</Text>
        </Pressable>
      </View>

      <EventInfoCorrection
        visible={correctionOpen}
        onClose={() => setCorrectionOpen(false)}
        eventId={event.id}
        venueId={event.venue.id}
        venueName={event.venue.name}
        eventTitle={event.title}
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
    fontSize: 22,
    fontWeight: '700',
    color: colors.dark,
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
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  venueName: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedForeground,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  scheduleBlock: {
    gap: spacing.sm,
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
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  distance: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scheduleText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.dark,
  },
  scheduleTime: {
    color: colors.secondary,
  },
  typePill: {
    alignSelf: 'flex-start',
    backgroundColor: `${colors.secondary}20`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  typeText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.dark,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionChip: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: colors.muted,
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
    color: colors.dark,
  },
  correctionSection: {
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: `${colors.goldenPeach}1F`,
    borderWidth: 1,
    borderColor: `${colors.goldenPeach}55`,
    borderRadius: radius.xl,
    padding: spacing.xl,
  },
  correctionTitle: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark,
    textAlign: 'center',
  },
  correctionHint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 18,
  },
  correctionLink: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    textDecorationLine: 'underline',
  },
})
