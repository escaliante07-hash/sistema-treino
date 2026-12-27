// Cache da versão instalada: arquivos versionados e página local para uso offline.
const CACHE='treino-v150';
const APP=['./','./index.html','./plans.js?v=150','./guide.js?v=150','./extras.js?v=150','./training.js?v=150','./manifest.json','./icon.png','./icon-192.png','./icon-maskable.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(APP.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('treino-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request,{cache:'no-cache'}).catch(async()=>await caches.match('./index.html')||Response.error()));
 }else{
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
 }
});
