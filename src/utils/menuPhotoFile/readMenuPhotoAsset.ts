import type { Asset } from 'react-native-image-picker'

import {
  isMenuPhotoMediaType,
  MENU_PHOTO_MAX_BYTES,
  type MenuPhotoMediaType,
  type MenuPhotoPayload,
  validateMenuPhotoPayload,
} from './menuPhotoFile'

function normalizeMimeType(type: string | undefined): MenuPhotoMediaType | null {
  if (!type) {
    return 'image/jpeg'
  }
  const lower = type.toLowerCase()
  if (lower === 'image/jpg') {
    return 'image/jpeg'
  }
  return isMenuPhotoMediaType(lower) ? lower : null
}

export function readMenuPhotoAsset(asset: Asset): MenuPhotoPayload {
  const mediaType = normalizeMimeType(asset.type)
  if (!mediaType) {
    throw new Error('Use a JPEG, PNG, or WebP photo.')
  }

  if (asset.fileSize != null && asset.fileSize > MENU_PHOTO_MAX_BYTES) {
    throw new Error('Image must be 5 MB or smaller.')
  }

  const base64 = asset.base64
  if (!base64?.trim()) {
    throw new Error('Could not read image data.')
  }

  const payload: MenuPhotoPayload = {
    imageBase64: base64,
    mediaType,
  }
  validateMenuPhotoPayload(payload)
  return payload
}
