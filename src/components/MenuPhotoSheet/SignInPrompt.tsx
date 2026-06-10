import { useNavigation } from '@react-navigation/native'
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs'
import { Pressable, Text } from 'react-native'

import type { MainTabParamList } from '@/navigation/types'

import { useSheetStyles } from './menuPhotoSheetStyles'

export interface SignInPromptProps {
  message: string
  onDismiss: () => void
}

/** Gate shown when an unauthenticated user opens a submission sheet. */
export function SignInPrompt({ message, onDismiss }: SignInPromptProps) {
  const navigation = useNavigation<BottomTabNavigationProp<MainTabParamList>>()
  const sheetStyles = useSheetStyles()

  return (
    <>
      <Text style={sheetStyles.hint}>{message}</Text>
      <Pressable
        style={sheetStyles.primaryButton}
        onPress={() => {
          onDismiss()
          navigation.navigate('Profile')
        }}
      >
        <Text style={sheetStyles.primaryButtonText}>Sign in</Text>
      </Pressable>
    </>
  )
}
