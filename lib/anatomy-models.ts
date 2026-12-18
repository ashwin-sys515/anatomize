import type { OrganId } from './anatomy-data'

export type AnatomyPreset = 'anterior' | 'posterior' | 'left-lateral' | 'right-lateral' | 'superior'

export type AnatomyAsset = {
  id: OrganId
  status: 'procedural' | 'available'
  glbPath?: string
  license?: string
  reviewedBy?: string
}

export const anatomyAssets: AnatomyAsset[] = [
  { id: 'heart', status: 'procedural' },
  { id: 'lungs', status: 'procedural' },
  { id: 'brain', status: 'procedural' },
  { id: 'liver', status: 'procedural' },
  { id: 'stomach', status: 'procedural' },
  { id: 'intestines', status: 'procedural' },
  { id: 'kidneys', status: 'procedural' },
]

export const cameraPresets: Record<AnatomyPreset, {
  position: [number, number, number]
  target: [number, number, number]
  label: string
}> = {
  anterior: { position: [0, -0.2, 18], target: [0, -0.2, 0], label: 'Anterior' },
  posterior: { position: [0, -0.2, -18], target: [0, -0.2, 0], label: 'Posterior' },
  'left-lateral': { position: [-18, -0.2, 0], target: [0, -0.2, 0], label: 'Left lateral' },
  'right-lateral': { position: [18, -0.2, 0], target: [0, -0.2, 0], label: 'Right lateral' },
  superior: { position: [0, 15, 5], target: [0, 0.3, 0], label: 'Superior' },
}
