import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { ChevronDown, List, Map, Navigation } from 'lucide-react-native'

import type { UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

import { DiscoveryFilterBar } from './DiscoveryFilterBar'

export interface DiscoveryHeaderProps {
  cityName: string
  filters: UseDiscoveryFiltersResult
  resultCount: number
  showMapToggle?: boolean
  isMapMode?: boolean
  onToggleMap?: () => void
  onUseMyLocation?: () => void
  useMyLocationLoading?: boolean
  useMyLocationActive?: boolean
  locationError?: string | null
  onSuggestVenue?: () => void
  onSubmitSearch?: () => void
  onOpenCityPicker?: () => void
}

export function DiscoveryHeader({
  cityName,
  filters,
  resultCount,
  showMapToggle,
  isMapMode,
  onToggleMap,
  onUseMyLocation,
  useMyLocationLoading = false,
  useMyLocationActive = false,
  locationError = null,
  onSuggestVenue,
  onSubmitSearch,
  onOpenCityPicker,
}: DiscoveryHeaderProps) {
  const { colors } = useTheme()
  const { applied, setSearch } = filters
  const searchPlaceholder =
    applied.contentType === 'events'
      ? 'Search events, venues, or location…'
      : 'Search venues, vibes, and deals…'
  return (
    <View style={[styles.header, { backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onOpenCityPicker}
          style={styles.cityButton}
          accessibilityRole="button"
          accessibilityLabel="Change city"
          accessibilityHint={cityName ? `Currently showing ${cityName}` : 'Search for a city or zip code'}
        >
          {cityName ? (
            <Text style={[styles.cityName, { color: colors.dark }]} numberOfLines={1}>
              {cityName}
            </Text>
          ) : null}
          <ChevronDown size={18} color={colors.mutedForeground} strokeWidth={2.25} />
        </Pressable>
        <View style={styles.headerActions}>
          {showMapToggle && onToggleMap ? (
            <Pressable
              onPress={onToggleMap}
              style={[styles.mapButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              accessibilityRole="button"
              accessibilityLabel={isMapMode ? 'Show list' : 'Show map'}
            >
              {isMapMode ? (
                <List size={18} color={colors.dark} strokeWidth={2} />
              ) : (
                <Map size={18} color={colors.dark} strokeWidth={2} />
              )}
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <TextInput
            value={applied.search}
            onChangeText={setSearch}
            placeholder={searchPlaceholder}
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.searchInput,
              { backgroundColor: colors.card, borderColor: colors.border, color: colors.dark },
            ]}
            returnKeyType="search"
            clearButtonMode="while-editing"
            onSubmitEditing={onSubmitSearch}
          />
        </View>
        {onUseMyLocation ? (
          <Pressable
            onPress={onUseMyLocation}
            disabled={useMyLocationLoading}
            style={[
              styles.locationIconButton,
              { backgroundColor: colors.card, borderColor: colors.border },
              useMyLocationActive && {
                borderColor: `${colors.primary}66`,
                backgroundColor: `${colors.primary}1A`,
              },
              useMyLocationLoading && styles.locationIconButtonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Use my location"
            accessibilityHint="Tap to find happy hours near you"
            accessibilityState={{ selected: useMyLocationActive, disabled: useMyLocationLoading }}
          >
            {useMyLocationLoading ? (
              <ActivityIndicator color={colors.primary} size="small" />
            ) : (
              <Navigation
                size={18}
                color={useMyLocationActive ? colors.primary : colors.mutedForeground}
                strokeWidth={2.25}
              />
            )}
          </Pressable>
        ) : null}
      </View>

      {onUseMyLocation && !useMyLocationActive && !useMyLocationLoading ? (
        <Text style={[styles.locationHint, { color: colors.mutedForeground }]}>
          Tap the location icon to see whats pouring near you
        </Text>
      ) : null}
      {locationError ? (
        <Text style={[styles.locationError, { color: colors.danger }]}>{locationError}</Text>
      ) : null}

      <DiscoveryFilterBar
        filters={filters}
        resultCount={resultCount}
        onSuggestVenue={onSuggestVenue}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  mapButton: {
    width: 36,
    height: 36,
    borderWidth: 1,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
  },
  cityName: {
    flexShrink: 1,
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '600',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchInputWrap: {
    flex: 1,
    position: 'relative',
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.body,
    fontSize: 15,
    minHeight: 44,
  },
  locationIconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationIconButtonDisabled: {
    opacity: 0.7,
  },
  locationHint: {
    fontFamily: fonts.body,
    fontSize: 11,
    marginTop: -2,
  },
  locationError: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: -2,
  },
})
