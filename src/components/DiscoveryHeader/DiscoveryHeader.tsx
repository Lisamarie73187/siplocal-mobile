import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { List, Map, Navigation } from 'lucide-react-native'

import type { UseDiscoveryFiltersResult } from '@/hooks/useDiscoveryFilters'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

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
}: DiscoveryHeaderProps) {
  const { applied, setSearch } = filters
  const searchPlaceholder =
    applied.contentType === 'events'
      ? 'Search events, venues, or trivia…'
      : 'Search venues, vibes, or deals…'
  const hasSearch = applied.search.trim().length > 0

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <Text style={styles.cityName}>{cityName}</Text>
        <View style={styles.headerActions}>
          {showMapToggle && onToggleMap ? (
            <Pressable
              onPress={onToggleMap}
              style={styles.mapButton}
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
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {hasSearch ? (
            <Pressable onPress={() => setSearch('')} style={styles.clearSearch}>
              <Text style={styles.clearSearchText}>✕</Text>
            </Pressable>
          ) : null}
        </View>
        {onUseMyLocation ? (
          <Pressable
            onPress={onUseMyLocation}
            disabled={useMyLocationLoading}
            style={[
              styles.locationIconButton,
              useMyLocationActive && styles.locationIconButtonActive,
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
        <Text style={styles.locationHint}>Tap the location icon to see whats pouring near you</Text>
      ) : null}
      {locationError ? <Text style={styles.locationError}>{locationError}</Text> : null}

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
    backgroundColor: colors.background,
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityName: {
    flex: 1,
    fontFamily: fonts.heading,
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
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
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.dark,
    minHeight: 36,
  },
  clearSearch: {
    position: 'absolute',
    right: 10,
    top: 6,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearSearchText: {
    fontSize: 14,
    color: colors.mutedForeground,
  },
  locationIconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationIconButtonActive: {
    borderColor: `${colors.primary}66`,
    backgroundColor: `${colors.primary}1A`,
  },
  locationIconButtonDisabled: {
    opacity: 0.7,
  },
  locationHint: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.mutedForeground,
    marginTop: -2,
  },
  locationError: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.danger,
    marginTop: -2,
  },
})
