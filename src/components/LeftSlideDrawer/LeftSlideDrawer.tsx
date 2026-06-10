import { useEffect } from 'react'
import { Dimensions, Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import type { ReactNode } from 'react'
import { useTheme } from '@/hooks/useTheme'

const SCREEN_WIDTH = Dimensions.get('window').width
const DRAWER_WIDTH = SCREEN_WIDTH * 0.88

export interface LeftSlideDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  enabled?: boolean
}

export function LeftSlideDrawer({
  open,
  onOpenChange,
  children,
  enabled = true,
}: LeftSlideDrawerProps) {
  const { colors } = useTheme()
  const translateX = useSharedValue(open ? 0 : -DRAWER_WIDTH)

  const setOpen = (next: boolean): void => {
    onOpenChange(next)
  }

  const animateTo = (nextOpen: boolean): void => {
    translateX.value = withTiming(nextOpen ? 0 : -DRAWER_WIDTH, { duration: 280 })
    runOnJS(setOpen)(nextOpen)
  }

  useEffect(() => {
    translateX.value = withTiming(open ? 0 : -DRAWER_WIDTH, { duration: 280 })
  }, [open, translateX])

  const panGesture = Gesture.Pan()
    .enabled(enabled)
    .activeOffsetX([-20, 20])
    .onUpdate((event) => {
      if (!enabled) {
        return
      }
      const base = open ? 0 : -DRAWER_WIDTH
      const next = Math.min(0, Math.max(-DRAWER_WIDTH, base + event.translationX))
      translateX.value = next
    })
    .onEnd((event) => {
      if (!enabled) {
        return
      }
      const shouldOpen = event.translationX > 40 || (open && event.translationX > -40)
      translateX.value = withTiming(shouldOpen ? 0 : -DRAWER_WIDTH, { duration: 280 })
      runOnJS(setOpen)(shouldOpen)
    })

  const edgeGesture = Gesture.Pan()
    .enabled(enabled && !open)
    .activeOffsetX(10)
    .onUpdate((event) => {
      if (event.translationX > 0) {
        translateX.value = Math.min(0, -DRAWER_WIDTH + event.translationX)
      }
    })
    .onEnd((event) => {
      const shouldOpen = event.translationX > DRAWER_WIDTH * 0.25
      translateX.value = withTiming(shouldOpen ? 0 : -DRAWER_WIDTH, { duration: 280 })
      runOnJS(setOpen)(shouldOpen)
    })

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))

  const backdropStyle = useAnimatedStyle(() => {
    const progress = (translateX.value + DRAWER_WIDTH) / DRAWER_WIDTH
    return {
      opacity: progress * 0.4,
      pointerEvents: progress > 0 ? ('auto' as const) : ('none' as const),
    }
  })

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {!open ? (
        <GestureDetector gesture={edgeGesture}>
          <View style={styles.edgeSwipeZone} />
        </GestureDetector>
      ) : null}

      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => animateTo(false)} />
      </Animated.View>

      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[styles.drawer, { width: DRAWER_WIDTH, backgroundColor: colors.background }, drawerStyle]}
        >
          <View style={styles.drawerContent}>{children}</View>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  edgeSwipeZone: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 24,
    zIndex: 5,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
    zIndex: 10,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    zIndex: 20,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  drawerContent: {
    flex: 1,
  },
})
