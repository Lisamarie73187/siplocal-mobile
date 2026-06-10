import { useCallback, useState } from 'react'

import { useUserLocation } from '@/hooks/useUserLocation'
import type { MenuPhotoPayload } from '@/utils/menuPhotoFile/menuPhotoFile'
import { pickMenuPhoto, type MenuPhotoSource } from '@/utils/menuPhotoFile/pickMenuPhoto'
import {
  userLocationToSubmitterInput,
  type SubmitterLocationInput,
} from '@/utils/submitterLocation/submitterLocation'

export interface MenuPhotoSubmitArgs {
  imageBase64: string | undefined
  mediaType: MenuPhotoPayload['mediaType'] | undefined
  submitterLocation?: SubmitterLocationInput
}

const MISSING_PHOTO_MESSAGE = 'Add a photo of the happy hour menu or specials board.'

export interface UseMenuPhotoSubmissionResult {
  photoPayload: MenuPhotoPayload | null
  previewUri: string | null
  submitting: boolean
  submitted: boolean
  error: string | null
  pickPhoto: (source: MenuPhotoSource) => void
  submit: (run: (args: MenuPhotoSubmitArgs) => Promise<unknown>, options?: { photoRequired?: boolean }) => Promise<boolean>
  setError: (message: string | null) => void
  reset: () => void
}

/**
 * Shared state machine for menu-photo submissions (crowd correction + venue suggestion):
 * camera/library pick, preview, submit with the user's location, and error/success state.
 */
export function useMenuPhotoSubmission(): UseMenuPhotoSubmissionResult {
  const { userLocation } = useUserLocation()
  const [photoPayload, setPhotoPayload] = useState<MenuPhotoPayload | null>(null)
  const [previewUri, setPreviewUri] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reset = useCallback((): void => {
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
    async (
      run: (args: MenuPhotoSubmitArgs) => Promise<unknown>,
      options: { photoRequired?: boolean } = { photoRequired: true },
    ): Promise<boolean> => {
      if (options.photoRequired !== false && !photoPayload) {
        setError(MISSING_PHOTO_MESSAGE)
        return false
      }

      setSubmitting(true)
      setError(null)

      try {
        await run({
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
    [photoPayload, userLocation],
  )

  return {
    photoPayload,
    previewUri,
    submitting,
    submitted,
    error,
    pickPhoto,
    submit,
    setError,
    reset,
  }
}
