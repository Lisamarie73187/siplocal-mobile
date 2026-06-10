import { StyleSheet, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { radius, spacing } from '@/theme/tokens'

export function TimelineSkeleton() {
  const { colors } = useTheme()
  return (
    <View style={styles.container}>
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.line, styles.lineWide, { backgroundColor: colors.muted }]} />
          <View style={[styles.line, styles.lineMid, { backgroundColor: colors.muted }]} />
          <View style={[styles.line, { backgroundColor: colors.muted }]} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
    width: '100%',
  },
  card: {
    width: '100%',
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  line: {
    height: 10,
    borderRadius: 4,
    width: '40%',
  },
  lineWide: {
    width: '70%',
  },
  lineMid: {
    width: '55%',
  },
})
