import { useState } from 'react'
import { ArrowRight } from 'lucide-react-native'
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
          <Text style={styles.suggestPromptBold}>Did we miss a spot?</Text>
          <Text style={styles.suggestPrompt}>
            Let us know about a happy hour or event and earn an unofficial neighborhood hero status.
          </Text>
          <Pressable style={styles.suggestButton} onPress={handleSuggestPress} accessibilityRole="button">
            <Text style={styles.suggestButtonText}>Share it</Text>
            <ArrowRight size={12} color="#FFFFFF" strokeWidth={2.5} />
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
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
    alignSelf: 'center',
  },
  clearButtonText: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  suggestSection: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: `${colors.border}99`,
    width: '100%',
  },
  suggestBody: {
    flex: 1,
    gap: 2,
  },
  suggestPromptBold: {
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: '700',
    color: colors.dark,
    textAlign: 'center',
  },
  suggestPrompt: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 17,
    textAlign: 'center',
  },
  suggestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 4,
    marginTop: spacing.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  suggestButtonText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  suggestLink: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    textDecorationLine: 'underline',
  },
})
