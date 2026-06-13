import { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Search } from 'lucide-react-native'

import { SheetModal, useSheetStyles } from '@/components/MenuPhotoSheet'
import { useTheme } from '@/hooks/useTheme'
import { geocodeLocation, type GeocodeResult } from '@/lib/mapboxGeocoding'
import { fonts, radius, spacing } from '@/theme/tokens'
import { logger } from '@/utils/logger'

export interface CityPickerSheetProps {
  visible: boolean
  onClose: () => void
  onSearchLocation: (result: GeocodeResult) => void
}

export function CityPickerSheet({ visible, onClose, onSearchLocation }: CityPickerSheetProps) {
  const { colors } = useTheme()
  const sheetStyles = useSheetStyles()
  const [query, setQuery] = useState('')
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!visible) {
      setQuery('')
      setError(null)
      setSearching(false)
    }
  }, [visible])

  const handleSubmit = (): void => {
    const trimmed = query.trim()
    if (!trimmed || searching) return

    setSearching(true)
    setError(null)

    geocodeLocation(trimmed)
      .then((result) => {
        if (!result) {
          setError('No location found. Try a different city or zip code.')
          return
        }
        onSearchLocation(result)
        onClose()
      })
      .catch((searchError: unknown) => {
        logger.error('City search failed', { query: trimmed, error: searchError })
        setError('Something went wrong. Please try again.')
      })
      .finally(() => {
        setSearching(false)
      })
  }

  return (
    <SheetModal visible={visible} onRequestClose={onClose}>
      <Text style={sheetStyles.title}>Search a city or zip code</Text>

      <View style={[styles.searchRow, { borderColor: colors.border, backgroundColor: colors.background }]}>
        <Search size={18} color={colors.mutedForeground} strokeWidth={2} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="City, state, or zip code…"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.dark }]}
          accessibilityLabel="Search city or zip code"
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCapitalize="words"
          autoCorrect={false}
          onSubmitEditing={handleSubmit}
        />
      </View>

      {error ? <Text style={sheetStyles.error}>{error}</Text> : null}

      <Pressable
        onPress={handleSubmit}
        disabled={searching || !query.trim()}
        style={[
          sheetStyles.primaryButton,
          { backgroundColor: colors.primary },
          (searching || !query.trim()) && sheetStyles.buttonDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Search"
      >
        {searching ? (
          <ActivityIndicator color="#FFFFFF" size="small" />
        ) : (
          <Text style={sheetStyles.primaryButtonText}>Search</Text>
        )}
      </Pressable>
    </SheetModal>
  )
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    minHeight: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    paddingVertical: spacing.sm,
  },
})
