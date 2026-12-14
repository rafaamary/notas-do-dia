import { test } from 'node:test'
import { equal, deepEqual } from 'node:assert/strict'
import { parseEntry, resolvePerson, isVisibleOn, ageTag, sectionNotes, groupByPerson, historyDays, type Note } from './notes.ts'

const n = (o: Partial<Note>): Note => ({ id: 'x', kind: 'fazer', text: 't', person: null, createdOn: '2026-12-16', doneOn: null, discardedOn: null, ...o })

test('parseEntry apara o texto', () => deepEqual(parseEntry('  comprar café ', 'fazer'), { kind: 'fazer', text: 'comprar café', personInput: null }))
test('parseEntry: @nome vira falar', () => deepEqual(parseEntry('@ana prazo do relatório', 'fazer'), { kind: 'falar', text: 'prazo do relatório', personInput: 'ana' }))
test('parseEntry: @ sem nome é texto', () => deepEqual(parseEntry('@ texto', 'fim'), { kind: 'fim', text: '@ texto', personInput: null }))
test('parseEntry: @nome sem assunto é texto', () => deepEqual(parseEntry('@ana', 'fazer'), { kind: 'fazer', text: '@ana', personInput: null }))
test('parseEntry: vazio não salva', () => equal(parseEntry('   ', 'fazer'), null))
test('parseEntry: falar sem @', () => deepEqual(parseEntry('ligar', 'falar'), { kind: 'falar', text: 'ligar', personInput: null }))
test('resolvePerson usa a grafia conhecida', () => equal(resolvePerson('ANA', ['Ana', 'Pedro']), 'Ana'))
test('resolvePerson com pessoa nova', () => equal(resolvePerson('joão', ['Ana']), 'joão'))

test('isVisibleOn: aberta aparece do dia em que nasceu em diante', () => {
  const a = n({ createdOn: '2026-12-12' })
  equal(isVisibleOn(a, '2026-12-11'), false)
  equal(isVisibleOn(a, '2026-12-12'), true)
  equal(isVisibleOn(a, '2026-12-16'), true)
})
test('isVisibleOn: concluída fica só no dia da conclusão', () => {
  const a = n({ createdOn: '2026-12-12', doneOn: '2026-12-15' })
  equal(isVisibleOn(a, '2026-12-15'), true)
  equal(isVisibleOn(a, '2026-12-16'), false)
})
test('isVisibleOn: descartada some', () => equal(isVisibleOn(n({ createdOn: '2026-12-12', discardedOn: '2026-12-15' }), '2026-12-15'), false))

test('ageTag por idade', () => {
  equal(ageTag(n({ createdOn: '2026-12-16' }), '2026-12-16'), null)
  deepEqual(ageTag(n({ createdOn: '2026-12-15' }), '2026-12-16'), { days: 1, label: 'de ontem', level: 1 })
  deepEqual(ageTag(n({ createdOn: '2026-12-14' }), '2026-12-16'), { days: 2, label: 'há 2 dias', level: 2 })
  equal(ageTag(n({ createdOn: '2026-12-13' }), '2026-12-16')?.level, 2)
  deepEqual(ageTag(n({ createdOn: '2026-12-12' }), '2026-12-16'), { days: 4, label: 'há 4 dias', level: 3 })
})
test('ageTag de concluída é null', () => equal(ageTag(n({ createdOn: '2026-12-12', doneOn: '2026-12-16' }), '2026-12-16'), null))

test('sectionNotes: antigas primeiro, depois as de hoje na ordem de criação', () => {
  const notes = [
    n({ id: 'hoje1' }), n({ id: 'ontem', createdOn: '2026-12-15' }), n({ id: 'outra', kind: 'fim' }),
    n({ id: 'velha', createdOn: '2026-12-10' }), n({ id: 'hoje2' }),
  ]
  deepEqual(sectionNotes(notes, 'fazer', '2026-12-16').map(x => x.id), ['velha', 'ontem', 'hoje1', 'hoje2'])
})

test('groupByPerson: ordem da primeira anotação, Alguém por último', () => {
  const g = groupByPerson([n({ id: '1', person: 'Pedro' }), n({ id: '2' }), n({ id: '3', person: 'Ana' }), n({ id: '4', person: 'Pedro' })])
  deepEqual(g.map(x => [x.person, x.notes.map(y => y.id)]), [['Pedro', ['1', '4']], ['Ana', ['3']], [null, ['2']]])
})

test('historyDays: só dias passados, mais recente primeiro', () => {
  const notes = [
    n({ id: 'a', doneOn: '2026-12-14' }), n({ id: 'b', discardedOn: '2026-12-15' }),
    n({ id: 'c', doneOn: '2026-12-16' }), n({ id: 'd' }), n({ id: 'e', doneOn: '2026-12-15' }),
  ]
  deepEqual(historyDays(notes, '2026-12-16').map(d => [d.day, d.done.map(x => x.id), d.discarded.map(x => x.id)]), [
    ['2026-12-15', ['e'], ['b']],
    ['2026-12-14', ['a'], []],
  ])
})
