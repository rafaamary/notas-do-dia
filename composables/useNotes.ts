import { todayISO } from '~/logic/dates.ts'
import { parseEntry, resolvePerson, type Kind, type Note } from '~/logic/notes.ts'
import { STORAGE_KEY, parseStored, type Settings, type State } from '~/logic/storage.ts'
import { createStore } from '~/logic/store.ts'

// Um estado só para o app inteiro (como useToast); o localStorage é a fonte de verdade entre abas.
// A regra de ler/gravar está em logic/store.ts; aqui só se espelha o resultado em refs do Vue.
const state = ref<State>(parseStored(null).state)
const saveError = ref(false)
const corrupt = ref(false)
const blocked = ref(false)
let store: ReturnType<typeof createStore> | null = null
let loaded = false

function sync() {
  if (!store) return
  state.value = store.state
  saveError.value = store.saveError
  corrupt.value = store.corrupt
  blocked.value = store.blocked
}

function load() {
  store ??= createStore(localStorage)
  store.load()
  sync()
}

// O objeto recebido é o estado relido do localStorage, não o que está na tela
function mutate(fn: (s: State) => void) {
  if (!store) return
  store.mutate(fn)
  sync()
}

const find = (s: State, id: string) => s.notes.find(n => n.id === id)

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
      const n = find(s, id)
      if (!n) return
      if (patch.text !== undefined && patch.text.trim()) n.text = patch.text.trim()
      if (patch.kind) n.kind = patch.kind
      if (patch.person !== undefined) n.person = patch.person?.trim() ? rememberPerson(s, patch.person.trim()) : null
      if (n.kind !== 'falar') n.person = null
    })
  }

  function toggleDone(id: string) {
    mutate(s => { const n = find(s, id); if (n) n.doneOn = n.doneOn ? null : todayISO() })
  }
  const discard = (id: string) => mutate(s => { const n = find(s, id); if (n) n.discardedOn = todayISO() })
  const undiscard = (id: string) => mutate(s => { const n = find(s, id); if (n) n.discardedOn = null })
  const setSettings = (patch: Partial<Settings>) => mutate(s => { Object.assign(s.settings, patch) })
  const replaceAll = (s: State) => { store?.replace(s); sync() }

  return { state: state as Readonly<Ref<State>>, saveError, corrupt, blocked, add, update, toggleDone, discard, undiscard, setSettings, replaceAll }
}
