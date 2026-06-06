import type { Asset } from 'react-native-image-picker'
import { describe, expect, it } from 'vitest'

import { MENU_PHOTO_MAX_BYTES } from './menuPhotoFile'
import { readMenuPhotoAsset } from './readMenuPhotoAsset'

// Decodes to 48 bytes — above validateMenuPhotoPayload's 32-byte minimum.
const VALID_BASE64 = 'A'.repeat(64)

function mockAsset(overrides: Partial<Asset> = {}): Asset {
  return {
    uri: 'file:///photo.jpg',
    type: 'image/jpeg',
    base64: VALID_BASE64,
    ...overrides,
  }
}

describe('readMenuPhotoAsset', () => {
  it('returns a validated payload for supported images', () => {
    const payload = readMenuPhotoAsset(mockAsset())

    expect(payload.mediaType).toBe('image/jpeg')
    expect(payload.imageBase64).toBe(VALID_BASE64)
  })

  it('rejects unsupported MIME types', () => {
    expect(() => readMenuPhotoAsset(mockAsset({ type: 'image/gif' }))).toThrow(
      'Use a JPEG, PNG, or WebP photo.',
    )
  })

  it('rejects oversize fileSize when provided by the picker', () => {
    expect(() =>
      readMenuPhotoAsset(
        mockAsset({
          fileSize: MENU_PHOTO_MAX_BYTES + 1,
          base64: VALID_BASE64,
        }),
      ),
    ).toThrow('Image must be 5 MB or smaller.')
  })

  it('rejects oversize base64 when fileSize is missing', () => {
    const oversizeBase64 = 'A'.repeat(Math.ceil((MENU_PHOTO_MAX_BYTES * 4) / 3) + 4)

    expect(() =>
      readMenuPhotoAsset(
        mockAsset({
          fileSize: undefined,
          base64: oversizeBase64,
        }),
      ),
    ).toThrow('Image must be 5 MB or smaller.')
  })

  it('rejects missing base64 data', () => {
    expect(() => readMenuPhotoAsset(mockAsset({ base64: undefined }))).toThrow(
      'Could not read image data.',
    )
  })
})
