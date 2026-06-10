import { useEffect } from 'react'
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, TextInput } from 'react-native'

import {
  PhotoActionButtons,
  SheetModal,
  SignInPrompt,
  useSheetStyles,
} from '@/components/MenuPhotoSheet'
import { useAuth } from '@/hooks/useAuth'
import { useEventCorrectionSubmission } from '@/hooks/useEventCorrectionSubmission'
import { useTheme } from '@/hooks/useTheme'
import { submitEventCorrection } from '@/lib/submissionsApi'
import { fonts, radius, spacing } from '@/theme/tokens'

export interface EventInfoCorrectionProps {
  visible: boolean
  onClose: () => void
  eventId: string
  venueId: string
  venueName: string
  eventTitle: string
}

export function EventInfoCorrection({
  visible,
  onClose,
  eventId,
  venueId,
  venueName,
  eventTitle,
}: EventInfoCorrectionProps) {
  const { colors } = useTheme()
  const sheetStyles = useSheetStyles()
  const { user, loading: authLoading } = useAuth()
  const {
    description,
    setDescription,
    photoPayload,
    previewUri,
    submitting,
    submitted,
    error,
    pickPhoto,
    submit,
    reset,
  } = useEventCorrectionSubmission()

  useEffect(() => {
    if (!visible) {
      reset()
    }
  }, [visible, reset])

  const handleSubmit = (): void => {
    void submit((args) =>
      submitEventCorrection({
        eventId,
        venueId,
        venueName,
        title: eventTitle,
        description: args.description,
        imageBase64: args.imageBase64,
        mediaType: args.mediaType,
        submitterLocation: args.submitterLocation,
      }),
    )
  }

  return (
    <SheetModal visible={visible} onRequestClose={onClose}>
      <Text style={sheetStyles.title}>Fill us in</Text>
      <Text style={[styles.venueName, { color: colors.mutedForeground }]}>{venueName}</Text>

      {submitted ? (
        <>
          <Text style={sheetStyles.success}>
            Thanks for letting us know!! Not all heros wear capes
          </Text>
          <Pressable style={sheetStyles.primaryButton} onPress={onClose}>
            <Text style={sheetStyles.primaryButtonText}>Done</Text>
          </Pressable>
        </>
      ) : authLoading ? (
        <ActivityIndicator color={colors.primary} />
      ) : !user ? (
        <SignInPrompt message="Sign in to let us know about this event." onDismiss={onClose} />
      ) : (
        <>
          <Text style={sheetStyles.hint}>
            Spotted something off, or got the scoop on this event? Add a photo and a few details
            and we&apos;ll check it out.
          </Text>

          <PhotoActionButtons hasPhoto={photoPayload != null} onPick={pickPhoto} />

          {previewUri ? (
            <Image source={{ uri: previewUri }} style={sheetStyles.preview} resizeMode="cover" />
          ) : null}

          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="What's the scoop?"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { borderColor: colors.border, color: colors.dark }]}
            multiline
            numberOfLines={4}
            maxLength={200}
            textAlignVertical="top"
          />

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
  venueName: {
    fontFamily: fonts.body,
    fontSize: 16,
    fontWeight: '600',
    marginTop: -spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.body,
    fontSize: 17,
    minHeight: 96,
  },
})
