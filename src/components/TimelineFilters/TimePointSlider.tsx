import { StyleSheet, Text, View } from 'react-native'
import Slider from '@react-native-community/slider'

import {
  TIME_FILTER_MAX_MINUTES,
  TIME_FILTER_MIN_MINUTES,
} from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { fonts } from '@/theme/tokens'
import { formatTime12h } from '@/utils/happyHour'

function minutesToTimeString(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`
}

export interface TimePointSliderProps {
  value: number
  onChange: (minutes: number) => void
}

export function TimePointSlider({ value, onChange }: TimePointSliderProps) {
  const { colors } = useTheme()
  const label = formatTime12h(minutesToTimeString(value))

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.dark }]}>{label}</Text>
      <Slider
        style={styles.slider}
        minimumValue={TIME_FILTER_MIN_MINUTES}
        maximumValue={TIME_FILTER_MAX_MINUTES}
        step={15}
        value={value}
        onValueChange={(v) => onChange(Math.round(v))}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.primary}
      />
      <View style={styles.range}>
        <Text style={[styles.rangeText, { color: colors.mutedForeground }]}>
          {formatTime12h(minutesToTimeString(TIME_FILTER_MIN_MINUTES))}
        </Text>
        <Text style={[styles.rangeText, { color: colors.mutedForeground }]}>
          {formatTime12h(minutesToTimeString(TIME_FILTER_MAX_MINUTES))}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  label: {
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  range: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  rangeText: {
    fontFamily: fonts.body,
    fontSize: 11,
  },
})
