import { getSupabaseClient } from '@/lib/supabase'
import type { Database } from '@/types/supabase'

export type ProfileVisitorType = Database['public']['Enums']['profile_visitor_type']
export type ProfileGender = Database['public']['Enums']['profile_gender']

export interface ProfileCityOption {
  id: string
  slug: string
  name: string
  state: string
}

export interface UserProfileData {
  displayName: string
  preferredCityId: string | null
  preferredCitySlug: string | null
  preferredCityName: string | null
  visitorType: ProfileVisitorType | null
  dateOfBirth: string | null
  gender: ProfileGender | null
  neighborhoodOrZip: string | null
  notifications: {
    favoriteUpdates: boolean
    startingSoon: boolean
    newVenuesInCity: boolean
  }
  cities: ProfileCityOption[]
}

export interface UpdateUserProfileInput {
  displayName: string
  preferredCityId: string
  visitorType: ProfileVisitorType | null
  dateOfBirth: string | null
  gender: ProfileGender | null
  neighborhoodOrZip: string | null
  notifications: UserProfileData['notifications']
}

function assertValidDateOfBirth(dateOfBirth: string | null): void {
  if (!dateOfBirth) {
    return
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    throw new Error('Use a valid date of birth.')
  }

  const parsed = new Date(`${dateOfBirth}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Use a valid date of birth.')
  }

  const today = new Date()
  today.setHours(23, 59, 59, 999)
  if (parsed > today) {
    throw new Error('Date of birth cannot be in the future.')
  }
}

async function loadActiveCities(): Promise<ProfileCityOption[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('cities')
    .select('id, slug, name, state')
    .eq('is_active', true)
    .order('name')

  if (error) {
    throw error
  }

  return data ?? []
}

export async function completeProfileOnboarding(
  visitorType: ProfileVisitorType,
): Promise<{ message: string }> {
  const supabase = getSupabaseClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error('Sign in to continue.')
  }

  const { error } = await supabase
    .from('profiles')
    .update({ visitor_type: visitorType })
    .eq('id', user.id)

  if (error) {
    throw error
  }

  return { message: 'Welcome aboard!' }
}

export async function getUserProfile(): Promise<UserProfileData> {
  const supabase = getSupabaseClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error('Sign in to view your profile.')
  }

  const [profileResult, cities] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        `
        display_name,
        preferred_city_id,
        visitor_type,
        date_of_birth,
        gender,
        neighborhood_or_zip,
        notify_favorite_updates,
        notify_starting_soon,
        notify_new_venues_in_city,
        cities:preferred_city_id ( slug, name )
      `,
      )
      .eq('id', user.id)
      .single(),
    loadActiveCities(),
  ])

  if (profileResult.error || !profileResult.data) {
    throw profileResult.error ?? new Error('Profile not found.')
  }

  const profile = profileResult.data
  const city = Array.isArray(profile.cities) ? profile.cities[0] : profile.cities

  return {
    displayName: profile.display_name?.trim() || '',
    preferredCityId: profile.preferred_city_id,
    preferredCitySlug: city?.slug ?? null,
    preferredCityName: city?.name ?? null,
    visitorType: profile.visitor_type,
    dateOfBirth: profile.date_of_birth,
    gender: profile.gender,
    neighborhoodOrZip: profile.neighborhood_or_zip?.trim() || null,
    notifications: {
      favoriteUpdates: profile.notify_favorite_updates,
      startingSoon: profile.notify_starting_soon,
      newVenuesInCity: profile.notify_new_venues_in_city,
    },
    cities,
  }
}

export async function updateUserProfile(input: UpdateUserProfileInput): Promise<{ message: string }> {
  assertValidDateOfBirth(input.dateOfBirth)

  const supabase = getSupabaseClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    throw new Error('Sign in to save your profile.')
  }

  const { data: city, error: cityError } = await supabase
    .from('cities')
    .select('id')
    .eq('id', input.preferredCityId)
    .eq('is_active', true)
    .maybeSingle()

  if (cityError || !city) {
    throw new Error('Choose a valid city.')
  }

  const { error: updateError } = await supabase
    .from('profiles')
    .update({
      display_name: input.displayName.trim(),
      preferred_city_id: input.preferredCityId,
      visitor_type: input.visitorType,
      date_of_birth: input.dateOfBirth,
      gender: input.gender ?? null,
      neighborhood_or_zip: input.neighborhoodOrZip,
      notify_favorite_updates: input.notifications.favoriteUpdates,
      notify_starting_soon: input.notifications.startingSoon,
      notify_new_venues_in_city: input.notifications.newVenuesInCity,
    })
    .eq('id', user.id)

  if (updateError) {
    throw updateError
  }

  return { message: 'Profile saved.' }
}
