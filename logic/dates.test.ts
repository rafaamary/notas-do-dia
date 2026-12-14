import { test } from 'node:test'
import { equal } from 'node:assert/strict'
import { todayISO, addDays, daysBetween, msUntilNextDay } from './dates.ts'

test('todayISO usa o dia local', () => equal(todayISO(new Date(2026, 11, 14, 23, 30)), '2026-12-14'))
test('addDays atravessa mês e ano', () => equal(addDays('2026-12-31', 1), '2027-01-01'))
test('daysBetween é inteiro em virada de ano e de mês', () => {
  equal(daysBetween('2026-12-31', '2027-01-01'), 1)
  equal(daysBetween('2026-10-31', '2026-11-02'), 2)
  equal(daysBetween('2026-12-14', '2026-12-14'), 0)
})
test('msUntilNextDay', () => equal(msUntilNextDay(new Date(2026, 11, 14, 23, 59, 0)), 60_000))
