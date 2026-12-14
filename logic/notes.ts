import { daysBetween } from './dates.ts'

export type Kind = 'fazer' | 'falar' | 'fim'
export type Note = {
  id: string
  kind: Kind
  text: string
  person: string | null
  createdOn: string
  doneOn: string | null
  discardedOn: string | null
}
export type AgeTag = { days: number; label: string; level: 1 | 2 | 3 } | null

// "@ana prazo do relatório": nome colado no @ e um assunto depois; o resto é texto comum
export function parseEntry(raw: string, selected: Kind): { kind: Kind; text: string; personInput: string | null } | null {
  const text = raw.trim()
  if (!text) return null
  const m = /^@(\S+)\s+(\S.*)$/.exec(text)
  if (m) return { kind: 'falar', text: m[2]!, personInput: m[1]! }
  return { kind: selected, text, personInput: null }
}

export const resolvePerson = (input: string, people: string[]) =>
  people.find(p => p.toLocaleLowerCase('pt-BR') === input.toLocaleLowerCase('pt-BR')) ?? input

const isOpen = (n: Note) => !n.doneOn && !n.discardedOn

export const isVisibleOn = (n: Note, day: string) =>
  n.createdOn <= day && (isOpen(n) || n.doneOn === day)

export function ageTag(n: Note, day: string): AgeTag {
  if (!isOpen(n)) return null
  const days = daysBetween(n.createdOn, day)
  if (days < 1) return null
  return { days, label: days === 1 ? 'de ontem' : `há ${days} dias`, level: days === 1 ? 1 : days <= 3 ? 2 : 3 }
}

// A lista guardada já está em ordem de criação; o sort é estável, então só a data decide
export const sectionNotes = (notes: Note[], kind: Kind, day: string) =>
  notes.filter(n => n.kind === kind && isVisibleOn(n, day)).sort((a, b) => a.createdOn.localeCompare(b.createdOn))

export function groupByPerson(notes: Note[]) {
  const groups = new Map<string | null, Note[]>()
  for (const n of notes) groups.set(n.person, [...(groups.get(n.person) ?? []), n])
  const someone = groups.get(null)
  groups.delete(null)
  const list = [...groups].map(([person, notes]) => ({ person, notes }))
  return someone ? [...list, { person: null, notes: someone }] : list
}

export function historyDays(notes: Note[], today: string) {
  const days = new Map<string, { day: string; done: Note[]; discarded: Note[] }>()
  const at = (day: string) => days.get(day) ?? days.set(day, { day, done: [], discarded: [] }).get(day)!
  for (const n of notes) {
    if (n.doneOn && n.doneOn < today) at(n.doneOn).done.push(n)
    if (n.discardedOn && n.discardedOn < today) at(n.discardedOn).discarded.push(n)
  }
  return [...days.values()].sort((a, b) => b.day.localeCompare(a.day))
}
