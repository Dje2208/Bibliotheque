const C='bibliotheque-2026-12-27.14',COVERS='covers-v10';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.allSettled(
    ['./','index.html','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png']
      .map(u=>c.add(new Request(u,{cache:'reload'})))
  )));
});
self.addEventListener('message',e=>{
  if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(k=>Promise.all(k.filter(x=>x!==C&&x!==COVERS).map(x=>caches.delete(x))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.destination==='image'&&u.origin!==location.origin){
    e.respondWith(caches.open(COVERS).then(async c=>{
      const h=await c.match(e.request);
      if(h)return h;
      const r=await fetch(e.request);
      if(r.ok||r.type==='opaque')c.put(e.request,r.clone());
      return r;
    }));
  }else if(u.origin===location.origin){
    const nav=e.request.mode==='navigate'||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/Bibliotheque/');
    e.respondWith(
      fetch(e.request,nav?{cache:'no-store'}:undefined)
        .then(r=>{
          const x=r.clone();
          caches.open(C).then(c=>c.put(e.request,x));
          return r;
        })
        .catch(()=>caches.match(e.request,{ignoreSearch:true}))
    );
  }
});
