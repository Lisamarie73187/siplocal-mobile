import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'

import { useAuth } from '@/hooks/useAuth'
import { useUserLocation } from '@/hooks/useUserLocation'
import { submitVenueSuggestion } from '@/lib/submissionsApi'
import type { MainTabParamList } from '@/navigation/types'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import type { MenuPhotoPayload } from '@/utils/menuPhotoFile/menuPhotoFile'
import { pickMenuPhoto, type MenuPhotoSource } from '@/utils/menuPhotoFile/pickMenuPhoto'
import { userLocationToSubmitterInput } from '@/utils/submitterLocation/submitterLocation'

export interface SuggestVenueSheetProps {
  citySlug: string
  visible: boolean
  onClose: () => void
}

export function SuggestVenueSheet({ citySlug, visible, onClose }: SuggestVenueSheetProps) {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>()
  const { user, loading: authLoading } = useAuth()
  const {
    userLocation,
    loading: locatingUser,
    error: locationError,
    requestLocation,
  } = useUserLocation()
  const [venueName, setVenueName] = useState('')
  const [photoPayload, setPhotoPayload] = useState<MenuPhotoPayload | null>(null)
  const [previewUri, setPreviewUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!visible) {
      setVenueName('')
      setPhotoPayload(null)
      setPreviewUri(null)
      setSubmitting(false)
      setSubmitted(false)
      setError(null)
    }
  }, [visible])

  const handlePickPhoto = (source: MenuPhotoSource): void => {
    setError(null)
    void pickMenuPhoto(source)
      .then((result) => {
        if (!result) {
          return
        }
        setPhotoPayload(result.payload)
        setPreviewUri(result.previewUri)
      })
      .catch((pickError) => {
        setPhotoPayload(null)
        setPreviewUri(null)
        setError(pickError instanceof Error ? pickError.message : 'Could not read photo.')
      })
  }

  const handleSubmit = async (): Promise<void> => {
    const trimmedName = venueName.trim()
    if (trimmedName.length < 2) {
      setError('Enter the venue name.')
      return
    }

    if (!photoPayload) {
      setError('Add a photo of the happy hour menu or specials board.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await submitVenueSuggestion({
        citySlug,
        venueName: trimmedName,
        imageBase64: photoPayload.imageBase64,
        mediaType: photoPayload.mediaType,
        submitterLocation: userLocationToSubmitterInput(userLocation),
      })
      setSubmitted(true)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Submit failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Suggest a venue</Text>

          {submitted ? (
            <>
              <Text style={styles.success}>
                Thanks! Nice find! You&apos;ve helped fellow sippers discover a new happy hour.
              </Text>
              <Pressable style={styles.primaryButton} onPress={onClose}>
                <Text style={styles.primaryButtonText}>Done</Text>
              </Pressable>
            </>
          ) : authLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : !user ? (
            <>
              <Text style={styles.hint}>Sign in to suggest a venue for review.</Text>
              <Pressable
                style={styles.primaryButton}
                onPress={() => {
                  onClose()
                  navigation.navigate('Profile')
                }}
              >
                <Text style={styles.primaryButtonText}>Sign in</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.hint}>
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

              <View style={styles.photoActions}>
                <Pressable
                  style={[styles.secondaryButton, styles.photoActionButton]}
                  onPress={() => handlePickPhoto('camera')}
                >
                  <Text style={styles.secondaryButtonText}>
                    {photoPayload ? 'Retake photo' : 'Take photo'}
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.secondaryButton, styles.photoActionButton]}
                  onPress={() => handlePickPhoto('library')}
                >
                  <Text style={styles.secondaryButtonText}>
                    {photoPayload ? 'Choose another' : 'Choose photo'}
                  </Text>
                </Pressable>
              </View>

              {previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.preview} resizeMode="cover" />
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

              {locationError ? <Text style={styles.error}>{locationError}</Text> : null}
              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                style={[styles.primaryButton, submitting && styles.buttonDisabled]}
                onPress={() => void handleSubmit()}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Submit for review</Text>
                )}
              </Pressable>
            </>
          )}

          {!submitted ? (
            <Pressable style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
    maxHeight: '90%',
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: 18,
    fontWeight: '700',
    color: colors.dark,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
  },
  success: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.dark,
    lineHeight: 20,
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
  },
  preview: {
    width: '100%',
    height: 160,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: '#B91C1C',
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  photoActionButton: {
    flex: 1,
  },
  secondaryButtonText: {
    fontFamily: fonts.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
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
  cancelButton: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  cancelText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  buttonDisabled: {
    opacity: 0.8,
  },
})
