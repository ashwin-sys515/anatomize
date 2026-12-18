import { describe, expect, it } from 'vitest'
import { anatomyAssets, cameraPresets } from './anatomy-models'

describe('anatomy model registry', () => {
  it('has an entry for every supported organ', () => {
    expect(anatomyAssets.map(asset => asset.id)).toEqual([
      'heart',
      'lungs',
      'brain',
      'liver',
      'stomach',
      'intestines',
      'kidneys',
    ])
  })

  it('provides five distinct camera presets', () => {
    expect(Object.keys(cameraPresets)).toHaveLength(5)
    expect(cameraPresets.anterior.position).toEqual([0, -0.2, 18])
    expect(cameraPresets.posterior.position).toEqual([0, -0.2, -18])
  })
})
