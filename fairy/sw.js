// 童話勇者大戰無知獸：離線快取
// 圖片第一次下載後就存在平板裡，之後打開遊戲不必再從網路抓。
// 網頁和程式（html、js）每次先問網路，拿到新版就用新版；網路太慢或斷線才用平板裡的舊版。
const IMG = 'fairy-img-v1', CODE = 'fairy-code-v1';

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const keep = [IMG, CODE];
  for (const k of await caches.keys()) if (k.startsWith('fairy-') && !keep.includes(k)) await caches.delete(k);
  await self.clients.claim();
})()));

const isImg = p => /\.(webp|png|jpe?g|gif|svg)$/i.test(p);

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  const p = u.pathname;
  if (isImg(p)) {
    // 檔名有編號的圖（a/ 資料夾）不會變：有存就直接用
    // 其他圖：先用存的，背景再偷偷更新
    const fixed = /\/a\/[0-9a-f]{8,}\.\w+$/.test(p);
    e.respondWith((async () => {
      const c = await caches.open(IMG), hit = await c.match(r, { ignoreSearch: fixed });
      const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
      if (hit) { if (!fixed) e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })());
    return;
  }
  if (/\.(html|js)$/i.test(p) || p.endsWith('/') || r.mode === 'navigate') {
    e.respondWith((async () => {
      const c = await caches.open(CODE);
      const f = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
      try {
        return await Promise.race([f, new Promise((_, no) => setTimeout(() => no(0), 6000))]);
      } catch (err) {
        const hit = await c.match(r);
        if (hit) { e.waitUntil(f.catch(() => {})); return hit; }
        return f;
      }
    })());
  }
});
