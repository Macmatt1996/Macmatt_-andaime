const C='mapa-algarve-v6';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-maskable.svg','./og.jpg','./health.json'];
const NEVER_CACHE=['places-extra.json','supermarkets-paid.json','photos-merged.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  if(NEVER_CACHE.some(n=>url.pathname.endsWith('/'+n)))return;
  const isAsset=/\/assets\/[^/]+-[a-f0-9]{10}\.(js|css)$/.test(url.pathname);
  if(isAsset){
    e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
      if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));}
      return r;
    })));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok&&r.type==='basic'){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy));}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
