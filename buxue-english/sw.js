/* Increase the cache version whenever the app shell changes. */
const CACHE='buxue-english-shell-v1.1.0';
const FILES=['./','./index.html','./styles.css','./src/app.mjs','./src/engine.mjs','./src/words.mjs','./manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png'];
const appURLs=new Set(FILES.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('buxue-english-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('./index.html',self.registration.scope).href))));
 }else if(appURLs.has(u.href)){
  e.respondWith(caches.open(CACHE).then(c=>c.match(r)).then(hit=>hit??fetch(r)));
 }
});
