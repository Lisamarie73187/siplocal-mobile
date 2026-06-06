import { Platform } from 'react-native'
import {
  launchCamera,
  launchImageLibrary,
  type CameraOptions,
  type ImageLibraryOptions,
} from 'react-native-image-picker'
import { check, PERMISSIONS, request, RESULTS } from 'react-native-permissions'

import { readMenuPhotoAsset } from './readMenuPhotoAsset'
import type { MenuPhotoPayload } from './menuPhotoFile'

export type MenuPhotoSource = 'camera' | 'library'

export interface PickedMenuPhoto {
  payload: MenuPhotoPayload
  previewUri: string | null
}

const PICKER_OPTIONS: CameraOptions & ImageLibraryOptions = {
  mediaType: 'photo',
  includeBase64: true,
  maxWidth: 2048,
  maxHeight: 2048,
  quality: 0.8,
  saveToPhotos: false,
}

async function ensureCameraPermission(): Promise<boolean> {
  const permission =
    Platform.OS === 'ios' ? PERMISSIONS.IOS.CAMERA : PERMISSIONS.ANDROID.CAMERA

  const current = await check(permission)
  if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
    return true
  }

  const result = await request(permission)
  return result === RESULTS.GRANTED || result === RESULTS.LIMITED
}

function pickerErrorMessage(source: MenuPhotoSource, message?: string): string {
  if (message?.trim()) {
    return message
  }

  return source === 'camera'
    ? 'Could not open the camera.'
    : 'Could not open your photo library.'
}

export async function pickMenuPhoto(source: MenuPhotoSource): Promise<PickedMenuPhoto | null> {
  if (source === 'camera') {
    const granted = await ensureCameraPermission()
    if (!granted) {
      throw new Error('Camera permission denied. Allow camera access in Settings and try again.')
    }
  }

  return new Promise((resolve, reject) => {
    const launch = source === 'camera' ? launchCamera : launchImageLibrary

    launch(PICKER_OPTIONS, (response) => {
      if (response.didCancel || !response.assets?.[0]) {
        resolve(null)
        return
      }

      if (response.errorCode) {
        reject(new Error(pickerErrorMessage(source, response.errorMessage)))
        return
      }

      try {
        const asset = response.assets[0]
        resolve({
          payload: readMenuPhotoAsset(asset),
          previewUri: asset.uri ?? null,
        })
      } catch (error) {
        reject(error instanceof Error ? error : new Error('Could not read photo.'))
      }
    })
  })
}
