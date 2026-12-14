import { test } from 'node:test'
import { equal, deepEqual } from 'node:assert/strict'
import { createStore } from './store.ts'
import { CORRUPT_KEY, STORAGE_KEY, emptyState } from './storage.ts'
import type { Note } from './notes.ts'

const memory = (init: Record<string, string> = {}, failKeys: string[] = []) => {
  const m = new Map(Object.entries(init))
  return {
    m,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => { if (failKeys.some(f => k.startsWith(f))) throw new Error('QuotaExceeded'); m.set(k, v) },
    keys: () => [...m.keys()],
  }
}
const note = (id: string): Note => ({ id, kind: 'fazer', text: id, person: null, createdOn: '2026-12-14', doneOn: null, discardedOn: null })

test('sem conseguir guardar a cópia do corrompido, não sobrescreve os dados', () => {
  const s = memory({ [STORAGE_KEY]: '{x' }, [CORRUPT_KEY])
  const store = createStore(s)
  store.mutate(st => { st.notes.push(note('a')) })
  equal(s.getItem(STORAGE_KEY), '{x')
  equal(store.saveError, true)
  equal(store.corrupt, true)
})

test('uma segunda corrupção não apaga a primeira cópia', () => {
  const s = memory({ [STORAGE_KEY]: '{segunda', [CORRUPT_KEY]: '{primeira' })
  createStore(s).mutate(() => {})
  equal(s.getItem(CORRUPT_KEY), '{primeira')
  equal(s.keys().filter(k => k.startsWith(CORRUPT_KEY + ':')).map(k => s.getItem(k)).join(), '{segunda')
})

test('reler antes de gravar não duplica a cópia do corrompido', () => {
  const s = memory({ [STORAGE_KEY]: '{x' })
  const store = createStore(s)
  store.load(); store.load()
  equal(s.keys().filter(k => k.startsWith(CORRUPT_KEY)).length, 1)
})

test('uma aba desatualizada não apaga o que a outra gravou', () => {
  const s = memory({ [STORAGE_KEY]: JSON.stringify(emptyState()) })
  const a = createStore(s), b = createStore(s)
  a.mutate(st => { st.notes.push(note('da-aba-a')) })
  b.mutate(st => { st.notes.push(note('da-aba-b')) })   // b nunca recebeu o evento storage
  deepEqual(JSON.parse(s.getItem(STORAGE_KEY)!).notes.map((n: Note) => n.id), ['da-aba-a', 'da-aba-b'])
})

test('falha ao gravar liga saveError', () => {
  const s = memory({}, [STORAGE_KEY])
  const store = createStore(s)
  store.mutate(st => { st.notes.push(note('a')) })
  equal(store.saveError, true)
})
