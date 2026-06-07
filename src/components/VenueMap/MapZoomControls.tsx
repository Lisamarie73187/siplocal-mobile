import { Pressable, StyleSheet, Text, View } from 'react-native'

import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface MapZoomControlsProps {
  onZoomIn: () => void
  onZoomOut: () => void
  bottom: number
}

export function MapZoomControls({ onZoomIn, onZoomOut, bottom }: MapZoomControlsProps) {
  return (
    <View style={[styles.container, { bottom }]} pointerEvents="box-none">
      <Pressable
        style={styles.button}
        onPress={onZoomIn}
        accessibilityRole="button"
        accessibilityLabel="Zoom in"
      >
        <Text style={styles.label}>+</Text>
      </Pressable>
      <Pressable
        style={styles.button}
        onPress={onZoomOut}
        accessibilityRole="button"
        accessibilityLabel="Zoom out"
      >
        <Text style={styles.label}>−</Text>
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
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
    color: colors.dark,
    lineHeight: 24,
  },
})
