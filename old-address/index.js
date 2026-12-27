const NEW = 'https://new-lions.apkavin483.workers.dev'

/** Replaces the offline copy that browsers saved here, then reloads so the redirect can run. */
const CLEANUP = `
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) await caches.delete(key)
  await self.registration.unregister()
  for (const tab of await self.clients.matchAll({ type: 'window' })) tab.navigate(tab.url)
})()))`

export default {
  fetch(request) {
    const { pathname, search } = new URL(request.url)
    if (pathname === '/sw.js')
      return new Response(CLEANUP, { headers: { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' } })
    return Response.redirect(NEW + pathname + search, 302)
  },
}
