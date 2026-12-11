/* 琴键 · PIANO BEAT 离线缓存
   策略：页面导航 network-first（保证拿到新版，断网用缓存）；
         同源静态资源 cache-first（谱面分片/图片用过即缓存，离线可玩已加载曲目）。
   改版时把 CACHE 的版本号 +1，旧缓存会在 activate 时清掉。 */
const CACHE = 'piano-beat-20261212-1';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'assets/js/songs.js?v=20261212',
  'assets/js/audios.js?v=20261212',
  'assets/img/hero.jpg',
  'assets/img/icon-192.png',
  'assets/img/icon-512.png'
];

self.addEventListener('install', ev => {
  ev.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', ev => {
  ev.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; /* 封面/原声/字体等外链不缓存，走网络 */

  if (req.mode === 'navigate') {
    ev.respondWith(
      fetch(req)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  ev.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
