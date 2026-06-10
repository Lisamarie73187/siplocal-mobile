import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { ThemeMode } from '@/hooks/useTheme'
import { fonts, radius } from '@/theme/tokens'
import type { Theme } from '@/theme/tokens'

export interface ThemeModeToggleProps {
  value: ThemeMode
  onChange: (value: ThemeMode) => void
  theme: Theme
}

const OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'auto', label: 'Auto' },
  { mode: 'light', label: 'Light' },
  { mode: 'dark', label: 'Dark' },
]

export function ThemeModeToggle({ value, onChange, theme }: ThemeModeToggleProps) {
  const { colors } = theme

  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      {OPTIONS.map(({ mode, label }) => {
        const active = value === mode
        return (
          <Pressable
            key={mode}
            style={[styles.option, active && { backgroundColor: colors.card }]}
            onPress={() => onChange(mode)}
            accessibilityRole="button"
            accessibilityLabel={`${label} theme`}
            accessibilityState={{ selected: active }}
          >
            <Text
              style={[
                styles.text,
                { color: active ? colors.dark : colors.mutedForeground },
                active && styles.textActive,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radius.xl,
    padding: 3,
    gap: 3,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: radius.lg,
    minHeight: 44,
  },
  text: {
    fontFamily: fonts.heading,
    fontSize: 13,
    fontWeight: '600',
  },
  textActive: {
    fontWeight: '700',
  },
})
