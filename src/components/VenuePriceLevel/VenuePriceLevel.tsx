import { StyleSheet, Text } from 'react-native'

import type { VenuePriceLevel as VenuePriceLevelType } from '@/types/venue'
import { colors, fonts } from '@/theme/tokens'

export interface VenuePriceLevelProps {
  level: VenuePriceLevelType
}

export function VenuePriceLevel({ level }: VenuePriceLevelProps) {
  return <Text style={styles.level}>{level}</Text>
}

const styles = StyleSheet.create({
  level: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.mutedForeground,
  },
})
