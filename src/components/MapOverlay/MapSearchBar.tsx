import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Navigation } from 'lucide-react-native'

import { useTheme } from '@/hooks/useTheme'
import { fonts, radius, spacing } from '@/theme/tokens'

export interface MapSearchBarProps {
  search: string
  onChangeSearch: (value: string) => void
  onSubmitSearch?: () => void
  placeholder: string
  onUseMyLocation?: () => void
  useMyLocationLoading?: boolean
  useMyLocationActive?: boolean
  locationError?: string | null
}

export function MapSearchBar({
  search,
  onChangeSearch,
  onSubmitSearch,
  placeholder,
  onUseMyLocation,
  useMyLocationLoading = false,
  useMyLocationActive = false,
  locationError = null,
}: MapSearchBarProps) {
  const { colors } = useTheme()
  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.searchRow}>
        <View style={styles.searchInputWrap}>
          <TextInput
            value={search}
            onChangeText={onChangeSearch}
            placeholder={placeholder}
            placeholderTextColor={colors.mutedForeground}
            style={[
              styles.searchInput,
              { backgroundColor: colors.background, borderColor: colors.border, color: colors.dark },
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
              { borderColor: colors.border, backgroundColor: colors.background },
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
      {locationError ? (
        <Text style={[styles.locationError, { color: colors.danger }]}>{locationError}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    borderWidth: 1,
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
  locationError: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: -2,
    paddingHorizontal: spacing.xs,
  },
})
