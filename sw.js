const CACHE='finish-predictor-v020';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
const appUrls=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>
    cache.addAll(ASSETS.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
  ));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key.startsWith('finish-predictor-')&&key!==CACHE)
    .map(key=>caches.delete(key))
  )));
});

self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  url.search='';
  if(!appUrls.has(url.href))return;
  event.respondWith(caches.open(CACHE).then(async cache=>
    await cache.match(url.href)||fetch(request)
  ));
});
