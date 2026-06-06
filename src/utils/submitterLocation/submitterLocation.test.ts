import { describe, expect, it } from 'vitest'

import {
  submitterLocationDbFields,
  userLocationToSubmitterInput,
} from './submitterLocation'

describe('userLocationToSubmitterInput', () => {
  it('returns undefined when location is null', () => {
    expect(userLocationToSubmitterInput(null)).toBeUndefined()
  })

  it('maps latitude and longitude to lat and lng', () => {
    expect(
      userLocationToSubmitterInput({ latitude: 44.0582, longitude: -121.3153 }),
    ).toEqual({ lat: 44.0582, lng: -121.3153 })
  })
})

describe('submitterLocationDbFields', () => {
  it('returns null columns when location is missing', () => {
    expect(submitterLocationDbFields(undefined)).toEqual({
      submitter_lat: null,
      submitter_lng: null,
    })
  })

  it('persists submitter coordinates', () => {
    expect(submitterLocationDbFields({ lat: 44.05, lng: -121.31 })).toEqual({
      submitter_lat: 44.05,
      submitter_lng: -121.31,
    })
  })
})
