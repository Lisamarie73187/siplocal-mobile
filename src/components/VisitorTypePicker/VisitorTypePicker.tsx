import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { ProfileVisitorType } from '@/lib/profileApi'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface VisitorTypePickerProps {
  value: ProfileVisitorType | null
  onChange: (value: ProfileVisitorType) => void
}

const OPTIONS: Array<{ value: ProfileVisitorType; label: string; description: string }> = [
  { value: 'local', label: 'Local', description: 'I live here' },
  { value: 'visiting', label: 'Tourist', description: 'I am visiting' },
]

export function VisitorTypePicker({ value, onChange }: VisitorTypePickerProps) {
  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = value === option.value
        return (
          <Pressable
            key={option.value}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
            <Text style={[styles.description, selected && styles.descriptionSelected]}>
              {option.description}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  option: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    padding: spacing.md,
    minHeight: 72,
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: '#FFF1EE',
  },
  label: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
  },
  labelSelected: {
    color: colors.primary,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
  },
  descriptionSelected: {
    color: colors.deepPlum,
  },
})
