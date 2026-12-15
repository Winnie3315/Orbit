const cacheName='orbita-1', home=new URL('./',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll([home,'./manifest.webmanifest'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request, u=new URL(req.url);
 if(req.method!=='GET'||![home,home+'index.html',home+'manifest.webmanifest'].includes(u.origin+u.pathname))return;
 const key=u.pathname.endsWith('webmanifest')?home+'manifest.webmanifest':home;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 try{const r=await fetch(req,{cache:'no-cache'});if(r.ok){await c.put(key,r.clone()).catch(()=>{});return r}return await c.match(key)||r}
 catch{return await c.match(key)||Response.error()}
 })())
});