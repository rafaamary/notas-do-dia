// Só no site gerado: no dev o service worker guardaria arquivos que mudam a toda hora
export default defineNuxtPlugin(() => {
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  const base = useRuntimeConfig().app.baseURL
  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {})
  // O que carregou antes do service worker assumir não passou por ele: guarda agora, para abrir offline já na primeira instalação
  navigator.serviceWorker.ready.then(() => {
    const prefix = location.origin + base
    const loaded = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(prefix))
    return caches.open('notas-do-dia-v1').then(c => c.addAll([...new Set(loaded)]))
  }).catch(() => {})
})
