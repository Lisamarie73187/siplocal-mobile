import { useEffect, useState } from 'react'
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput } from 'react-native'

import {
  PhotoActionButtons,
  SheetModal,
  SignInPrompt,
  sheetStyles,
} from '@/components/MenuPhotoSheet'
import { useAuth } from '@/hooks/useAuth'
import { useMenuPhotoSubmission } from '@/hooks/useMenuPhotoSubmission'
import { useUserLocation } from '@/hooks/useUserLocation'
import { submitVenueSuggestion } from '@/lib/submissionsApi'
import { colors, fonts, radius, spacing } from '@/theme/tokens'

export interface SuggestVenueSheetProps {
  citySlug: string
  visible: boolean
  onClose: () => void
}

export function SuggestVenueSheet({ citySlug, visible, onClose }: SuggestVenueSheetProps) {
  const { user, loading: authLoading } = useAuth()
  const {
    userLocation,
    loading: locatingUser,
    error: locationError,
    requestLocation,
  } = useUserLocation()
  const {
    photoPayload,
    previewUri,
    submitting,
    submitted,
    error,
    pickPhoto,
    submit,
    setError,
    reset,
  } = useMenuPhotoSubmission()
  const [venueName, setVenueName] = useState('')

  useEffect(() => {
    if (!visible) {
      setVenueName('')
      reset()
    }
  }, [visible, reset])

  const handleSubmit = (): void => {
    const trimmedName = venueName.trim()
    if (trimmedName.length < 2) {
      setError('Enter the venue name.')
      return
    }

    void submit((args) =>
      submitVenueSuggestion({
        citySlug,
        venueName: trimmedName,
        imageBase64: args.imageBase64,
        mediaType: args.mediaType,
        submitterLocation: args.submitterLocation,
      }),
    )
  }

  return (
    <SheetModal visible={visible} onRequestClose={onClose}>
      <Text style={sheetStyles.title}>Suggest a venue</Text>

      {submitted ? (
        <>
          <Text style={sheetStyles.success}>
            Thanks! Nice find! You&apos;ve helped fellow sippers discover a new happy hour.
          </Text>
          <Pressable style={sheetStyles.primaryButton} onPress={onClose}>
            <Text style={sheetStyles.primaryButtonText}>Done</Text>
          </Pressable>
        </>
      ) : authLoading ? (
        <ActivityIndicator color={colors.primary} />
      ) : !user ? (
        <SignInPrompt message="Sign in to suggest a venue for review." onDismiss={onClose} />
      ) : (
        <>
          <Text style={sheetStyles.hint}>
            Found a happy hour hidden gem? Share the venue name and a menu photo, and we&apos;ll
            review it.
          </Text>

          <TextInput
            value={venueName}
            onChangeText={setVenueName}
            placeholder="Venue name"
            placeholderTextColor={colors.mutedForeground}
            style={styles.input}
            maxLength={200}
          />

          <PhotoActionButtons hasPhoto={photoPayload != null} onPick={pickPhoto} />

          {previewUri ? (
            <Image source={{ uri: previewUri }} style={sheetStyles.preview} resizeMode="cover" />
          ) : null}

          <Pressable
            style={[styles.locationButton, userLocation && styles.locationButtonActive]}
            onPress={requestLocation}
            disabled={locatingUser}
          >
            <Text style={styles.locationButtonText}>
              {locatingUser
                ? 'Locating…'
                : userLocation
                  ? 'Location included'
                  : 'Include my location'}
            </Text>
          </Pressable>

          {locationError ? <Text style={sheetStyles.error}>{locationError}</Text> : null}
          {error ? <Text style={sheetStyles.error}>{error}</Text> : null}

          <Pressable
            style={[sheetStyles.primaryButton, submitting && sheetStyles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={sheetStyles.primaryButtonText}>Submit for review</Text>
            )}
          </Pressable>
        </>
      )}

      {!submitted ? (
        <Pressable style={sheetStyles.cancelButton} onPress={onClose}>
          <Text style={sheetStyles.cancelText}>Cancel</Text>
        </Pressable>
      ) : null}
    </SheetModal>
  )
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.dark,
    minHeight: 44,
  },
  locationButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  locationButtonActive: {
    borderColor: `${colors.primary}66`,
    backgroundColor: `${colors.primary}1A`,
  },
  locationButtonText: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },
})
