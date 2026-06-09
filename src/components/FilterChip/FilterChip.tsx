import type { LucideIcon } from 'lucide-react-native'
import { Pressable, StyleSheet, Text } from 'react-native'

import { colors, fonts, radius } from '@/theme/tokens'

export interface FilterChipProps {
  label: string
  emoji?: string
  icon?: LucideIcon
  active?: boolean
  onPress: () => void
}

export function FilterChip({ label, emoji, icon: Icon, active, onPress }: FilterChipProps) {
  const iconColor = active ? '#FFFFFF' : colors.dark
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      {Icon ? <Icon size={13} color={iconColor} strokeWidth={2.5} /> : emoji ? <Text style={styles.emoji}>{emoji}</Text> : null}
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: 44,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  emoji: {
    fontSize: 14,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },
  labelActive: {
    color: '#FFFFFF',
  },
})
