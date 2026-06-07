import { useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type TextStyle,
} from 'react-native'

import {
  PhotoActionButtons,
  SheetModal,
  SignInPrompt,
  sheetStyles,
} from '@/components/MenuPhotoSheet'
import { useAuth } from '@/hooks/useAuth'
import { useMenuPhotoSubmission } from '@/hooks/useMenuPhotoSubmission'
import { submitCrowdMenuPhoto } from '@/lib/submissionsApi'
import { colors, fonts } from '@/theme/tokens'

export interface VenueInfoCorrectionProps {
  venueId: string
  triggerLabel?: string
  triggerTextStyle?: StyleProp<TextStyle>
}

export function VenueInfoCorrection({
  venueId,
  triggerLabel = 'Is this information incorrect?',
  triggerTextStyle,
}: VenueInfoCorrectionProps) {
  const { user, loading: authLoading } = useAuth()
  const { photoPayload, previewUri, submitting, submitted, error, pickPhoto, submit } =
    useMenuPhotoSubmission()
  const [open, setOpen] = useState(false)

  if (authLoading) {
    return null
  }

  if (submitted) {
    return (
      <Text style={sheetStyles.success} accessibilityRole="text">
        Nice catch! Consider yourself a certified Happy Hour Fact Checker. We&apos;ll review your
        update shortly.
      </Text>
    )
  }

  const handleSubmit = (): void => {
    void submit((args) =>
      submitCrowdMenuPhoto({
        venueId,
        imageBase64: args.imageBase64,
        mediaType: args.mediaType,
        submitterLocation: args.submitterLocation,
      }),
    ).then((ok) => {
      if (ok) {
        setOpen(false)
      }
    })
  }

  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button">
        <Text style={[styles.trigger, triggerTextStyle]}>{triggerLabel}</Text>
      </Pressable>

      <SheetModal visible={open} onRequestClose={() => setOpen(false)}>
        <Text style={sheetStyles.title}>Correct happy hour info</Text>

        {!user ? (
          <SignInPrompt
            message="Sign in to upload a photo of the happy hour menu so we can review it."
            onDismiss={() => setOpen(false)}
          />
        ) : (
          <>
            <Text style={sheetStyles.hint}>
              Happy hour evidence accepted here. Upload a menu photo and we will check it out.
            </Text>

            <PhotoActionButtons hasPhoto={photoPayload != null} onPick={pickPhoto} />

            {previewUri ? (
              <Image source={{ uri: previewUri }} style={sheetStyles.preview} resizeMode="cover" />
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
                <Text style={sheetStyles.primaryButtonText}>Submit for review</Text>
              )}
            </Pressable>
          </>
        )}

        <Pressable style={sheetStyles.cancelButton} onPress={() => setOpen(false)}>
          <Text style={sheetStyles.cancelText}>Cancel</Text>
        </Pressable>
      </SheetModal>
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
})
