import type { Kind, Note } from './notes.ts'

export type Settings = { reminderTime: string; lastNotifiedOn: string | null; lastKind: Kind }
export type State = { version: 1; notes: Note[]; people: string[]; settings: Settings }

export const STORAGE_KEY = 'notas-do-dia:v1'
export const CORRUPT_KEY = 'notas-do-dia:corrompido'

export const emptyState = (): State => ({
  version: 1,
  notes: [],
  people: [],
  settings: { reminderTime: '18:00', lastNotifiedOn: null, lastKind: 'fazer' },
})

const KINDS: Kind[] = ['fazer', 'falar', 'fim']
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isText = (v: unknown): v is string => typeof v === 'string' && v.trim() !== ''
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)
const isDayOrNull = (v: unknown) => v === null || isDay(v)
const isKind = (v: unknown): v is Kind => KINDS.includes(v as Kind)

function note(v: unknown): Note | null {
  if (!isObj(v)) return null
  const { id, kind, text, person, createdOn, doneOn, discardedOn } = v
  if (!isText(id) || !isKind(kind) || !isText(text) || !(person === null || isText(person))) return null
  if (!isDay(createdOn) || !isDayOrNull(doneOn) || !isDayOrNull(discardedOn)) return null
  return { id, kind, text, person, createdOn, doneOn: doneOn as string | null, discardedOn: discardedOn as string | null }
}

// Tudo ou nada: um item ruim recusa o arquivo inteiro, para nunca importar pela metade
export function validateImport(data: unknown): State | null {
  if (!isObj(data) || data.version !== 1) return null
  const { notes, people, settings } = data
  if (!Array.isArray(notes) || !Array.isArray(people) || !people.every(isText) || !isObj(settings)) return null
  const parsed = notes.map(note)
  if (parsed.some(n => n === null)) return null
  const { reminderTime, lastNotifiedOn, lastKind } = settings
  if (typeof reminderTime !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(reminderTime)) return null
  if (!isDayOrNull(lastNotifiedOn) || !isKind(lastKind)) return null
  return {
    version: 1,
    notes: parsed as Note[],
    people: [...people],
    settings: { reminderTime, lastNotifiedOn: lastNotifiedOn as string | null, lastKind },
  }
}

export function parseStored(raw: string | null): { state: State; corrupt: boolean } {
  if (raw === null) return { state: emptyState(), corrupt: false }
  let state: State | null = null
  try { state = validateImport(JSON.parse(raw)) } catch { /* cai no corrupt abaixo */ }
  return state ? { state, corrupt: false } : { state: emptyState(), corrupt: true }
}
