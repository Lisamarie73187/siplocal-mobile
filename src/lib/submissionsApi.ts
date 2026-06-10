import { getSupabaseClient } from '@/lib/supabase'
import type { MenuPhotoMediaType } from '@/utils/menuPhotoFile/menuPhotoFile'
import type { SubmitterLocationInput } from '@/utils/submitterLocation/submitterLocation'

// imageBase64 is transport-only. Edge functions decode and upload to the private
// menu-photos / event-photos storage buckets; Postgres rows store storage paths, not image bytes.

export interface SubmitCrowdMenuPhotoInput {
  venueId: string
  imageBase64: string
  mediaType: MenuPhotoMediaType
  submitterLocation?: SubmitterLocationInput
}

export interface SubmitVenueSuggestionInput {
  citySlug: string
  venueName: string
  userDescription?: string
  imageBase64?: string
  mediaType?: MenuPhotoMediaType
  submitterLocation?: SubmitterLocationInput
}

export interface SubmitEventCorrectionInput {
  eventId: string
  venueId: string
  venueName: string
  title: string
  description?: string
  imageBase64?: string
  mediaType?: MenuPhotoMediaType
  submitterLocation?: SubmitterLocationInput
}

interface SubmissionResponse {
  submissionId: string
  message: string
}

function extractErrorMessage(error: unknown, data: unknown): string {
  if (data && typeof data === 'object' && 'error' in data) {
    const message = (data as { error?: unknown }).error
    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === 'string' && message.trim()) {
      return message
    }
  }

  return 'Submit failed.'
}

async function invokeSubmissionFunction(
  name: string,
  body: SubmitCrowdMenuPhotoInput | SubmitVenueSuggestionInput | SubmitEventCorrectionInput,
): Promise<SubmissionResponse> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase.functions.invoke(name, { body })

  if (error) {
    throw new Error(extractErrorMessage(error, data))
  }

  if (!data || typeof data !== 'object' || !('submissionId' in data)) {
    throw new Error(extractErrorMessage(null, data))
  }

  const response = data as SubmissionResponse
  if (!response.submissionId) {
    throw new Error(extractErrorMessage(null, data))
  }

  return response
}

export async function submitCrowdMenuPhoto(
  input: SubmitCrowdMenuPhotoInput,
): Promise<SubmissionResponse> {
  return invokeSubmissionFunction('submit-crowd-menu-photo', input)
}

export async function submitVenueSuggestion(
  input: SubmitVenueSuggestionInput,
): Promise<SubmissionResponse> {
  return invokeSubmissionFunction('submit-venue-suggestion', input)
}

export async function submitEventCorrection(
  input: SubmitEventCorrectionInput,
): Promise<SubmissionResponse> {
  return invokeSubmissionFunction('submit-event-correction', input)
}
