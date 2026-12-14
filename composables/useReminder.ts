import { todayISO } from '~/logic/dates.ts'
import { sectionNotes } from '~/logic/notes.ts'
import { isReminderTime, shouldNotify } from '~/logic/reminder.ts'

// Confere a cada 30s em vez de agendar o horário exato: sobrevive a computador dormindo e a mudança de horário.
// shortcut: aba em segundo plano pode atrasar até ~1 min (o navegador espaça os timers); suficiente para um lembrete.
const active = ref(false)
let started = false

export function useReminder() {
  const { state, setSettings } = useNotes()
  const day = useToday()

  function check() {
    const now = new Date()
    const s = state.value.settings
    active.value = isReminderTime(now, s.reminderTime)
    const open = sectionNotes(state.value.notes, 'fim', day.value).filter(n => !n.doneOn).length
    if (!shouldNotify(now, s, open)) return
    if (!('Notification' in window) || Notification.permission !== 'granted') return
    new Notification('Notas do Dia', { body: `${open} ${open === 1 ? 'coisa' : 'coisas'} para lembrar antes de fechar o dia`, tag: 'fim-do-dia' })
    setSettings({ lastNotifiedOn: todayISO(now) })
  }

  if (!started && import.meta.client) {
    started = true
    check()
    setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    watch([day, () => state.value.settings.reminderTime], check)
  }
  return { active: readonly(active) }
}
