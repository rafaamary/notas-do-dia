// Só no site gerado: no dev o service worker guardaria arquivos que mudam a toda hora
export default defineNuxtPlugin(() => {
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  const base = useRuntimeConfig().app.baseURL
  navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {})
})
