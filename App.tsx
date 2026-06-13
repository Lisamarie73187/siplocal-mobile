import { useCallback, useEffect, useState } from 'react'
import { StatusBar, StyleSheet, View } from 'react-native'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import { SplashGate } from '@/components/SplashOverlay'
import { ActiveCityProvider } from '@/hooks/useActiveCity'
import { AppReadyProvider, useAppReady } from '@/hooks/useAppReady'
import { AuthProvider, useAuth } from '@/hooks/useAuth'
import { ProfileOnboardingProvider } from '@/hooks/useProfileOnboarding'
import { ThemeProvider, useTheme } from '@/hooks/useTheme'
import { UserLocationProvider } from '@/hooks/useUserLocation'
import { FavoritesProvider } from '@/hooks/useFavorites'
import { subscribeToAuthLinks } from '@/lib/linking'
import { RootNavigator } from '@/navigation/RootNavigator'
import { colors } from '@/theme/tokens'

function ReadyNotifier({ onReady }: { onReady: () => void }) {
  const { isReady } = useAppReady()

  useEffect(() => {
    if (isReady) {
      onReady()
    }
  }, [isReady, onReady])

  return null
}

function AppContent({ onReady }: { onReady: () => void }) {
  const { markNavigationReady } = useAppReady()
  const { resolvedMode, colors: themeColors } = useTheme()

  return (
    <View style={[styles.root, { backgroundColor: themeColors.background }]}>
      <ReadyNotifier onReady={onReady} />
      <FavoritesProvider>
        <BottomSheetModalProvider>
          <StatusBar
            barStyle={resolvedMode === 'dark' ? 'light-content' : 'dark-content'}
            backgroundColor={themeColors.background}
          />
          <RootNavigator onNavigationReady={markNavigationReady} />
        </BottomSheetModalProvider>
      </FavoritesProvider>
    </View>
  )
}

function AppShell({ onReady }: { onReady: () => void }) {
  const { loading: authLoading } = useAuth()

  return (
    <AppReadyProvider authLoading={authLoading}>
      <ThemeProvider>
        <AppContent onReady={onReady} />
      </ThemeProvider>
    </AppReadyProvider>
  )
}

const queryClient = new QueryClient()

function App() {
  const [isReady, setIsReady] = useState(false)
  const [splashMounted, setSplashMounted] = useState(true)
  const handleSplashHidden = useCallback(() => setSplashMounted(false), [])

  useEffect(() => subscribeToAuthLinks(), [])

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ProfileOnboardingProvider>
            <UserLocationProvider>
              <ActiveCityProvider>
                <AppShell onReady={() => setIsReady(true)} />
              </ActiveCityProvider>
            </UserLocationProvider>
          </ProfileOnboardingProvider>
        </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
      {splashMounted ? (
        <SplashGate visible={!isReady} onHidden={handleSplashHidden} />
      ) : null}
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
})

export default App
