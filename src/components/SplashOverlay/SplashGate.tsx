import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { SplashOverlay } from './SplashOverlay'

interface SplashGateProps {
  visible: boolean
  onHidden: () => void
}

export function SplashGate({ visible, onHidden }: SplashGateProps) {
  const opacity = useSharedValue(1)

  useEffect(() => {
    if (visible) {
      opacity.value = 1
      return
    }

    opacity.value = withTiming(0, { duration: 280 }, (finished) => {
      if (finished) {
        runOnJS(onHidden)()
      }
    })
  }, [visible, onHidden, opacity])

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  return (
    <View style={styles.host} pointerEvents="box-none">
      <Animated.View pointerEvents={visible ? 'auto' : 'none'} style={[styles.gate, animatedStyle]}>
        <SplashOverlay />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  host: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
  },
  gate: {
    ...StyleSheet.absoluteFillObject,
  },
})
