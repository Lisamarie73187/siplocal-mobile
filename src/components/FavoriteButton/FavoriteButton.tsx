import { CommonActions, useNavigation } from '@react-navigation/native'
import { Heart } from 'lucide-react-native'
import { Pressable, StyleSheet } from 'react-native'

import { useAuth } from '@/hooks/useAuth'
import { useFavorites } from '@/hooks/useFavorites'
import { colors } from '@/theme/tokens'

export interface FavoriteButtonProps {
  venueId: string
}

export function FavoriteButton({ venueId }: FavoriteButtonProps) {
  const navigation = useNavigation()
  const { user } = useAuth()
  const { isFavorite, toggleFavorite } = useFavorites()
  const favorited = isFavorite(venueId)

  const handlePress = (): void => {
    if (!user) {
      navigation.dispatch(
        CommonActions.navigate({
          name: 'MainTabs',
          params: { screen: 'Profile' },
        }),
      )
      return
    }
    void toggleFavorite(venueId)
  }

  return (
    <Pressable
      onPress={handlePress}
      style={styles.button}
      accessibilityRole="button"
      accessibilityLabel={favorited ? 'Remove from favorites' : 'Add to favorites'}
      accessibilityState={{ selected: favorited }}
      hitSlop={8}
    >
      <Heart
        size={22}
        color={favorited ? colors.primary : colors.mutedForeground}
        fill={favorited ? colors.primary : 'transparent'}
        strokeWidth={2}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -8,
    marginTop: -4,
  },
})
