import { describe, expect, it } from 'vitest'

import {
  estimateBase64ByteLength,
  isMenuPhotoMediaType,
  validateMenuPhotoPayload,
} from './menuPhotoFile'

describe('isMenuPhotoMediaType', () => {
  it('accepts supported image types', () => {
    expect(isMenuPhotoMediaType('image/jpeg')).toBe(true)
    expect(isMenuPhotoMediaType('image/png')).toBe(true)
    expect(isMenuPhotoMediaType('image/webp')).toBe(true)
  })

  it('rejects unsupported types', () => {
    expect(isMenuPhotoMediaType('image/gif')).toBe(false)
  })
})

describe('validateMenuPhotoPayload', () => {
  it('rejects unsupported media types', () => {
    expect(() =>
      validateMenuPhotoPayload({
        imageBase64: 'abc',
        mediaType: 'image/gif' as 'image/jpeg',
      }),
    ).toThrow('Use a JPEG, PNG, or WebP image.')
  })

  it('rejects empty payloads', () => {
    expect(() =>
      validateMenuPhotoPayload({
        imageBase64: 'a',
        mediaType: 'image/jpeg',
      }),
    ).toThrow('Image file looks empty.')
  })
})

describe('estimateBase64ByteLength', () => {
  it('estimates decoded byte length', () => {
    expect(estimateBase64ByteLength('Zm9v')).toBe(3)
  })
})
