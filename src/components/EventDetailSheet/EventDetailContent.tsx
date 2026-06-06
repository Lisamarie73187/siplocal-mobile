import { Calendar, Clock, MapPin } from 'lucide-react-native'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import { GestureDetector } from 'react-native-gesture-handler'
import { useContext } from 'react'

import { NowBadge } from '@/components/NowBadge/NowBadge'
import { VenueTrustFooter } from '@/components/VenueTrustFooter/VenueTrustFooter'
import { VenueDetailSheetScrollContext } from '@/components/VenueDetailSheet/VenueDetailSheetScrollContext'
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
  const sheetScroll = useContext(VenueDetailSheetScrollContext)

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
        {(isOpenNow || showStatusPill || distanceLabel) && (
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
        )}

        <View style={styles.scheduleBlock}>
          {dateLabel ? (
            <View style={styles.scheduleRow}>
              <Calendar size={16} color={colors.secondary} strokeWidth={2} />
              <Text style={styles.scheduleText}>{dateLabel}</Text>
            </View>
          ) : null}
          <View style={styles.scheduleRow}>
            <Clock size={16} color={colors.secondary} strokeWidth={2} />
            <Text style={styles.scheduleText}>{timeLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.main}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.venueName}>{event.venue.name}</Text>
        {event.description?.trim() ? (
          <Text style={styles.description}>{event.description.trim()}</Text>
        ) : null}
      </View>

      <View style={styles.meta}>
        <View style={styles.addressRow}>
          <MapPin size={14} color={colors.secondary} strokeWidth={2} />
          <Text style={styles.address}>{event.venue.address_line1}</Text>
        </View>
        <View style={styles.typePill}>
          <Text style={styles.typeText}>{getEventTypeLabel(event.event_type)}</Text>
        </View>
      </View>

      <Pressable
        style={styles.directionsButton}
        onPress={() => void openVenueDirections(event.venue)}
      >
        <Text style={styles.directionsText}>Get directions</Text>
      </Pressable>

      <VenueTrustFooter meta={trustMeta} />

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
    gap: spacing.md,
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
  scheduleBlock: {
    gap: spacing.sm,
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
  main: {
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 22,
    fontWeight: '700',
    color: colors.dark,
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
  meta: {
    gap: spacing.sm,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  address: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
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
  directionsButton: {
    backgroundColor: colors.secondary,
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
