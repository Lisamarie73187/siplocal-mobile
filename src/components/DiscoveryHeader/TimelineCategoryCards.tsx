import { useCallback, useRef, useState } from 'react'
import { ChevronRight, Clock, Flame } from 'lucide-react-native'
import { Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'

import type { StatusFilter } from '@/hooks/useDiscoveryFilters'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import type { TimelineCategoryCounts } from '@/utils/discoveryFilters'

export interface TimelineCategoryCardsProps {
  counts: TimelineCategoryCounts
  statusFilters: StatusFilter[]
  onToggleStatus: (status: StatusFilter) => void
}

type CategoryId = 'happening_now' | 'starting_soon' | 'later_today'

interface CategoryConfig {
  id: CategoryId
  title: string
  icon: typeof Flame
  iconColor: string
}

const CATEGORIES: CategoryConfig[] = [
  { id: 'happening_now', title: 'Happening Now', icon: Flame, iconColor: colors.primary },
  { id: 'starting_soon', title: 'Starting Soon', icon: Clock, iconColor: colors.secondary },
  { id: 'later_today', title: 'Later Today', icon: Clock, iconColor: colors.dustyMauve },
]

const SCROLL_FADE_WIDTH = 36

function venueLabel(count: number): string {
  return count === 1 ? '1 venue' : `${count} venues`
}

export function TimelineCategoryCards({
  counts,
  statusFilters,
  onToggleStatus,
}: TimelineCategoryCardsProps) {
  const contentWidthRef = useRef(0)
  const layoutWidthRef = useRef(0)
  const [showScrollHint, setShowScrollHint] = useState(false)

  const updateScrollHint = useCallback((offsetX = 0): void => {
    const canScroll = contentWidthRef.current > layoutWidthRef.current + 4
    const atEnd = offsetX + layoutWidthRef.current >= contentWidthRef.current - 8
    setShowScrollHint(canScroll && !atEnd)
  }, [])

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
      updateScrollHint(event.nativeEvent.contentOffset.x)
    },
    [updateScrollHint],
  )

  const handleContentSizeChange = useCallback(
    (width: number): void => {
      contentWidthRef.current = width
      updateScrollHint()
    },
    [updateScrollHint],
  )

  const handleLayout = useCallback(
    (width: number): void => {
      layoutWidthRef.current = width
      updateScrollHint()
    },
    [updateScrollHint],
  )

  const countById: Record<CategoryId, number> = {
    happening_now: counts.happeningNow,
    starting_soon: counts.startingSoon,
    later_today: counts.laterToday,
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={handleScroll}
        onContentSizeChange={handleContentSizeChange}
        onLayout={(event) => handleLayout(event.nativeEvent.layout.width)}
        contentContainerStyle={styles.row}
      >
        {CATEGORIES.map((category) => {
          const Icon = category.icon
          const active = statusFilters.includes(category.id)
          const count = countById[category.id]

          return (
            <Pressable
              key={category.id}
              onPress={() => onToggleStatus(category.id)}
              style={[styles.card, active && styles.cardActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${category.title}, ${venueLabel(count)}`}
            >
              <Icon size={18} color={category.iconColor} strokeWidth={2} />
              <View style={styles.textBlock}>
                <Text style={styles.title} numberOfLines={1}>
                  {category.title}
                </Text>
                <Text style={styles.subtitle}>{venueLabel(count)}</Text>
              </View>
              <ChevronRight size={16} color={colors.mutedForeground} strokeWidth={2} />
            </Pressable>
          )
        })}
      </ScrollView>

      {showScrollHint ? (
        <View style={styles.scrollHint} pointerEvents="none">
          <Svg width={SCROLL_FADE_WIDTH} height="100%">
            <Defs>
              <LinearGradient id="categoryScrollFade" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.background} stopOpacity="0" />
                <Stop offset="1" stopColor={colors.background} stopOpacity="1" />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#categoryScrollFade)" />
          </Svg>
          <View style={styles.scrollHintIcon}>
            <ChevronRight size={14} color={colors.mutedForeground} strokeWidth={2.5} />
          </View>
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: 2,
    paddingRight: spacing.xs,
  },
  scrollHint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: SCROLL_FADE_WIDTH,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingRight: 2,
  },
  scrollHintIcon: {
    position: 'absolute',
    right: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 148,
    minHeight: 56,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardActive: {
    borderColor: `${colors.primary}50`,
    backgroundColor: `${colors.primary}08`,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '500',
    color: colors.mutedForeground,
  },
})
