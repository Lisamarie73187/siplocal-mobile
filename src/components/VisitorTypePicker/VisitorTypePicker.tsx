import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import type { ProfileVisitorType } from '@/lib/profileApi'
import { fonts, radius, spacing } from '@/theme/tokens'

export interface VisitorTypePickerProps {
  value: ProfileVisitorType | null
  onChange: (value: ProfileVisitorType) => void
}

const OPTIONS: Array<{ value: ProfileVisitorType; label: string; description: string }> = [
  { value: 'local', label: 'Local', description: 'I live here' },
  { value: 'visiting', label: 'Tourist', description: 'I am visiting' },
]

export function VisitorTypePicker({ value, onChange }: VisitorTypePickerProps) {
  const { colors } = useTheme()

  return (
    <View style={styles.row}>
      {OPTIONS.map((option) => {
        const selected = value === option.value
        return (
          <Pressable
            key={option.value}
            style={[
              styles.option,
              { borderColor: colors.border, backgroundColor: colors.card },
              selected && { borderColor: colors.primary, backgroundColor: `${colors.primary}1A` },
            ]}
            onPress={() => onChange(option.value)}
          >
            <Text
              style={[styles.label, { color: colors.dark }, selected && { color: colors.primary }]}
            >
              {option.label}
            </Text>
            <Text
              style={[
                styles.description,
                { color: colors.mutedForeground },
                selected && { color: colors.deepPlum },
              ]}
            >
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
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 72,
    justifyContent: 'center',
  },
  label: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: spacing.xs,
  },
})
