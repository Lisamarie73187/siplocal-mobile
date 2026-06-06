import { useCallback, useEffect, useState } from 'react'
import { StatusBar, StyleSheet, View } from 'react-native'
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { SplashGate } from '@/components/SplashOverlay'
import { AppReadyProvider, useAppReady } from '@/hooks/useAppReady'
import { AuthProvider, useAuth } from '@/hooks/useAuth'
import { ProfileOnboardingProvider } from '@/hooks/useProfileOnboarding'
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

  return (
    <View style={styles.root}>
      <ReadyNotifier onReady={onReady} />
      <FavoritesProvider>
        <BottomSheetModalProvider>
          <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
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
      <AppContent onReady={onReady} />
    </AppReadyProvider>
  )
}

function App() {
  const [isReady, setIsReady] = useState(false)
  const [splashMounted, setSplashMounted] = useState(true)
  const handleSplashHidden = useCallback(() => setSplashMounted(false), [])

  useEffect(() => subscribeToAuthLinks(), [])

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AuthProvider>
          <ProfileOnboardingProvider>
            <UserLocationProvider>
              <AppShell onReady={() => setIsReady(true)} />
            </UserLocationProvider>
          </ProfileOnboardingProvider>
        </AuthProvider>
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
