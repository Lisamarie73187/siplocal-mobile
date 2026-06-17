import { Martini } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius } from '@/theme/tokens'
import { GoldenHourCalendarIcon } from './GoldenHourCalendarIcon'

export interface ContentTypeToggleProps {
  value: DiscoveryContentType
  onChange: (value: DiscoveryContentType) => void
  minHeight?: number
  showIcons?: boolean
}

export function ContentTypeToggle({ value, onChange, minHeight = 30, showIcons = false }: ContentTypeToggleProps) {
  const { colors } = useTheme()
  const happyHoursActive = value === 'happy_hours'
  const eventsActive = value === 'events'

  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      <Pressable
        style={[
          styles.option,
          showIcons && styles.optionWithIcon,
          { minHeight },
          happyHoursActive && [styles.optionActive, { backgroundColor: colors.card }],
        ]}
        onPress={() => onChange('happy_hours')}
        accessibilityRole="button"
        accessibilityState={{ selected: happyHoursActive }}
      >
        {showIcons && (
          <Martini
            size={16}
            color={happyHoursActive ? colors.primary : colors.mutedForeground}
            strokeWidth={2}
          />
        )}
        <Text style={[styles.text, showIcons && styles.textLarge, { color: happyHoursActive ? colors.dark : colors.mutedForeground }]} numberOfLines={1}>
          Happy Hours
        </Text>
      </Pressable>
      <Pressable
        style={[
          styles.option,
          showIcons && styles.optionWithIcon,
          { minHeight },
          eventsActive && [styles.optionActive, { backgroundColor: colors.card }],
        ]}
        onPress={() => onChange('events')}
        accessibilityRole="button"
        accessibilityState={{ selected: eventsActive }}
      >
        {showIcons && (
          <GoldenHourCalendarIcon
            size={22}
            color={eventsActive ? colors.primary : colors.mutedForeground}
          />
        )}
        <Text style={[styles.text, showIcons && styles.textLarge, { color: eventsActive ? colors.dark : colors.mutedForeground }]} numberOfLines={1}>Events</Text>
      </Pressable>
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
    paddingHorizontal: 10,
    borderRadius: radius.lg,
    minHeight: 30,
  },
  optionWithIcon: {
    flexDirection: 'row',
    gap: 5,
  },
  optionActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  text: {
    fontFamily: fonts.heading,
    fontSize: 12,
    fontWeight: '600',
  },
  textLarge: {
    fontSize: 13,
  },
})
