import { StyleSheet, Text, View } from 'react-native'

import { colors, fonts, radius, spacing } from '@/theme/tokens'

interface LegendItem {
  id: 'happening_now' | 'starting_soon' | 'later_tonight'
  label: string
  dotColor: string
}

const LEGEND_ITEMS: LegendItem[] = [
  { id: 'happening_now', label: 'Happening Now', dotColor: colors.mapHappeningNow },
  { id: 'starting_soon', label: 'Starting Soon', dotColor: colors.mapStartingSoon },
  { id: 'later_tonight', label: 'Later Tonight', dotColor: colors.mapLaterTonight },
]

export interface MapLegendProps {
  vertical?: boolean
}

export function MapLegend({ vertical = false }: MapLegendProps) {
  return (
    <View
      style={[styles.bar, vertical && styles.barVertical]}
      accessibilityLabel="Map legend"
    >
      {LEGEND_ITEMS.map((item) => (
        <View key={item.id} style={styles.item}>
          <View style={[styles.dot, { backgroundColor: item.dotColor }]} />
          <Text style={styles.label} numberOfLines={1}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  barVertical: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    borderRadius: radius.lg,
    gap: spacing.xs,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  label: {
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '700',
    color: colors.dark,
  },
})
