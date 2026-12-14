import { test } from 'node:test'
import { equal } from 'node:assert/strict'
import { isReminderTime, shouldNotify, msUntilReminder } from './reminder.ts'
import type { Settings } from './storage.ts'

const s: Settings = { reminderTime: '18:00', lastNotifiedOn: null, lastKind: 'fazer' }

test('antes do horário', () => equal(isReminderTime(new Date(2026, 11, 14, 17, 59), '18:00'), false))
test('no horário', () => equal(isReminderTime(new Date(2026, 11, 14, 18, 0), '18:00'), true))
test('avisa depois do horário com itens abertos', () => equal(shouldNotify(new Date(2026, 11, 14, 18, 1), s, 2), true))
test('não avisa sem itens', () => equal(shouldNotify(new Date(2026, 11, 14, 18, 1), s, 0), false))
test('recarregar não repete o aviso', () => equal(shouldNotify(new Date(2026, 11, 14, 18, 1), { ...s, lastNotifiedOn: '2026-12-14' }, 2), false))
test('computador que acordou tarde ainda avisa', () => equal(shouldNotify(new Date(2026, 11, 14, 22, 0), { ...s, lastNotifiedOn: '2026-12-13' }, 1), true))
test('não avisa antes do horário', () => equal(shouldNotify(new Date(2026, 11, 14, 9, 0), s, 3), false))
test('tempo até o horário', () => equal(msUntilReminder(new Date(2026, 11, 14, 17, 0), '18:00'), 3_600_000))
test('horário de hoje já passou', () => equal(msUntilReminder(new Date(2026, 11, 14, 19, 0), '18:00'), null))
