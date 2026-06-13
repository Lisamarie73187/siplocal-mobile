import { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { VenueDetailBottomSheet } from '@/components/VenueDetailSheet/VenueDetailBottomSheet'
import { VenueDetailContent } from '@/components/VenueDetailSheet/VenueDetailContent'
import { useActiveCity } from '@/hooks/useActiveCity'
import { useDiscoveryFilters } from '@/hooks/useDiscoveryFilters'
import { useVenues } from '@/hooks/useVenues'
import type { RootStackParamList } from '@/navigation/types'

type Props = NativeStackScreenProps<RootStackParamList, 'VenueDetail'>

export function VenueDetailScreen({ route, navigation }: Props) {
  const { venueId } = route.params
  const { activeCity } = useActiveCity()
  const { venues } = useVenues({ citySlug: activeCity?.slug ?? '' })
  const { applied } = useDiscoveryFilters()

  const venue = useMemo(
    () => venues.find((item) => item.id === venueId) ?? null,
    [venues, venueId],
  )

  return (
    <View style={styles.container} pointerEvents="box-none">
      {venue && (
        <VenueDetailBottomSheet onClose={() => navigation.goBack()}>
          <VenueDetailContent venue={venue} viewDay={applied.viewDay} />
        </VenueDetailBottomSheet>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
