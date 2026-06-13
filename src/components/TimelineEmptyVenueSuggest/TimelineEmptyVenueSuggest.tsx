import { useState } from 'react'
import { ArrowRight } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { CommunitySuggestIcon } from '@/components/icons/CommunitySuggestIcon'
import { SuggestVenueSheet } from '@/components/SuggestVenueSheet/SuggestVenueSheet'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'
import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'

export interface TimelineEmptyVenueSuggestProps {
  citySlug: string
  hasActiveFilters: boolean
  hasCity: boolean
  contentType?: DiscoveryContentType
  onClearFilters?: () => void
  onSuggestVenuePress?: () => void
}

export function TimelineEmptyVenueSuggest({
  citySlug,
  hasActiveFilters,
  hasCity,
  contentType = 'happy_hours',
  onClearFilters,
  onSuggestVenuePress,
}: TimelineEmptyVenueSuggestProps) {
  const { colors } = useTheme()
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
        <View style={[styles.filterHintCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.filterHintText, { color: colors.mutedForeground }]}>
            Looks like your filters are doing their job a little too well.
          </Text>
          {onClearFilters ? (
            <Pressable
              style={[styles.clearButton, { backgroundColor: colors.primary }]}
              onPress={onClearFilters}
              accessibilityRole="button"
            >
              <Text style={styles.clearButtonText}>Clear filters</Text>
            </Pressable>
          ) : null}
        </View>
      ) : !hasCity ? (
        <View style={[styles.filterHintCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.filterHintText, { color: colors.mutedForeground }]}>
            We haven&apos;t made it to your city yet! Hang tight, we&apos;re working on it. Check back soon for
            happy hours near you.
          </Text>
        </View>
      ) : contentType === 'events' ? (
        <View style={[styles.filterHintCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.filterHintText, { color: colors.mutedForeground }]}>
            Looks like the neighborhood is quiet right now. Try changing the day to see what else is happening.
          </Text>
        </View>
      ) : null}

      <View style={[styles.card, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}50` }]}>
        <View style={styles.cardRow}>
          <CommunitySuggestIcon size={90} />
          <View style={styles.body}>
            <Text style={[styles.title, { color: colors.dark }]}>Did we miss something?</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Let us know and earn unofficial local hero status.
            </Text>
            <Pressable
              style={[styles.cta, { backgroundColor: colors.primary }]}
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
    borderWidth: 1,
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
    textAlign: 'center',
    width: '70%',
  },
  clearButton: {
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
    borderWidth: 1.5,
    borderStyle: 'dashed',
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
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 3,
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
