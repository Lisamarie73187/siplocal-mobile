import { Image, StyleSheet, View } from 'react-native'

import { colors } from '@/theme/tokens'

const splashImage = require('../../../assets/splash.png')

export function SplashOverlay() {
  return (
    <View style={styles.container}>
      <Image source={splashImage} style={styles.image} resizeMode="cover" />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
    zIndex: 100,
  },
  image: {
    width: '100%',
    height: '100%',
  },
})
