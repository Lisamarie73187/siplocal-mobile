import { StyleSheet, Text } from 'react-native'

import { useTheme } from '@/hooks/useTheme'
import type { VenuePriceLevel as VenuePriceLevelType } from '@/types/venue'
import { fonts } from '@/theme/tokens'

export interface VenuePriceLevelProps {
  level: VenuePriceLevelType
}

export function VenuePriceLevel({ level }: VenuePriceLevelProps) {
  const { colors } = useTheme()
  return <Text style={[styles.level, { color: colors.mutedForeground }]}>{level}</Text>
}

const styles = StyleSheet.create({
  level: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
  },
})
