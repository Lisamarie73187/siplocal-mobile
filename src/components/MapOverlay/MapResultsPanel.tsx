import { useEffect, useRef, useState } from 'react'
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'

import { EventTimelineCard } from '@/components/EventTimelineCard/EventTimelineCard'
import { MapEventDetailCard } from '@/components/MapOverlay/MapEventDetailCard'
import { MapVenueDetailCard } from '@/components/MapOverlay/MapVenueDetailCard'
import { VenueTimelineCard } from '@/components/VenueTimelineCard/VenueTimelineCard'
import type { DiscoveryContentType, ViewDayFilter } from '@/hooks/useDiscoveryFilters'
import type { TimelineEventEntry } from '@/hooks/useEventTimeline'
import type { TimelineVenueEntry } from '@/hooks/useHappyHourTimeline'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

const SCREEN_HEIGHT = Dimensions.get('window').height
const COLLAPSED_HEIGHT = 132
const EXPANDED_RATIO = 0.65
const HALF_RATIO = 0.5
const SCROLL_EXPAND_THRESHOLD = 24
const PULL_DOWN_COLLAPSE_THRESHOLD = -80

export interface MapResultsPanelProps {
  contentType: DiscoveryContentType
  venueEntries: TimelineVenueEntry[]
  eventEntries: TimelineEventEntry[]
  selectedVenueId: string | null
  selectedEntry?: TimelineVenueEntry | null
  selectedEventEntry?: TimelineEventEntry | null
  viewDay: ViewDayFilter
  isLiveDay: boolean
  hasUserLocation: boolean
  expanded?: boolean
  onSelectVenue: (venueId: string) => void
  onSelectEvent: (eventId: string, venueId: string) => void
  onHeightChange?: (height: number) => void
  onDismissSelection?: () => void
}

