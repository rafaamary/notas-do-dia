// Datas sempre como 'YYYY-MM-DD' no fuso local; nunca toISOString, que é UTC
export const todayISO = (now = new Date()) => now.toLocaleDateString('sv-SE')

const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number]

export function addDays(iso: string, n: number) {
  const [y, m, d] = parts(iso)
  return todayISO(new Date(y, m - 1, d + n))
}

// Conta em UTC: um dia com mudança de horário de verão teria 23h ou 25h no fuso local
export function daysBetween(from: string, to: string) {
  const utc = (iso: string) => { const [y, m, d] = parts(iso); return Date.UTC(y, m - 1, d) }
  return Math.round((utc(to) - utc(from)) / 86_400_000)
}

export function msUntilNextDay(now: Date) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return next.getTime() - now.getTime()
}

export const formatLong = (iso: string, o: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00`).toLocaleDateString('pt-BR', o)
