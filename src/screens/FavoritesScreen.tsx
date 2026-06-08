import { useCallback } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import type { CompositeNavigationProp } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'

import { VenueTimelineCard } from '@/components/VenueTimelineCard/VenueTimelineCard'
import { useAuth } from '@/hooks/useAuth'
import { useFavorites } from '@/hooks/useFavorites'
import type { MainTabParamList, RootStackParamList } from '@/navigation/types'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import { getDealChipsForVenuePanel } from '@/utils/dealChips'
import { getHappyHourStatus } from '@/utils/happyHour'
import { getVenueDisplaySubtitle } from '@/utils/venueDisplay'

export function FavoritesScreen() {
  const insets = useSafeAreaInsets()
  const navigation = useNavigation<
    CompositeNavigationProp<
      BottomTabNavigationProp<MainTabParamList>,
      NativeStackNavigationProp<RootStackParamList>
    >
  >()
  const { user, loading: authLoading } = useAuth()
  const { favoriteVenues, loading, refetch } = useFavorites()

  const handleVenuePress = useCallback(
    (venueId: string): void => {
      navigation.navigate('VenueDetail', { venueId })
    },
    [navigation],
  )

  if (authLoading || loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  if (!user) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.emoji}>❤️</Text>
        <Text style={styles.title}>Sign in to save favorites</Text>
        <Text style={styles.subtitle}>
          Browse happy hours without an account. Save venues once you're signed in.
        </Text>
        <Pressable style={styles.button} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.buttonText}>Go to Profile</Text>
        </Pressable>
      </View>
    )
  }

  if (favoriteVenues.length === 0) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Text style={styles.emoji}>🌅</Text>
        <Text style={styles.title}>No favorites yet</Text>
        <Text style={styles.subtitle}>Tap the heart on a venue to save it here.</Text>
        <Pressable style={styles.button} onPress={() => void refetch()}>
          <Text style={styles.buttonText}>Refresh</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Text style={styles.header}>Favorites</Text>
      <View style={styles.list}>
        {favoriteVenues.map((venue) => {
          const now = new Date()
          const status = getHappyHourStatus(venue.happy_hour_slots, now, venue.city.timezone)
          return (
            <VenueTimelineCard
              key={venue.id}
              entry={{
                venue,
                distanceLabel: '—',
                hhWindow: status.label,
                dealSummary: getVenueDisplaySubtitle(venue),
                dealChips: getDealChipsForVenuePanel(venue.happy_hour_slots, null, now, venue.city.timezone),
                badgeTone: status.kind === 'active' ? 'open' : 'scheduled',
                badgeLabel: status.label,
                emphasis: status.kind === 'active',
              }}
              isLiveDay
              hasUserLocation={false}
              onSelect={() => handleVenuePress(venue.id)}
            />
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  centered: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  header: {
    fontFamily: fonts.heading,
    fontSize: 24,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: spacing.lg,
  },
  list: {
    gap: spacing.md,
  },
  emoji: {
    fontSize: 40,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '600',
    color: colors.dark,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: spacing.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  button: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    minHeight: 44,
    justifyContent: 'center',
  },
  buttonText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
})
