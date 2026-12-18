import { describe, expect, it } from 'vitest'
import { EMPTY_STUDY_STATE, parseStudyState, toggleStudiedOrgan } from './study-state'

describe('parseStudyState', () => {
  it('returns an empty state for missing or malformed data', () => {
    expect(parseStudyState(null)).toEqual(EMPTY_STUDY_STATE)
    expect(parseStudyState('{bad json')).toEqual(EMPTY_STUDY_STATE)
    expect(parseStudyState('null')).toEqual(EMPTY_STUDY_STATE)
    expect(parseStudyState('"heart"')).toEqual(EMPTY_STUDY_STATE)
  })

  it('filters unknown IDs and removes duplicates', () => {
    expect(parseStudyState(JSON.stringify({
      saved: ['heart', 'heart', 'unknown'],
      studied: ['lungs', 42],
    }))).toEqual({
      saved: ['heart'],
      studied: ['lungs'],
    })
  })
})

describe('toggleStudiedOrgan', () => {
  it('adds and removes an organ without mutating the original state', () => {
    const original = { saved: [] as const, studied: [] as const }
    const added = toggleStudiedOrgan(
      { saved: [...original.saved], studied: [...original.studied] },
      'studied',
      'heart',
    )

    expect(added.studied).toEqual(['heart'])
    expect(original.studied).toEqual([])

    expect(toggleStudiedOrgan(added, 'studied', 'heart').studied).toEqual([])
  })
})
