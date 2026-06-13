import { X } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewToken,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { fonts, radius, spacing } from '@/theme/tokens'

export interface MenuPhotoLightboxProps {
  visible: boolean
  imageUrls: string[]
  initialIndex: number
  onClose: () => void
}

interface MenuPhotoLightboxPageProps {
  imageUrl: string
  active: boolean
}

const MIN_SCALE = 1
const MAX_SCALE = 4
const screenWidth = Dimensions.get('window').width

function MenuPhotoLightboxPage({ imageUrl, active }: MenuPhotoLightboxPageProps) {
  const scale = useSharedValue(1)
  const savedScale = useSharedValue(1)
  const translateX = useSharedValue(0)
  const translateY = useSharedValue(0)
  const savedTranslateX = useSharedValue(0)
  const savedTranslateY = useSharedValue(0)
  const [isZoomed, setIsZoomed] = useState(false)

  useEffect(() => {
    if (!active) {
      scale.value = withTiming(1)
      savedScale.value = 1
      translateX.value = withTiming(0)
      translateY.value = withTiming(0)
      savedTranslateX.value = 0
      savedTranslateY.value = 0
      setIsZoomed(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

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
      runOnJS(setIsZoomed)(scale.value > MIN_SCALE)
    })

  const panGesture = Gesture.Pan()
    .enabled(isZoomed)
    .onUpdate((event) => {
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
        runOnJS(setIsZoomed)(false)
      } else {
        scale.value = withTiming(2)
        savedScale.value = 2
        runOnJS(setIsZoomed)(true)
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

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={styles.lightboxImageWrap}>
        <Animated.Image
          source={{ uri: imageUrl }}
          style={[styles.lightboxImage, animatedImageStyle]}
          resizeMode="contain"
        />
      </Animated.View>
    </GestureDetector>
  )
}

export function MenuPhotoLightbox({ visible, imageUrls, initialIndex, onClose }: MenuPhotoLightboxProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)

  useEffect(() => {
    if (visible) {
      setActiveIndex(initialIndex)
    }
  }, [visible, initialIndex])

  const handleViewableItemsChanged = ({ viewableItems }: { viewableItems: ViewToken[] }): void => {
    const firstVisible = viewableItems[0]
    if (firstVisible?.index != null) {
      setActiveIndex(firstVisible.index)
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.lightboxBackdrop}>
        {visible && (
          <FlatList
            data={imageUrls}
            keyExtractor={(url, index) => `${url}-${index}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={initialIndex}
            getItemLayout={(_, index) => ({ length: screenWidth, offset: screenWidth * index, index })}
            onViewableItemsChanged={handleViewableItemsChanged}
            viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
            renderItem={({ item, index }) => (
              <View style={styles.page}>
                <MenuPhotoLightboxPage imageUrl={item} active={index === activeIndex} />
              </View>
            )}
          />
        )}
        {imageUrls.length > 1 && (
          <Text style={styles.pageIndicator}>
            {activeIndex + 1} / {imageUrls.length}
          </Text>
        )}
        <Pressable
          style={styles.closeButton}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close"
          hitSlop={8}
        >
          <X size={20} color="#FFFFFF" strokeWidth={2.5} />
        </Pressable>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
  },
  page: {
    width: screenWidth,
    height: '100%',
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
  pageIndicator: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    color: '#FFFFFF',
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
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
