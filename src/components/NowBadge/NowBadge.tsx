import { StyleSheet, Text, View } from 'react-native'
import LinearGradient from 'react-native-linear-gradient'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius } from '@/theme/tokens'

export interface NowBadgeProps {
  label?: string
  size?: 'sm' | 'lg'
}

export function NowBadge({ label = 'Now', size = 'sm' }: NowBadgeProps) {
  const { colors } = useTheme()
  const isLarge = size === 'lg'
  return (
    <LinearGradient
      colors={[colors.primary, colors.goldenPeach]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={[styles.gradient, { shadowColor: colors.primary }]}
    >
      <View style={[styles.inner, isLarge && styles.innerLarge]}>
        <View style={[styles.dot, isLarge && styles.dotLarge]} />
        <Text style={[styles.text, isLarge && styles.textLarge]}>{label}</Text>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  gradient: {
    alignSelf: 'flex-start',
    borderRadius: radius.full,
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 3,
    elevation: 2,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  innerLarge: {
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  dotLarge: {
    width: 7,
    height: 7,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  textLarge: {
    fontSize: 14,
    letterSpacing: 0.6,
  },
})
