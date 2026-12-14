// Rede primeiro, cache de reserva: atualiza sozinho quando há internet e abre offline quando não há.
// As notas não passam por aqui (ficam no localStorage); só os arquivos do app.
const CACHE = 'notas-do-dia-v1' // o mesmo nome está em plugins/sw.client.ts
const SCOPE = new URL('./', self.location).href

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(SCOPE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('notas-do-dia-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()))
})

self.addEventListener('fetch', e => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith(SCOPE)) return
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)) }
        return res
      })
      // Página que nunca foi aberta offline (ex.: /historico/) cai no app, que resolve a rota sozinho
      .catch(() => caches.match(req).then(hit => hit ?? (req.mode === 'navigate' ? caches.match(SCOPE) : Response.error()))),
  )
})
