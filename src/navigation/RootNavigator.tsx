import { useCallback } from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme as NavigationTheme } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'

import { useAuth } from '@/hooks/useAuth'
import { useProfileOnboarding } from '@/hooks/useProfileOnboarding'
import { useTheme } from '@/hooks/useTheme'
import type { MainTabParamList, RootStackParamList } from '@/navigation/types'
import { HeartIcon } from '@/components/icons/HeartIcon'
import { ProfileIcon } from '@/components/icons/ProfileIcon'
import { SunsetIcon } from '@/components/icons/SunsetIcon'
import { ExploreScreen } from '@/screens/ExploreScreen'
import { FavoritesScreen } from '@/screens/FavoritesScreen'
import { ProfileScreen } from '@/screens/ProfileScreen'
import { VenueDetailScreen } from '@/screens/VenueDetailScreen'
import { WelcomeScreen } from '@/screens/WelcomeScreen'
import { fonts, type ColorPalette } from '@/theme/tokens'

const Tab = createBottomTabNavigator<MainTabParamList>()
const Stack = createNativeStackNavigator<RootStackParamList>()

function TabIcon({
  label,
  focused,
  colors,
}: {
  label: string
  focused: boolean
  colors: ColorPalette
}) {
  const color = focused ? colors.primary : colors.mutedForeground

  if (label === 'Explore') {
    return <SunsetIcon size={30} color={color} />
  }

  if (label === 'Favorites') {
    return <HeartIcon size={22} color={color} />
  }

  if (label === 'Profile') {
    return <ProfileIcon size={26} color={color} />
  }

  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>•</Text>
  )
}

function MainTabs() {
  const { colors } = useTheme()

  const renderTabIcon = useCallback(
    (label: string, focused: boolean) => <TabIcon label={label} focused={focused} colors={colors} />,
    [colors],
  )

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: {
          fontFamily: fonts.body,
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ focused }) => renderTabIcon(route.name, focused),
      })}
    >
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const { needsOnboarding, loading: onboardingLoading } = useProfileOnboarding()
  const { colors } = useTheme()

  if (authLoading || (user && onboardingLoading)) {
    return (
      <View style={[styles.onboardingGate, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  if (user && needsOnboarding) {
    return <WelcomeScreen />
  }

  return <>{children}</>
}

function useNavigationTheme(): NavigationTheme {
  const { colors, resolvedMode } = useTheme()
  const base = resolvedMode === 'dark' ? DarkTheme : DefaultTheme

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.dark,
      border: colors.border,
      notification: colors.primary,
    },
  }
}

export function RootNavigator({ onNavigationReady }: { onNavigationReady?: () => void }) {
  const navigationTheme = useNavigationTheme()

  return (
    <NavigationContainer theme={navigationTheme} onReady={onNavigationReady}>
      <OnboardingGate>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="VenueDetail"
            component={VenueDetailScreen}
            options={{ presentation: 'transparentModal', animation: 'none' }}
          />
        </Stack.Navigator>
      </OnboardingGate>
    </NavigationContainer>
  )
}

const styles = StyleSheet.create({
  onboardingGate: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
