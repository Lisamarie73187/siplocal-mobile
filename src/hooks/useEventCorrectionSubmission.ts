import { useCallback, useState } from 'react'

import { useUserLocation } from '@/hooks/useUserLocation'
import type { MenuPhotoPayload } from '@/utils/menuPhotoFile/menuPhotoFile'
import { pickMenuPhoto, type MenuPhotoSource } from '@/utils/menuPhotoFile/pickMenuPhoto'
import {
  userLocationToSubmitterInput,
  type SubmitterLocationInput,
} from '@/utils/submitterLocation/submitterLocation'

const MAX_DESCRIPTION_LENGTH = 200

export interface EventCorrectionSubmitArgs {
  description?: string
  imageBase64?: string
  mediaType?: MenuPhotoPayload['mediaType']
  submitterLocation?: SubmitterLocationInput
}

export interface UseEventCorrectionSubmissionResult {
  description: string
  setDescription: (value: string) => void
  photoPayload: MenuPhotoPayload | null
  previewUri: string | null
  submitting: boolean
  submitted: boolean
  error: string | null
  pickPhoto: (source: MenuPhotoSource) => void
  submit: (run: (args: EventCorrectionSubmitArgs) => Promise<unknown>) => Promise<boolean>
  reset: () => void
}

/** State machine for the event "fill us in" correction flow: optional photo + details text. */
export function useEventCorrectionSubmission(): UseEventCorrectionSubmissionResult {
  const { userLocation } = useUserLocation()
  const [description, setDescriptionState] = useState('')
  const [photoPayload, setPhotoPayload] = useState<MenuPhotoPayload | null>(null)
  const [previewUri, setPreviewUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setDescription = useCallback((value: string): void => {
    setDescriptionState(value.slice(0, MAX_DESCRIPTION_LENGTH))
  }, [])

  const reset = useCallback((): void => {
    setDescriptionState('')
    setPhotoPayload(null)
    setPreviewUri(null)
    setSubmitting(false)
    setSubmitted(false)
    setError(null)
  }, [])

  const pickPhoto = useCallback((source: MenuPhotoSource): void => {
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
  }, [])

  const submit = useCallback(
    async (run: (args: EventCorrectionSubmitArgs) => Promise<unknown>): Promise<boolean> => {
      const trimmedDescription = description.trim()

      if (!trimmedDescription && !photoPayload) {
        setError('Add a photo or a few details so we know what to check.')
        return false
      }

      setSubmitting(true)
      setError(null)

      try {
        await run({
          description: trimmedDescription || undefined,
          imageBase64: photoPayload?.imageBase64,
          mediaType: photoPayload?.mediaType,
          submitterLocation: userLocationToSubmitterInput(userLocation),
        })
        setSubmitted(true)
        return true
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'Submit failed.')
        return false
      } finally {
        setSubmitting(false)
      }
    },
    [description, photoPayload, userLocation],
  )

  return {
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
  }
}
