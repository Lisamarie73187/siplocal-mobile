import { X } from 'lucide-react-native'
import { useState } from 'react'
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { useMenuPhotoUrl } from '@/hooks/useMenuPhotoUrl'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

export interface HappyHourMenuSectionProps {
  venueId: string
}

const MIN_SCALE = 1
const MAX_SCALE = 4

export function HappyHourMenuSection({ venueId }: HappyHourMenuSectionProps) {
  const { colors } = useTheme()
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const url = useMenuPhotoUrl(venueId)

  const scale = useSharedValue(1)
  const savedScale = useSharedValue(1)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const savedTranslateX = useSharedValue(0)
  const savedTranslateY = useSharedValue(0)

  const resetZoom = (): void => {
    scale.value = withTiming(1)
    savedScale.value = 1
    translateX.value = withTiming(0)
    translateY.value = withTiming(0)
    savedTranslateX.value = 0
    savedTranslateY.value = 0
  }

  const handleClose = (): void => {
    setLightboxOpen(false)
    resetZoom()
  }

  const pinchGesture = Gesture.Pinch()
    .onUpdate((event) => {
      const nextScale = savedScale.value * event.scale
      scale.value = Math.min(MAX_SCALE, Math.max(MIN_SCALE, nextScale))
    })
    .onEnd(() => {
      savedScale.value = scale.value
      if (scale.value === MIN_SCALE) {
        translateX.value = withTiming(0)
        translateY.value = withTiming(0)
        savedTranslateX.value = 0
        savedTranslateY.value = 0
      }
    })

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (scale.value === MIN_SCALE) return
      translateX.value = savedTranslateX.value + event.translationX
      translateY.value = savedTranslateY.value + event.translationY
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value
      savedTranslateY.value = translateY.value
    })

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > MIN_SCALE) {
        scale.value = withTiming(1)
        savedScale.value = 1
        translateX.value = withTiming(0)
        translateY.value = withTiming(0)
        savedTranslateX.value = 0
        savedTranslateY.value = 0
      } else {
        scale.value = withTiming(2)
        savedScale.value = 2
      }
    })

  const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture, doubleTapGesture)

  const animatedImageStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }))

  if (!url) return null

  return (
    <View style={[styles.section, { borderTopColor: colors.border }]}>
      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>HAPPY HOUR MENU</Text>
      <Pressable
        onPress={() => setLightboxOpen(true)}
        accessibilityRole="button"
        accessibilityLabel="View happy hour menu image"
      >
        <Image source={{ uri: url }} style={[styles.thumbnail, { backgroundColor: colors.muted }]} resizeMode="cover" />
      </Pressable>

      <Modal visible={lightboxOpen} transparent animationType="fade" onRequestClose={handleClose}>
        <View style={styles.lightboxBackdrop}>
          <GestureDetector gesture={composedGesture}>
            <Animated.View style={styles.lightboxImageWrap}>
              <Animated.Image
                source={{ uri: url }}
                style={[styles.lightboxImage, animatedImageStyle]}
                resizeMode="contain"
              />
            </Animated.View>
          </GestureDetector>
          <Pressable
            style={styles.closeButton}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
          >
            <X size={20} color="#FFFFFF" strokeWidth={2.5} />
          </Pressable>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    borderTopWidth: 1,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  sectionLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  thumbnail: {
    width: '100%',
    height: 200,
    borderRadius: radius.lg,
  },
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxImageWrap: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lightboxImage: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 52,
    right: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
