import { msUntilNextDay, todayISO } from '~/logic/dates.ts'

// "Hoje" que vira sozinho à meia-noite; no celular o timer congela, então também confere ao voltar para a aba
const today = ref(todayISO())
let started = false

function refresh() { today.value = todayISO() }

function schedule() {
  setTimeout(() => { refresh(); schedule() }, msUntilNextDay(new Date()) + 500)
}

export function useToday() {
  if (!started && import.meta.client) {
    started = true
    schedule()
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh() })
  }
  return readonly(today)
}
