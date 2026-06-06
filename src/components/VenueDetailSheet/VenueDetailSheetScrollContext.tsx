import { createContext } from 'react'
import type { GestureType } from 'react-native-gesture-handler'
import type { SharedValue } from 'react-native-reanimated'

export interface VenueDetailSheetScrollContextValue {
  scrollY: SharedValue<number>
  nativeScrollGesture: GestureType
}

export const VenueDetailSheetScrollContext =
  createContext<VenueDetailSheetScrollContextValue | null>(null)
