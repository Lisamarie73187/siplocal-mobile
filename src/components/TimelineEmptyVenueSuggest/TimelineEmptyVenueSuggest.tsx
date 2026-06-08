import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface TimelineEmptyVenueSuggestProps {
  citySlug: string
  hasActiveFilters: boolean
  onClearFilters?: () => void
  onSuggestVenuePress?: () => void
}

export function TimelineEmptyVenueSuggest({
  citySlug,
  hasActiveFilters,
  onClearFilters,
  onSuggestVenuePress,
}: TimelineEmptyVenueSuggestProps) {
  const [sheetOpen, setSheetOpen] = useState(false)

  const handleSuggestPress = (): void => {
    if (onSuggestVenuePress) {
      onSuggestVenuePress()
      return
    }
    setSheetOpen(true)
  }

  return (
    <>
      <View style={styles.container}>
        <Text style={styles.emoji} accessibilityElementsHidden>
          🌅
        </Text>
        <Text style={styles.title}>Looks like this neighborhood is off the clock</Text>
        {hasActiveFilters ? (
          <Text style={styles.hint}>Try clearing some filters.</Text>
        ) : null}
        {hasActiveFilters && onClearFilters ? (
          <Pressable style={styles.clearButton} onPress={onClearFilters}>
            <Text style={styles.clearButtonText}>Clear filters</Text>
          </Pressable>
        ) : null}

        <View style={styles.suggestSection}>
          <Text style={styles.suggestPrompt}>
            <Text style={styles.suggestPromptBold}>Did we miss a good one?</Text>
            {'\n'}Throw us a lifeline. Add the spot and earn an unofficial neighborhood hero
            status.
          </Text>
          <Pressable onPress={handleSuggestPress} accessibilityRole="button">
            <Text style={styles.suggestLink}>Let us know</Text>
          </Pressable>
        </View>
      </View>

      {onSuggestVenuePress ? null : (
        <SuggestVenueSheet
          citySlug={citySlug}
          visible={sheetOpen}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
    padding: spacing.xxl,
    alignItems: 'center',
  },
  emoji: {
    fontSize: 32,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    marginTop: spacing.sm,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  clearButton: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    minHeight: 44,
    justifyContent: 'center',
  },
  clearButtonText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  suggestSection: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: `${colors.border}99`,
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  suggestPrompt: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  suggestPromptBold: {
    fontFamily: fonts.body,
    fontWeight: '700',
    color: colors.dark,
  },
  suggestLink: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    textDecorationLine: 'underline',
  },
})
