import { getSupabaseClient } from '@/lib/supabase'

export interface CityOption {
  id: string
  slug: string
  name: string
  timezone: string
  center_lat: number
  center_lng: number
}

export async function loadActiveCities(): Promise<CityOption[]> {
  const supabase = getSupabaseClient()
  const { data, error } = await supabase
    .from('cities')
    .select('id, slug, name, timezone, center_lat, center_lng')
    .eq('is_active', true)
    .order('name')

  if (error) {
    throw error
  }

  return data ?? []
}
