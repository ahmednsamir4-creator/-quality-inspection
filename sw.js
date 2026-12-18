const V="insp-v2",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"],LIBS=["https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js","https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js","https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap"];
self.addEventListener("install",e=>{e.waitUntil((async()=>{const c=await caches.open(V);await Promise.all([...SHELL,...LIBS].map(u=>c.add(u).catch(()=>{})));await self.skipWaiting()})())});
self.addEventListener("activate",e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(V).then(c=>c.put("index.html",y));return x}).catch(()=>caches.match("index.html")));return}
 e.respondWith(caches.match(r).then(h=>h||fetch(r).then(x=>{if(x&&(x.ok||x.type==="opaque")){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>h)))});
