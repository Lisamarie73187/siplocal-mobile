import { StyleSheet, Text, View } from 'react-native'

import { colors, fonts, spacing } from '@/theme/tokens'

export function DealDisclaimer() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        🍹 Heads up — info may be incomplete or inaccurate. We pull from venue websites and the
        community, but some details can be tricky to track down. Call ahead to confirm, or live on
        the edge.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.mutedForeground,
    lineHeight: 16,
  },
})
