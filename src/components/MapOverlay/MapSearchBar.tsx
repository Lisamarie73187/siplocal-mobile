import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Navigation } from 'lucide-react-native'

import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface MapSearchBarProps {
  search: string
  onChangeSearch: (value: string) => void
  placeholder: string
  onUseMyLocation?: () => void
  useMyLocationLoading?: boolean
  useMyLocationActive?: boolean
  locationError?: string | null
}

export function MapSearchBar({
  search,
  onChangeSearch,
  placeholder,
  onUseMyLocation,
  useMyLocationLoading = false,
  useMyLocationActive = false,
  locationError = null,
}: MapSearchBarProps) {
  const hasSearch = search.trim().length > 0

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <TextInput
            value={search}
            onChangeText={onChangeSearch}
            placeholder={placeholder}
            placeholderTextColor={colors.mutedForeground}
            style={styles.searchInput}
            returnKeyType="search"
            clearButtonMode="while-editing"
          />
          {hasSearch ? (
            <Pressable onPress={() => onChangeSearch('')} style={styles.clearSearch}>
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
      {locationError ? <Text style={styles.locationError}>{locationError}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 3,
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
    backgroundColor: colors.background,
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
    backgroundColor: colors.background,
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
  locationError: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.danger,
    marginTop: -2,
    paddingHorizontal: spacing.xs,
  },
})
