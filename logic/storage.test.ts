import { test } from 'node:test'
import { equal, deepEqual } from 'node:assert/strict'
import { emptyState, validateImport, parseStored } from './storage.ts'
import type { Note } from './notes.ts'

const okNote: Note = { id: 'a1', kind: 'falar', text: 'prazo', person: 'Ana', createdOn: '2026-12-14', doneOn: null, discardedOn: null }
const comUmaNota = { ...emptyState(), notes: [okNote], people: ['Ana'] }

test('emptyState', () => deepEqual(emptyState(), { version: 1, notes: [], people: [], settings: { reminderTime: '18:00', lastNotifiedOn: null, lastKind: 'fazer' } }))
test('aceita um estado válido', () => deepEqual(validateImport(comUmaNota), comUmaNota))
test('recusa outra versão', () => equal(validateImport({ ...emptyState(), version: 2 }), null))
test('recusa o que não é objeto', () => equal(validateImport('texto qualquer'), null))
test('um item inválido recusa tudo', () => equal(validateImport({ ...emptyState(), notes: [okNote, { ...okNote, kind: 'outro' }] }), null))
test('recusa data fora do formato', () => equal(validateImport({ ...emptyState(), notes: [{ ...okNote, createdOn: '14/12/2026' }] }), null))
test('recusa texto vazio', () => equal(validateImport({ ...emptyState(), notes: [{ ...okNote, text: '  ' }] }), null))
test('recusa horário inválido', () => equal(validateImport({ ...emptyState(), settings: { ...emptyState().settings, reminderTime: '25:00' } }), null))
test('recusa pessoas que não são texto', () => equal(validateImport({ ...emptyState(), people: [1] }), null))
test('parseStored vazio', () => deepEqual(parseStored(null), { state: emptyState(), corrupt: false }))
test('parseStored quebrado', () => deepEqual(parseStored('{quebrado'), { state: emptyState(), corrupt: true }))
test('parseStored com o que outra aba gravou', () => deepEqual(parseStored(JSON.stringify(comUmaNota)), { state: comUmaNota, corrupt: false }))
