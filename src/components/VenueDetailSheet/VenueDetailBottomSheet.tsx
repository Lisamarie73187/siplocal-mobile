import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import type { ReactNode } from 'react'
import { useState } from 'react'

import { useTheme } from '@/hooks/useTheme'
import { radius, spacing } from '@/theme/tokens'

import { VenueDetailSheetScrollContext } from './VenueDetailSheetScrollContext'

const SHEET_HEIGHT_RATIO = 0.96
const SHEET_TOP_OFFSET = 56

export interface VenueDetailBottomSheetProps {
  onClose: () => void
  children: ReactNode
}

export function VenueDetailBottomSheet({ onClose, children }: VenueDetailBottomSheetProps) {
  const { colors } = useTheme()
  const [sheetHeight, setSheetHeight] = useState<number | null>(null)
  const translateY = useSharedValue(0)
  const hiddenOffset = useSharedValue(0)
  const scrollY = useSharedValue(0)
  const dragStartY = useSharedValue(0)
  const gestureStartScrollY = useSharedValue(0)
  const nativeScrollGesture = Gesture.Native()

  const openSheet = (height: number): void => {
    hiddenOffset.value = height
    scrollY.value = 0
    translateY.value = height
    translateY.value = withTiming(0, { duration: 320 })
  }

  const dismiss = (): void => {
    translateY.value = withTiming(hiddenOffset.value, { duration: 240 }, (finished) => {
      if (finished) {
        runOnJS(onClose)()
      }
    })
  }

  const handleContainerLayout = (event: LayoutChangeEvent): void => {
    const containerHeight = event.nativeEvent.layout.height
    const nextHeight = Math.max(280, containerHeight * SHEET_HEIGHT_RATIO - SHEET_TOP_OFFSET)

    if (sheetHeight === nextHeight) {
      return
    }

    setSheetHeight(nextHeight)
    openSheet(nextHeight)
  }

  const finishDrag = (translationY: number, velocityY: number): void => {
    'worklet'
    const closeDistance = hiddenOffset.value * 0.4
    const shouldClose = translationY > closeDistance || velocityY > 1200
    if (shouldClose) {
      runOnJS(dismiss)()
      return
    }
    translateY.value = withTiming(0, { duration: 200 })
  }

  const createPanGesture = (requireScrollTop: boolean): ReturnType<typeof Gesture.Pan> => {
    const gesture = Gesture.Pan()
      .onBegin(() => {
        dragStartY.value = translateY.value
        gestureStartScrollY.value = scrollY.value
      })
      .onUpdate((event) => {
        if (requireScrollTop && (gestureStartScrollY.value > 0 || scrollY.value > 0) && event.translationY > 0) {
          return
        }
        if (event.translationY <= 0) {
          return
        }
        translateY.value = Math.min(hiddenOffset.value, dragStartY.value + event.translationY)
      })
      .onEnd((event) => {
        if (requireScrollTop && gestureStartScrollY.value > 0) {
          translateY.value = withTiming(0, { duration: 200 })
          return
        }
        finishDrag(event.translationY, event.velocityY)
      })

    if (requireScrollTop) {
      gesture.activeOffsetY(10).failOffsetY(-10)
    }

    return gesture
  }

  const handlePanGesture = createPanGesture(false)
  const sheetPanGesture = createPanGesture(true).simultaneousWithExternalGesture(
    nativeScrollGesture,
  )

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))

  return (
    <VenueDetailSheetScrollContext.Provider value={{ scrollY, nativeScrollGesture }}>
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="box-none"
        onLayout={handleContainerLayout}
      >
        <Pressable style={styles.backdrop} onPress={dismiss} />

        {sheetHeight ? (
          <GestureDetector gesture={sheetPanGesture}>
            <Animated.View
              style={[styles.sheet, { height: sheetHeight, backgroundColor: colors.card }, sheetStyle]}
            >
              <GestureDetector gesture={handlePanGesture}>
                <View style={styles.handleRow}>
                  <View style={[styles.handle, { backgroundColor: colors.border }]} />
                </View>
              </GestureDetector>
              <View style={styles.content}>{children}</View>
            </Animated.View>
          </GestureDetector>
        ) : null}
      </View>
    </VenueDetailSheetScrollContext.Provider>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.35)',
    zIndex: 30,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    zIndex: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
    overflow: 'hidden',
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    minHeight: 28,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: radius.full,
  },
  content: {
    flex: 1,
  },
})
