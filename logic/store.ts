import { CORRUPT_KEY, STORAGE_KEY, parseStored, type State } from './storage.ts'

type KV = { getItem(k: string): string | null; setItem(k: string, v: string): void }

// Leitura e gravação do estado, sem Vue: testável com um storage de mentira
export function createStore(storage: KV) {
  const store = {
    state: parseStored(null).state as State,
    corrupt: false,
    saveError: false,
    // Dados ilegíveis cuja cópia não pôde ser guardada: nunca gravar por cima deles
    blocked: false,
    load,
    mutate,
    replace,
  }

  function backup(raw: string) {
    // A primeira cópia fica na chave fixa; corrupções seguintes ganham um sufixo, sem apagar a anterior
    const existing = storage.getItem(CORRUPT_KEY)
    if (existing === raw) return
    storage.setItem(existing === null ? CORRUPT_KEY : `${CORRUPT_KEY}:${Date.now()}`, raw)
  }

  function load() {
    const raw = storage.getItem(STORAGE_KEY)
    const r = parseStored(raw)
    if (r.corrupt && raw !== null) {
      store.corrupt = true
      try { backup(raw) } catch { store.blocked = true }
    }
    store.state = r.state
  }

  function save() {
    if (store.blocked) { store.saveError = true; return }
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(store.state))
      store.saveError = false
    } catch {
      store.saveError = true
    }
  }

  // Relê antes de mudar: uma aba que perdeu o evento "storage" (ex.: voltou do cache do navegador) não apaga o que a outra gravou
  function mutate(fn: (s: State) => void) {
    load()
    fn(store.state)
    save()
  }

  function replace(s: State) {
    store.state = s
    save()
  }

  return store
}
