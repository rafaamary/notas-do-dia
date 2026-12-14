import { todayISO } from './dates.ts'
import type { Settings } from './storage.ts'

const reminderAt = (now: Date, time: string) => {
  const [h, m] = time.split(':').map(Number) as [number, number]
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m)
}

export const isReminderTime = (now: Date, reminderTime: string) => now >= reminderAt(now, reminderTime)

// Uma vez por dia; se o horário passou com o computador dormindo, avisa assim que der, no mesmo dia
export const shouldNotify = (now: Date, s: Settings, openFim: number) =>
  openFim > 0 && isReminderTime(now, s.reminderTime) && s.lastNotifiedOn !== todayISO(now)

export function msUntilReminder(now: Date, reminderTime: string) {
  const ms = reminderAt(now, reminderTime).getTime() - now.getTime()
  return ms > 0 ? ms : null
}
