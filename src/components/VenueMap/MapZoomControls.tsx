import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

export interface MapZoomControlsProps {
  onZoomIn: () => void
  onZoomOut: () => void
  bottom: number
}

export function MapZoomControls({ onZoomIn, onZoomOut, bottom }: MapZoomControlsProps) {
  const { colors } = useTheme()
  return (
    <View style={[styles.container, { bottom }]} pointerEvents="box-none">
      <Pressable
        style={[styles.button, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={onZoomIn}
        accessibilityRole="button"
        accessibilityLabel="Zoom in"
      >
        <Text style={[styles.label, { color: colors.dark }]}>+</Text>
      </Pressable>
      <Pressable
        style={[styles.button, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={onZoomOut}
        accessibilityRole="button"
        accessibilityLabel="Zoom out"
      >
        <Text style={[styles.label, { color: colors.dark }]}>−</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: spacing.lg,
    gap: spacing.sm,
    zIndex: 10,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 24,
  },
})
