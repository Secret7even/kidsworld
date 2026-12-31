// Zeigt immer sofort die gespeicherte Fassung und holt Neues im Hintergrund.
// Änderungen erscheinen deshalb beim übernächsten Öffnen. Neue Dateien hier eintragen.
const CACHE='kidsworld',FILES=['./','index.html','datenschutz.html','style.css','scenes.js','videos.js','app.js','manifest.webmanifest','fonts/fredoka.woff2','fonts/nunito.woff2','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const hit=caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}));
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok){const copy=r.clone();await(await caches.open(CACHE)).put(e.request.url.split(/[?#]/)[0],copy)}return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(hit.then(h=>h||net));
});
