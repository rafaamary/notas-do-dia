import { todayISO } from '~/logic/dates.ts'
import { parseEntry, resolvePerson, type Kind, type Note } from '~/logic/notes.ts'
import { CORRUPT_KEY, STORAGE_KEY, parseStored, type Settings, type State } from '~/logic/storage.ts'

// Um estado só para o app inteiro (como useToast); o localStorage é a fonte de verdade entre abas
const state = ref<State>(parseStored(null).state)
const saveError = ref(false)
const corrupt = ref(false)
let loaded = false

function load() {
  const raw = localStorage.getItem(STORAGE_KEY)
  const r = parseStored(raw)
  // Nunca sobrescrever o que não deu para ler: guarda o texto cru antes de qualquer escrita
  if (r.corrupt && raw !== null) {
    try { localStorage.setItem(CORRUPT_KEY, raw) } catch { /* sem espaço: o aviso de corrompido já aparece */ }
    corrupt.value = true
  }
  state.value = r.state
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.value))
    saveError.value = false
  } catch {
    saveError.value = true
  }
}

function mutate(fn: (s: State) => void) {
  fn(state.value)
  save()
}

const find = (id: string) => state.value.notes.find(n => n.id === id)

function rememberPerson(s: State, input: string | null) {
  if (input === null) return null
  const name = resolvePerson(input, s.people)
  if (!s.people.includes(name)) s.people.push(name)
  return name
}

export function useNotes() {
  if (!loaded && import.meta.client) {
    loaded = true
    load()
    window.addEventListener('storage', e => { if (e.key === STORAGE_KEY) load() })
  }

  function add(raw: string, selected: Kind) {
    const entry = parseEntry(raw, selected)
    if (!entry) return false
    const first = state.value.notes.length === 0
    mutate(s => {
      const person = rememberPerson(s, entry.personInput)
      s.notes.push({ id: crypto.randomUUID(), kind: entry.kind, text: entry.text, person, createdOn: todayISO(), doneOn: null, discardedOn: null })
      s.settings.lastKind = selected
    })
    // Pede para o navegador não apagar os dados sozinho quando faltar espaço
    if (first) navigator.storage?.persist?.().catch(() => {})
    return true
  }

  function update(id: string, patch: Partial<Pick<Note, 'text' | 'kind' | 'person'>>) {
    mutate(s => {
      const n = find(id)
      if (!n) return
      if (patch.text !== undefined && patch.text.trim()) n.text = patch.text.trim()
      if (patch.kind) n.kind = patch.kind
      if (patch.person !== undefined) n.person = patch.person?.trim() ? rememberPerson(s, patch.person.trim()) : null
      if (n.kind !== 'falar') n.person = null
    })
  }

  function toggleDone(id: string) {
    mutate(() => { const n = find(id); if (n) n.doneOn = n.doneOn ? null : todayISO() })
  }
  const discard = (id: string) => mutate(() => { const n = find(id); if (n) n.discardedOn = todayISO() })
  const undiscard = (id: string) => mutate(() => { const n = find(id); if (n) n.discardedOn = null })
  const setSettings = (patch: Partial<Settings>) => mutate(s => { Object.assign(s.settings, patch) })
  const replaceAll = (s: State) => { state.value = s; save() }

  return { state: state as Readonly<Ref<State>>, saveError, corrupt, add, update, toggleDone, discard, undiscard, setSettings, replaceAll }
}
