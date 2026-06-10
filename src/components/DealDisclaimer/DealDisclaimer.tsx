import { StyleSheet, Text, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, spacing } from '@/theme/tokens'

export function DealDisclaimer() {
  const { colors } = useTheme()
  return (
    <View style={[styles.container, { borderTopColor: colors.border }]}>
      <Text style={[styles.text, { color: colors.mutedForeground }]}>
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
    paddingTop: spacing.sm,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 16,
  },
})
