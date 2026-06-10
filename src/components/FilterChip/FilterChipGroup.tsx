import { StyleSheet, Text, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, spacing } from '@/theme/tokens'

import { FilterChip } from './FilterChip'
import type { FilterOption } from './filterConfig'

export interface FilterChipGroupProps<T extends string> {
  label: string
  options: FilterOption<T>[]
  activeValues: T[]
  onToggle: (value: T) => void
}

export function FilterChipGroup<T extends string>({
  label,
  options,
  activeValues,
  onToggle,
}: FilterChipGroupProps<T>) {
  const { colors } = useTheme()
  return (
    <View style={styles.group}>
      <Text style={[styles.groupLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map((option) => (
          <FilterChip
            key={option.id}
            label={option.label}
            emoji={option.emoji}
            icon={option.icon}
            active={activeValues.includes(option.id)}
            onPress={() => onToggle(option.id)}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.sm,
  },
  groupLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
})
