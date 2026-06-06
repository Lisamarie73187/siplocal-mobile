import { useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'

import { useAuth } from '@/hooks/useAuth'
import { useUserLocation } from '@/hooks/useUserLocation'
import { submitCrowdMenuPhoto } from '@/lib/submissionsApi'
import type { MainTabParamList } from '@/navigation/types'
import { colors, fonts, radius, spacing } from '@/theme/tokens'
import type { MenuPhotoPayload } from '@/utils/menuPhotoFile/menuPhotoFile'
import { pickMenuPhoto, type MenuPhotoSource } from '@/utils/menuPhotoFile/pickMenuPhoto'
import { userLocationToSubmitterInput } from '@/utils/submitterLocation/submitterLocation'

export interface VenueInfoCorrectionProps {
  venueId: string
}

export function VenueInfoCorrection({ venueId }: VenueInfoCorrectionProps) {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>()
  const { user, loading: authLoading } = useAuth()
  const { userLocation } = useUserLocation()
  const [open, setOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [photoPayload, setPhotoPayload] = useState<MenuPhotoPayload | null>(null)
  const [previewUri, setPreviewUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (authLoading) {
    return null
  }

  if (submitted) {
    return (
      <Text style={styles.success} accessibilityRole="text">
        Nice catch! Consider yourself a certified Happy Hour Fact Checker. We&apos;ll review your
        update shortly.
      </Text>
    )
  }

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
    if (!photoPayload) {
      setError('Choose a menu photo first.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await submitCrowdMenuPhoto({
        venueId,
        imageBase64: photoPayload.imageBase64,
        mediaType: photoPayload.mediaType,
        submitterLocation: userLocationToSubmitterInput(userLocation),
      })
      setSubmitted(true)
      setOpen(false)
      setPhotoPayload(null)
      setPreviewUri(null)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Submit failed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!open) {
    return (
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button">
        <Text style={styles.trigger}>Is this information incorrect?</Text>
      </Pressable>
    )
  }

  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button">
        <Text style={styles.trigger}>Is this information incorrect?</Text>
      </Pressable>

      <Modal visible={open} animationType="fade" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <Text style={styles.title}>Correct happy hour info</Text>

            {!user ? (
              <>
                <Text style={styles.hint}>
                  Sign in to upload a photo of the happy hour menu so we can review it.
                </Text>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => {
                    setOpen(false)
                    navigation.navigate('Profile')
                  }}
                >
                  <Text style={styles.primaryButtonText}>Sign in</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.hint}>
                  Happy hour evidence accepted here. Upload a menu photo and we will check it out.
                </Text>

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

            <Pressable style={styles.cancelButton} onPress={() => setOpen(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  trigger: {
    fontFamily: fonts.body,
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  success: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.dark,
  },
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
