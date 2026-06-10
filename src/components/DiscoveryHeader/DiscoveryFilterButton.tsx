import type { LucideIcon } from 'lucide-react-native'
import { ChevronDown } from 'lucide-react-native'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, type ColorPalette } from '@/theme/tokens'

export type DiscoveryFilterButtonTone = 'default' | 'soft'

export interface DiscoveryFilterButtonProps {
  label: string
  active?: boolean
  disabled?: boolean
  icon?: LucideIcon
  customIcon?: ReactNode
  showChevron?: boolean
  tone?: DiscoveryFilterButtonTone
  badge?: ReactNode
  style?: StyleProp<ViewStyle>
  accessibilityLabel?: string
  onPress: () => void
}

function resolveIconColor(
  active: boolean,
  tone: DiscoveryFilterButtonTone,
  useSoftActive: boolean,
  colors: ColorPalette,
): string {
  if (useSoftActive) {
    return colors.primary
  }
  if (active && tone === 'default') {
    return '#FFFFFF'
  }
  return colors.dark
}

export function DiscoveryFilterButton({
  label,
  active = false,
  disabled,
  icon: Icon,
  customIcon,
  showChevron,
  tone = 'default',
  badge,
  style,
  accessibilityLabel,
  onPress,
}: DiscoveryFilterButtonProps) {
  const { colors } = useTheme()
  const useSoftActive = active && tone === 'soft'
  const iconColor = resolveIconColor(active, tone, useSoftActive, colors)

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        { borderColor: colors.border, backgroundColor: colors.card },
        useSoftActive && { backgroundColor: `${colors.primary}16`, borderColor: `${colors.primary}35` },
        active && tone === 'default' && { backgroundColor: colors.primary, borderColor: colors.primary },
        disabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: active, disabled }}
    >
      {customIcon ?? (Icon ? <Icon size={16} color={iconColor} strokeWidth={2} /> : null)}
      <Text
        style={[
          styles.label,
          { color: colors.dark },
          useSoftActive && { color: colors.primary },
          active && tone === 'default' && styles.labelActive,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
      >
        {label}
      </Text>
      {badge ? <View style={styles.badge}>{badge}</View> : null}
      {showChevron ? (
        <ChevronDown size={14} color={colors.mutedForeground} strokeWidth={2} />
      ) : null}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    minHeight: 38,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  disabled: {
    opacity: 0.45,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
  },
  labelActive: {
    color: '#FFFFFF',
  },
  badge: {
    marginLeft: 2,
  },
})
