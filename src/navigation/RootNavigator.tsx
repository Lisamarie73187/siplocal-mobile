import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { DefaultTheme, NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { ActivityIndicator, Text, View } from 'react-native'

import { useAuth } from '@/hooks/useAuth'
import { useProfileOnboarding } from '@/hooks/useProfileOnboarding'
import type { MainTabParamList, RootStackParamList } from '@/navigation/types'
import { ExploreScreen } from '@/screens/ExploreScreen'
import { FavoritesScreen } from '@/screens/FavoritesScreen'
import { ProfileScreen } from '@/screens/ProfileScreen'
import { VenueDetailScreen } from '@/screens/VenueDetailScreen'
import { WelcomeScreen } from '@/screens/WelcomeScreen'
import { colors, fonts } from '@/theme/tokens'

const Tab = createBottomTabNavigator<MainTabParamList>()
const Stack = createNativeStackNavigator<RootStackParamList>()

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Explore: '🌅',
    Favorites: '❤️',
    Profile: '👤',
  }
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
      {icons[label] ?? '•'}
    </Text>
  )
}

function MainTabs() {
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
        tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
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

  if (authLoading || (user && onboardingLoading)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    )
  }

  if (user && needsOnboarding) {
    return <WelcomeScreen />
  }

  return <>{children}</>
}

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.card,
    text: colors.dark,
    border: colors.border,
    notification: colors.primary,
  },
}

export function RootNavigator({ onNavigationReady }: { onNavigationReady?: () => void }) {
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
