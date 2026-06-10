import type { LucideIcon } from 'lucide-react-native'
import { Pressable, StyleSheet, Text } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius } from '@/theme/tokens'

export interface FilterChipProps {
  label: string
  emoji?: string
  icon?: LucideIcon
  active?: boolean
  onPress: () => void
}

export function FilterChip({ label, emoji, icon: Icon, active, onPress }: FilterChipProps) {
  const { colors } = useTheme()
  const iconColor = active ? '#FFFFFF' : colors.dark
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: colors.border, backgroundColor: colors.card },
        active && { backgroundColor: colors.primary, borderColor: colors.primary },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      {Icon ? <Icon size={13} color={iconColor} strokeWidth={2.5} /> : emoji ? <Text style={styles.emoji}>{emoji}</Text> : null}
      <Text style={[styles.label, { color: colors.dark }, active && styles.labelActive]}>{label}</Text>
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
    minHeight: 44,
  },
  emoji: {
    fontSize: 14,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  labelActive: {
    color: '#FFFFFF',
  },
})
