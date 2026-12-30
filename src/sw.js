'use strict';
const CACHE='happy-pixel-public-__APP_VERSION__-save3';
const ASSETS=[
 './',
 './index.html',
 './manifest.webmanifest',
 './surat.json',
 './icons/icon-192.png',
 './icons/icon-512.png',
 './icons/icon-maskable-512.png',
 './icons/apple-touch-icon.png'
];

self.addEventListener('install',event=>{
 event.waitUntil(
  caches.open(CACHE)
   .then(cache=>cache.addAll(ASSETS))

 );
});

self.addEventListener('message',event=>{
 if(event.data==='activate')event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate',event=>{
 event.waitUntil(
  caches.keys()
   .then(keys=>Promise.all(keys.filter(k=>k.startsWith('happy-pixel-public-')&&k!==CACHE).map(k=>caches.delete(k))))
   .then(()=>self.clients.claim())
 );
});

self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(!url.href.startsWith(self.registration.scope)||url.pathname.endsWith('/version.json'))return;

 const isLetter=url.pathname.endsWith('/surat.json');
 const isPage=req.mode==='navigate'||url.pathname.endsWith('/')||url.pathname.endsWith('/index.html');

 if(isLetter||isPage){
  event.respondWith(
   fetch(req,{cache:'no-store'})
    .then(res=>{
     if(res&&res.ok){
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(isPage?'./index.html':req,copy)).catch(()=>{});
     }
     return res;
    })
    .catch(()=>caches.match(isPage?'./index.html':req,{ignoreSearch:true}))
  );
  return;
 }

 event.respondWith(
  caches.match(req,{ignoreSearch:true}).then(hit=>{
   const fresh=fetch(req).then(res=>{
    if(res&&res.ok){
     const copy=res.clone();
     caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
    }
    return res;
   }).catch(()=>hit);
   return hit||fresh;
  })
 );
});
