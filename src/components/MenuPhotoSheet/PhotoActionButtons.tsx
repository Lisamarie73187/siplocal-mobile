import { Pressable, Text, View } from 'react-native'

import type { MenuPhotoSource } from '@/utils/menuPhotoFile/pickMenuPhoto'

import { sheetStyles } from './menuPhotoSheetStyles'

export interface PhotoActionButtonsProps {
  hasPhoto: boolean
  onPick: (source: MenuPhotoSource) => void
}

/** "Take photo" / "Choose photo" pair, relabeled once a photo is selected. */
export function PhotoActionButtons({ hasPhoto, onPick }: PhotoActionButtonsProps) {
  return (
    <View style={sheetStyles.photoActions}>
      <Pressable
        style={[sheetStyles.secondaryButton, sheetStyles.photoActionButton]}
        onPress={() => onPick('camera')}
      >
        <Text style={sheetStyles.secondaryButtonText}>{hasPhoto ? 'Retake photo' : 'Take photo'}</Text>
      </Pressable>
      <Pressable
        style={[sheetStyles.secondaryButton, sheetStyles.photoActionButton]}
        onPress={() => onPick('library')}
      >
        <Text style={sheetStyles.secondaryButtonText}>
          {hasPhoto ? 'Choose another' : 'Choose photo'}
        </Text>
      </Pressable>
    </View>
  )
}
