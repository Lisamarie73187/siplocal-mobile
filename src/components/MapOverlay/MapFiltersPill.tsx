import { SlidersHorizontal } from 'lucide-react-native'
import { StyleSheet, Text, View } from 'react-native'

import { DiscoveryFilterButton } from '@/components/DiscoveryHeader/DiscoveryFilterButton'
import { useTheme } from '@/hooks/useTheme'
import { radius } from '@/theme/tokens'

export interface MapFiltersPillProps {
  active: boolean
  badgeCount?: number
  onPress: () => void
}

export function MapFiltersPill({ active, badgeCount = 0, onPress }: MapFiltersPillProps) {
  const { colors } = useTheme()
  return (
    <View style={styles.container}>
      <DiscoveryFilterButton
        label="Filters"
        icon={SlidersHorizontal}
        active={active}
        onPress={onPress}
        badge={
          badgeCount > 0 && !active ? (
            <Text style={[styles.badgeText, { backgroundColor: colors.primary }]}>{badgeCount}</Text>
          ) : undefined
        }
        style={styles.button}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: 96,
  },
  button: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
})
