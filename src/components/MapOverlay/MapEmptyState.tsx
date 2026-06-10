import { StyleSheet, Text, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

export interface MapEmptyStateProps {
  hasActiveFilters: boolean
}

export function MapEmptyState({ hasActiveFilters }: MapEmptyStateProps) {
  const { colors } = useTheme()
  return (
    <View
      style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}
      accessibilityRole="text"
    >
      <Text style={styles.emoji} accessibilityElementsHidden>
        🦗
      </Text>
      <Text style={[styles.title, { color: colors.dark }]}>It&apos;s quiet around here right now</Text>
      <Text style={[styles.hint, { color: colors.mutedForeground }]}>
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
    borderWidth: 1,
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
    textAlign: 'center',
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
})
