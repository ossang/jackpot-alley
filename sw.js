// 늘 새 파일을 먼저 받고, 인터넷이 끊겼을 때만 저장해 둔 파일을 쓴다. 그래서 새로 배포해도 옛 화면에 머물지 않는다.
const CACHE = 'jackpot-alley-v1'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const { request } = e
  // 친구와 연결하는 외부 서비스는 건드리지 않는다.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  e.respondWith((async () => {
    try {
      const response = await fetch(request)
      if (response.status === 200) {
        const copy = response.clone()
        e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {}))
      }
      return response
    } catch (error) {
      const saved = await caches.match(request)
      if (saved) return saved
      throw error
    }
  })())
})
