import { Martini } from 'lucide-react-native'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { DiscoveryContentType } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius } from '@/theme/tokens'
import { GoldenHourCalendarIcon } from './GoldenHourCalendarIcon'

export interface ContentTypeToggleProps {
  value: DiscoveryContentType
  onChange: (value: DiscoveryContentType) => void
}

export function ContentTypeToggle({ value, onChange }: ContentTypeToggleProps) {
  const { colors } = useTheme()
  const happyHoursActive = value === 'happy_hours'
  const eventsActive = value === 'events'

  return (
    <View style={[styles.container, { backgroundColor: colors.muted }]}>
      <Pressable
        style={[
          styles.option,
          happyHoursActive && [styles.optionActive, { backgroundColor: colors.card }],
        ]}
        onPress={() => onChange('happy_hours')}
        accessibilityRole="button"
        accessibilityState={{ selected: happyHoursActive }}
      >
        <Martini
          size={16}
          color={happyHoursActive ? colors.primary : colors.mutedForeground}
          strokeWidth={2}
        />
        <Text style={[styles.text, { color: happyHoursActive ? colors.dark : colors.mutedForeground }]}>
          Happy Hours
        </Text>
      </Pressable>
      <Pressable
        style={[
          styles.option,
          eventsActive && [styles.optionActive, { backgroundColor: colors.card }],
        ]}
        onPress={() => onChange('events')}
        accessibilityRole="button"
        accessibilityState={{ selected: eventsActive }}
      >
        <GoldenHourCalendarIcon
          size={22}
          color={eventsActive ? colors.primary : colors.mutedForeground}
        />
        <Text style={[styles.text, { color: eventsActive ? colors.dark : colors.mutedForeground }]}>Events</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: radius.lg,
    minHeight: 38,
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
    fontSize: 13,
    fontWeight: '600',
  },
})
