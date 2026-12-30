const V='mss-fd8607e39c',CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","mask-192.png","mask-512.png"];
const fill=()=>caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mss-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;const x=await fetch(r);if(x.ok)await c.put(r,x.clone());return x}))});
