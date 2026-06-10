import { useEffect, useState } from 'react'
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { Camera, MapPin, NotebookPen } from 'lucide-react-native'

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

const DESCRIPTION_MAX = 300

export interface SuggestVenueSheetProps {
  citySlug: string
  visible: boolean
  onClose: () => void
}

export function SuggestVenueSheet({ citySlug, visible, onClose }: SuggestVenueSheetProps) {
  const { user, loading: authLoading } = useAuth()
  const { userLocation, requestLocation } = useUserLocation()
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
  const [userDescription, setUserDescription] = useState('')

  useEffect(() => {
    if (visible) {
      requestLocation()
    } else {
      setVenueName('')
      setUserDescription('')
      reset()
    }
  }, [visible, reset, requestLocation])

  const handleSubmit = (): void => {
    const trimmedName = venueName.trim()
    if (trimmedName.length < 2) {
      setError('Enter the venue name.')
      return
    }
    if (!userDescription.trim() && !photoPayload) {
      setError('Add a note or photo so we can verify the happy hour.')
      return
    }

    void submit(
      (args) =>
        submitVenueSuggestion({
          citySlug,
          venueName: trimmedName,
          userDescription: userDescription.trim() || undefined,
          imageBase64: args.imageBase64,
          mediaType: args.mediaType,
          submitterLocation: args.submitterLocation,
        }),
      { photoRequired: false },
    )
  }

  return (
    <SheetModal visible={visible} onRequestClose={onClose}>
      <Text style={sheetStyles.title}>Found a Hidden Gem?</Text>

      {submitted ? (
        <>
          <Text style={sheetStyles.success}>
            Thanks! You've helped fellow locals discover their next happy hour.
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
            Share the venue name, menu photo, or a quick description and we&apos;ll review it.
          </Text>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <MapPin size={18} color={colors.primary} strokeWidth={2} />
              <Text style={styles.sectionLabel}>Venue name</Text>
            </View>
            <TextInput
              value={venueName}
              onChangeText={setVenueName}
              placeholder="What's the venue?"
              placeholderTextColor={colors.mutedForeground}
              style={styles.input}
              maxLength={200}
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <NotebookPen size={18} color={colors.primary} strokeWidth={2} />
              <Text style={styles.sectionLabel}>
                Notes <Text style={styles.optional}>(optional)</Text>
              </Text>
            </View>
            <View style={styles.descriptionWrapper}>
              <TextInput
                value={userDescription}
                onChangeText={(t) => setUserDescription(t.slice(0, DESCRIPTION_MAX))}
                placeholder={`Tell us about the happy hour or event.\nDays, times, deals, menu highlights, anything helpful!`}
                placeholderTextColor={colors.mutedForeground}
                style={[styles.input, styles.descriptionInput]}
                multiline
                maxLength={DESCRIPTION_MAX}
              />
              <Text style={styles.charCount}>{userDescription.length}/{DESCRIPTION_MAX}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Camera size={18} color={colors.primary} strokeWidth={2} />
              <Text style={styles.sectionLabel}>
                Add a photo <Text style={styles.optional}>(optional)</Text>
              </Text>
            </View>
            <PhotoActionButtons hasPhoto={photoPayload != null} onPick={pickPhoto} />
          </View>

          {previewUri ? (
            <Image source={{ uri: previewUri }} style={sheetStyles.preview} resizeMode="cover" />
          ) : null}

          {userLocation ? (
            <Text style={styles.locationNote}>📍 Location will be included</Text>
          ) : null}

          {error ? <Text style={sheetStyles.error}>{error}</Text> : null}

          <Pressable
            style={[sheetStyles.primaryButton, submitting && sheetStyles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={sheetStyles.primaryButtonText}>Send It</Text>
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
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionLabel: {
    fontFamily: fonts.heading,
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
  },
  optional: {
    fontFamily: fonts.body,
    fontSize: 13,
    fontWeight: '400',
    color: colors.mutedForeground,
  },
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
    backgroundColor: colors.card,
  },
  descriptionWrapper: {
    position: 'relative',
  },
  descriptionInput: {
    minHeight: 100,
    textAlignVertical: 'top',
    paddingBottom: spacing.xl,
  },
  charCount: {
    position: 'absolute',
    bottom: spacing.sm,
    right: spacing.md,
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  locationNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.mutedForeground,
  },
})
