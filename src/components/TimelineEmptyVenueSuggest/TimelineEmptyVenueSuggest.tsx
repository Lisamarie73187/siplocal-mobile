import { useState } from 'react'
import { ArrowRight } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { CommunitySuggestIcon } from '@/components/icons/CommunitySuggestIcon'
import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'

export interface TimelineEmptyVenueSuggestProps {
  citySlug: string
  hasActiveFilters: boolean
  contentType?: DiscoveryContentType
  onClearFilters?: () => void
  onSuggestVenuePress?: () => void
}

export function TimelineEmptyVenueSuggest({
  citySlug,
  hasActiveFilters,
  contentType = 'happy_hours',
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
      {hasActiveFilters ? (
        <View style={styles.filterHintCard}>
          <Text style={styles.filterHintText}>
            Looks like your filters are doing their job a little too well.
          </Text>
          {onClearFilters ? (
            <Pressable style={styles.clearButton} onPress={onClearFilters} accessibilityRole="button">
              <Text style={styles.clearButtonText}>Clear filters</Text>
            </Pressable>
          ) : null}
        </View>
      ) : contentType === 'events' ? (
        <View style={styles.filterHintCard}>
          <Text style={styles.filterHintText}>
            Looks like the neighborhood is quiet right now. Try changing the day to see what else is happening.
          </Text>
        </View>
      ) : null}

      <View style={styles.card}>
        <View style={styles.cardRow}>
          <CommunitySuggestIcon size={90} />
          <View style={styles.body}>
            <Text style={styles.title}>Did we miss something?</Text>
            <Text style={styles.subtitle}>
              Let us know and earn unofficial local hero status.
            </Text>
            <Pressable
              style={styles.cta}
              onPress={handleSuggestPress}
              accessibilityRole="button"
              accessibilityLabel="Tell us about a happy hour or event"
            >
              <Text style={styles.ctaText}>Tell Us About It</Text>
              <ArrowRight size={11} color="#FFFFFF" strokeWidth={2.5} />
            </Pressable>
          </View>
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
  filterHintCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterHintText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    width: '70%',
  },
  clearButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    minHeight: 36,
    justifyContent: 'center',
  },
  clearButtonText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: `${colors.primary}12`,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: `${colors.primary}50`,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 17,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.full,
    marginTop: spacing.sm,
  },
  ctaText: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
})
