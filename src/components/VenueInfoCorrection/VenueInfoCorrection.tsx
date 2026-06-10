import { type ReactNode, useState } from 'react'
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import {
  PhotoActionButtons,
  SheetModal,
  SignInPrompt,
  useSheetStyles,
} from '@/components/MenuPhotoSheet'
import { useAuth } from '@/hooks/useAuth'
import { useMenuPhotoSubmission } from '@/hooks/useMenuPhotoSubmission'
import { useTheme } from '@/hooks/useTheme'
import { submitCrowdMenuPhoto } from '@/lib/submissionsApi'
import { fonts } from '@/theme/tokens'

export interface VenueInfoCorrectionProps {
  venueId: string
  triggerLabel?: string
  triggerTextStyle?: StyleProp<TextStyle>
  triggerStyle?: StyleProp<ViewStyle>
  triggerContent?: ReactNode
}

export function VenueInfoCorrection({
  venueId,
  triggerLabel = 'Is this information incorrect?',
  triggerTextStyle,
  triggerStyle,
  triggerContent,
}: VenueInfoCorrectionProps) {
  const { colors } = useTheme()
  const sheetStyles = useSheetStyles()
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
        Nice catch! Not all heroes wear capes. We will review your submission shortly.
      </Text>
    )
  }

  const handleSubmit = (): void => {
    void submit((args) =>
      submitCrowdMenuPhoto({
        venueId,
        imageBase64: args.imageBase64!,
        mediaType: args.mediaType!,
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
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={triggerStyle}>
        {triggerContent ?? (
          <Text style={[styles.trigger, { color: colors.primary }, triggerTextStyle]}>{triggerLabel}</Text>
        )}
      </Pressable>

      <SheetModal visible={open} onRequestClose={() => setOpen(false)}>
        <Text style={sheetStyles.title}>Happy Hour Evidence Accepted Here</Text>

        {!user ? (
          <SignInPrompt
            message="Sign in to upload a photo of the happy hour menu so we can review it."
            onDismiss={() => setOpen(false)}
          />
        ) : (
          <>
            <Text style={sheetStyles.hint}>
              Upload a menu photo and we will check it out.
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
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
})
