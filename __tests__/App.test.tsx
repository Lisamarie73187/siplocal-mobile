import React from 'react'
import ReactTestRenderer from 'react-test-renderer'

jest.mock('react-native-worklets', () => ({
  runOnJS: (fn: () => void) => fn,
  runOnUI: (fn: () => void) => fn,
  createSerializable: <T,>(value: T) => value,
}))

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'))

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)

jest.mock('@gorhom/bottom-sheet', () => {
  const { View } = require('react-native')
  return {
    BottomSheetModalProvider: View,
  }
})

jest.mock('@/components/SplashOverlay', () => ({
  SplashGate: () => null,
}))

jest.mock('react-native-gesture-handler', () => {
  const { View } = require('react-native')
  return {
    GestureHandlerRootView: View,
    Gesture: { Pan: () => ({ enabled: () => ({ onUpdate: () => ({ onEnd: () => ({}) }) }) }) },
    GestureDetector: ({ children }: { children: React.ReactNode }) => children,
  }
})

import App from '../App'

jest.mock('@/navigation/RootNavigator', () => ({
  RootNavigator: () => null,
}))

jest.mock('@/hooks/useAuth', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    loading: false,
    user: null,
    session: null,
    error: null,
    refreshSession: async () => {},
    signOut: async () => {},
  }),
}))

jest.mock('@/hooks/useProfileOnboarding', () => ({
  ProfileOnboardingProvider: ({ children }: { children: React.ReactNode }) => children,
  useProfileOnboarding: () => ({
    needsOnboarding: false,
    loading: false,
    refetch: async () => {},
  }),
}))

jest.mock('@/hooks/useUserLocation', () => ({
  UserLocationProvider: ({ children }: { children: React.ReactNode }) => children,
  useUserLocation: () => ({
    userLocation: null,
    loading: false,
    error: null,
    requestLocation: () => {},
    clearError: () => {},
  }),
}))

jest.mock('@/hooks/useFavorites', () => ({
  FavoritesProvider: ({ children }: { children: React.ReactNode }) => children,
  useFavorites: () => ({
    favoriteVenues: [],
    loading: false,
    refetch: async () => {},
  }),
}))

jest.mock('@/hooks/useAppReady', () => ({
  AppReadyProvider: ({ children }: { children: React.ReactNode }) => children,
  useAppReady: () => ({
    isReady: true,
    markNavigationReady: () => {},
    markContentReady: () => {},
  }),
}))

jest.mock('@/lib/linking', () => ({
  subscribeToAuthLinks: () => () => {},
}))

test('renders app root', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />)
  })
})
