import { StyleSheet, View } from 'react-native'

import { colors, radius, spacing } from '@/theme/tokens'

export function TimelineSkeleton() {
  return (
    <View style={styles.container}>
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} style={styles.card}>
          <View style={[styles.line, styles.lineWide]} />
          <View style={[styles.line, styles.lineMid]} />
          <View style={styles.line} />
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  line: {
    height: 10,
    borderRadius: 4,
    backgroundColor: colors.muted,
    width: '40%',
  },
  lineWide: {
    width: '70%',
  },
  lineMid: {
    width: '55%',
  },
})
