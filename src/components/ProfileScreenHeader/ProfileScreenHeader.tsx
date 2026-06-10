import { StyleSheet, Text } from 'react-native'

import { colors, fonts, spacing } from '@/theme/tokens'

export function ProfileScreenHeader() {
  return (
    <>
      <Text style={styles.logo}>Golden Hour</Text>
      <Text style={styles.tagline}>Find your happy hour in Bend, OR</Text>
    </>
  )
}

const styles = StyleSheet.create({
  logo: {
    fontFamily: fonts.heading,
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
  },
  tagline: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.mutedForeground,
    marginTop: spacing.sm,
    marginBottom: spacing.xxl,
  },
})
