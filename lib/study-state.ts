import type { OrganId } from './anatomy-data'
import { organs } from './anatomy-data'

export type StudyState = {
  saved: OrganId[]
  studied: OrganId[]
}

export const EMPTY_STUDY_STATE: StudyState = {
  saved: [],
  studied: [],
}

function validOrganIds(value: unknown): OrganId[] {
  if (!Array.isArray(value)) return []

  return [...new Set(value.filter((id): id is OrganId =>
    organs.some(organ => organ.id === id)
  ))]
}

export function parseStudyState(raw: string | null): StudyState {
  if (!raw) return EMPTY_STUDY_STATE

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return EMPTY_STUDY_STATE
  }
  if (typeof parsed !== 'object' || parsed === null) {
    return EMPTY_STUDY_STATE
  }

  const record = parsed as Record<string, unknown>
  return {
    saved: validOrganIds(record.saved),
    studied: validOrganIds(record.studied),
  }
}

export function toggleStudiedOrgan(
  state: StudyState,
  key: keyof StudyState,
  organId: OrganId,
): StudyState {
  const organIds = state[key]
  return {
    ...state,
    [key]: organIds.includes(organId)
      ? organIds.filter(id => id !== organId)
      : [...organIds, organId],
  }
}
