const cacheName='keycloak-lab-f246ebbcbdd7157a'
const assets=["./","index.html","app.js","course.js","diagrams.js","details.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"]
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('keycloak-lab-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return
 const file=assets.find(path=>new URL(path,self.registration.scope).pathname===url.pathname)
 if(file)event.respondWith(caches.open(cacheName).then(cache=>cache.match(file)).then(hit=>hit||fetch(event.request)))
})
