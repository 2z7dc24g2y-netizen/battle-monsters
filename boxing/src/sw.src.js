// 咒光拳擊：素材存在手機裡，第二次開直接讀。每個檔案都帶內容代碼，內容一變就重新下載，不會新舊混用。
const F=/*FILES*/{},P='boxing-',C=P+'v1',B=self.registration.scope,key=n=>B+n+'?h='+F[n];
const name=u=>decodeURIComponent(u.split(/[?#]/)[0].slice(B.length));
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(C),ok=new Set(Object.keys(F).map(key).concat(B+'index'));for(const q of await c.keys())if(!ok.has(q.url))await c.delete(q);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!r.url.startsWith(B))return;
 if(r.mode=='navigate'){const n=name(r.url);if(n&&n!='index.html')return;e.respondWith((async()=>{const c=await caches.open(C);try{const x=await fetch(r,{cache:'no-cache'});if(x.ok&&!x.redirected)e.waitUntil(c.put(B+'index',x.clone()));return x}catch(q){return(await c.match(B+'index'))||Response.error()}})());return}
 const n=name(r.url);if(!F[n])return;e.respondWith((async()=>{const c=await caches.open(C),k=key(n),h=await c.match(k);if(h)return h;const x=await fetch(k,{cache:'no-cache'});if(x.ok)e.waitUntil(c.put(k,x.clone()).catch(()=>{}));return x})())});
