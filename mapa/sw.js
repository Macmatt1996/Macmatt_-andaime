const C='mapa-algarve-v47-20270102-fundo-perfil'; // bump 2027-01-02 v47: fundo do perfil — codificador com tamanho garantido, fundo visível na comunidade sem depender da coluna bg_path, falha do fundo já não parte a sincronização do perfil
const CORE=['./','./index.html','./manifest.webmanifest?v=32','./icon.svg?v=32','./icon-maskable.svg?v=32','./og.jpg','./health.json','./icon-512.png','./apple-touch-icon.png'];
const NEVER_CACHE=[];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim().then(()=>self.clients.matchAll({type:'window'}).then(cs=>cs.forEach(c=>c.postMessage({type:'mapa-update-v41'}))))))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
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

const VAPID_PUBLIC_KEY='BClA26CloeLEr1NhVQJtKjdao8UyAN2Q5zyeFZgaQ7uE-p1a93bKH0kj1tgpFRDdANni7gu5r0hUuE_o6FVVzos';
function b64uToBytes(s){const p='='.repeat((4-s.length%4)%4);const b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0));}
self.addEventListener('push',e=>{
  let d={title:'Mapa do Algarve',body:'Novidades no mapa 🗺️',url:'./index.html?app=1'};
  try{if(e.data)d={...d,...e.data.json()};}catch(_ ){if(e.data)d.body=e.data.text();}
  e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'icon-512.png',badge:'icon-512.png',tag:d.tag||'mapa-push',data:{url:d.url||'./index.html?app=1'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||'./index.html?app=1',self.location.href).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if(c.url.startsWith(self.location.origin)&&'focus' in c){c.navigate(url).catch(()=>{});return c.focus();}}
    return clients.openWindow(url);
  }));
});
self.addEventListener('pushsubscriptionchange',e=>{
  e.waitUntil((async()=>{
    try{
      const sub=await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToBytes(VAPID_PUBLIC_KEY)});
      const cs=await clients.matchAll({type:'window',includeUncontrolled:true});
      cs.forEach(c=>c.postMessage({type:'mapa-push-resubscribe',subscription:sub.toJSON()}));
    }catch(_ ){}
  })());
});
