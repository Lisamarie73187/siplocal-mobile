import { StyleSheet, Text, View } from 'react-native'

import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface MapEmptyStateProps {
  hasActiveFilters: boolean
}

export function MapEmptyState({ hasActiveFilters }: MapEmptyStateProps) {
  return (
    <View style={styles.container} accessibilityRole="text">
      <Text style={styles.emoji} accessibilityElementsHidden>
        🦗
      </Text>
      <Text style={styles.title}>It&apos;s quiet around here right now</Text>
      <Text style={styles.hint}>
        No happy hours happening or coming up soon in this area. Try a different day and time
        {hasActiveFilters ? ', or loosen up your filters' : ''}.
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    maxWidth: 280,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  emoji: {
    fontSize: 28,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
    textAlign: 'center',
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 18,
  },
})
