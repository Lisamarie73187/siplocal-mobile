import { useMemo } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { NativeStackScreenProps } from '@react-navigation/native-stack'

import { VenueDetailContent } from '@/components/VenueDetailSheet/VenueDetailContent'
import { DEFAULT_CITY_SLUG } from '@/lib/cityConfig'
import { useDiscoveryFilters } from '@/hooks/useDiscoveryFilters'
import { useVenues } from '@/hooks/useVenues'
import type { RootStackParamList } from '@/navigation/types'
import { colors, fonts, spacing } from '@/theme/tokens'

type Props = NativeStackScreenProps<RootStackParamList, 'VenueDetail'>

export function VenueDetailScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets()
  const { venueId } = route.params
  const { venues, loading } = useVenues({ citySlug: DEFAULT_CITY_SLUG })
  const { applied } = useDiscoveryFilters()

  const venue = useMemo(
    () => venues.find((item) => item.id === venueId) ?? null,
    [venues, venueId],
  )

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  if (!venue) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.error}>Venue not found</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.back}>Go back</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Pressable style={styles.closeRow} onPress={() => navigation.goBack()}>
        <Text style={styles.close}>← Back</Text>
      </Pressable>
      <VenueDetailContent
        venue={venue}
        viewDay={applied.viewDay}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeRow: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    minHeight: 44,
    justifyContent: 'center',
  },
  close: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  error: {
    fontFamily: fonts.heading,
    fontSize: 16,
    color: colors.dark,
  },
  back: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.primary,
    marginTop: spacing.md,
  },
})