export function MapResultsPanel({
  contentType,
  venueEntries,
  eventEntries,
  selectedVenueId,
  selectedEntry,
  selectedEventEntry,
  viewDay,
  isLiveDay,
  hasUserLocation,
  expanded = false,
  onSelectVenue,
  onSelectEvent,
  onHeightChange,
  onDismissSelection,
}: MapResultsPanelProps) {
  const { colors } = useTheme()
  const scrollViewRef = useRef<ScrollView>(null)
  const isEvents = contentType === 'events'
  const count = isEvents ? eventEntries.length : venueEntries.length
  const countLabel = isEvents
    ? count === 1
      ? 'event'
      : 'events'
    : count === 1
      ? 'spot'
      : 'spots'
  const isSingleVenue = selectedEntry != null || selectedEventEntry != null

  const expandedHeight = SCREEN_HEIGHT * EXPANDED_RATIO
  const halfOffset = expandedHeight * (1 - HALF_RATIO / EXPANDED_RATIO)
  const collapsedOffset = expandedHeight - COLLAPSED_HEIGHT
  const peekOffset = collapsedOffset
  const translateY = useSharedValue(halfOffset)
  const dragStartY = useSharedValue(0)
  const scrollY = useSharedValue(0)
  const isExpanded = expanded && !isSingleVenue
  const [panelFullyOpen, setPanelFullyOpen] = useState(false)

  useEffect(() => {
    onHeightChange?.(COLLAPSED_HEIGHT)
  }, [onHeightChange])

  useEffect(() => {
    const target = isSingleVenue ? peekOffset : isExpanded ? 0 : halfOffset
    translateY.value = withTiming(target, { duration: 220 })
  }, [isExpanded, isSingleVenue, halfOffset, peekOffset, translateY])

  useAnimatedReaction(
    () => translateY.value === 0,
    (fullyOpen, previous) => {
      if (fullyOpen !== previous) {
        runOnJS(setPanelFullyOpen)(fullyOpen)
      }
    },
    [translateY],
  )

  useEffect(() => {
    if (isSingleVenue) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false })
    }
  }, [isSingleVenue, selectedEntry, selectedEventEntry])

  useEffect(() => {
    if (isSingleVenue && !panelFullyOpen) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: false })
    }
  }, [isSingleVenue, panelFullyOpen])

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      dragStartY.value = translateY.value
    })
    .onUpdate((event) => {
      if (scrollY.value > 0 && event.translationY < 0) {
        return
      }
      const next = dragStartY.value + event.translationY
      translateY.value = Math.min(collapsedOffset, Math.max(0, next))
    })
    .onEnd((event) => {
      const current = translateY.value
      const restOffset = isSingleVenue ? peekOffset : halfOffset

      let target: number
      if (event.velocityY < -700) {
        target = 0
      } else if (event.velocityY > 700) {
        target = current > restOffset / 2 ? collapsedOffset : restOffset
      } else if (current < restOffset / 2) {
        target = 0
      } else if (current < (restOffset + collapsedOffset) / 2) {
        target = restOffset
      } else {
        target = collapsedOffset
      }
      translateY.value = withTiming(target, { duration: 220 })
    })

  const handleScroll = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    const offsetY = event.nativeEvent.contentOffset.y
    scrollY.value = offsetY
    const restOffset = isSingleVenue ? peekOffset : halfOffset
    if (offsetY > SCROLL_EXPAND_THRESHOLD && translateY.value > 0) {
      translateY.value = withTiming(0, { duration: 220 })
    } else if (offsetY < PULL_DOWN_COLLAPSE_THRESHOLD) {
      if (translateY.value === 0) {
        translateY.value = withTiming(restOffset, { duration: 220 })
      } else if (translateY.value === restOffset) {
        translateY.value = withTiming(collapsedOffset, { duration: 220 })
      }
    }
  }

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    height: expandedHeight,
  }))

  if (count === 0 && !isSingleVenue) return null

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.container,
          { backgroundColor: isSingleVenue ? colors.card : colors.background, borderColor: colors.border },
          panelStyle,
        ]}
      >
        <View style={styles.handleRow}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
        </View>
        {isSingleVenue ? null : (
          <View style={styles.header}>
            <Text style={[styles.countText, { color: colors.mutedForeground }]}>
              {count} {countLabel}
            </Text>
          </View>
        )}
        <ScrollView
          ref={scrollViewRef}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!isSingleVenue || panelFullyOpen}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          {selectedEventEntry ? (
            <View style={styles.detailContent}>
              <MapEventDetailCard
                event={selectedEventEntry.event}
                viewDay={viewDay}
                distanceLabel={hasUserLocation ? selectedEventEntry.distanceLabel : undefined}
                onClose={() => onDismissSelection?.()}
              />
            </View>
          ) : selectedEntry ? (
            <View style={styles.detailContent}>
              <MapVenueDetailCard
                venue={selectedEntry.venue}
                viewDay={viewDay}
                distanceLabel={hasUserLocation ? selectedEntry.distanceLabel : undefined}
                onClose={() => onDismissSelection?.()}
              />
            </View>
          ) : isEvents ? (
            eventEntries.map((entry) => (
              <EventTimelineCard
                key={entry.event.id}
                entry={entry}
                selected={entry.event.venue.id === selectedVenueId}
                style={styles.cardNoRadius}
                onSelect={() => onSelectEvent(entry.event.id, entry.event.venue.id)}
              />
            ))
          ) : (
            venueEntries.map((entry) => (
              <VenueTimelineCard
                key={entry.venue.id}
                entry={entry}
                selected={entry.venue.id === selectedVenueId}
                isLiveDay={isLiveDay}
                hasUserLocation={hasUserLocation}
                style={styles.cardNoRadius}
                onSelect={() => onSelectVenue(entry.venue.id)}
              />
            ))
          )}
        </ScrollView>
      </Animated.View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.full,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  countText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  cardNoRadius: {
    borderRadius: 0,
    borderWidth: 0,
  },
  detailContent: {
    paddingHorizontal: spacing.lg,
  },
})
