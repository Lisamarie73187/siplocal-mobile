import { Pressable, Text, View } from 'react-native'
import { Camera, Image } from 'lucide-react-native'

import type { MenuPhotoSource } from '@/utils/menuPhotoFile/pickMenuPhoto'
import { useTheme } from '@/hooks/useTheme'

import { useSheetStyles } from './menuPhotoSheetStyles'

export interface PhotoActionButtonsProps {
  hasPhoto: boolean
  onPick: (source: MenuPhotoSource) => void
}

/** "Take photo" / "Choose photo" pair, relabeled once a photo is selected. */
export function PhotoActionButtons({ hasPhoto, onPick }: PhotoActionButtonsProps) {
  const { colors } = useTheme()
  const sheetStyles = useSheetStyles()

  return (
    <View style={sheetStyles.photoActions}>
      <Pressable
        style={[sheetStyles.secondaryButton, sheetStyles.photoActionButton]}
        onPress={() => onPick('camera')}
      >
        <Camera size={18} color={colors.primary} strokeWidth={2} />
        <Text style={sheetStyles.secondaryButtonText}>{hasPhoto ? 'Retake photo' : 'Take photo'}</Text>
      </Pressable>
      <Pressable
        style={[sheetStyles.secondaryButton, sheetStyles.photoActionButton]}
        onPress={() => onPick('library')}
      >
        <Image size={18} color={colors.primary} strokeWidth={2} />
        <Text style={sheetStyles.secondaryButtonText}>
          {hasPhoto ? 'Choose another' : 'Choose photo'}
        </Text>
      </Pressable>
    </View>
  )
}
