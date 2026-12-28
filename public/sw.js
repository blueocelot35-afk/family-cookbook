self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET'||!q.url.startsWith(self.registration.scope))return
e.respondWith(caches.open('cb').then(c=>fetch(q).then(r=>{if(r.ok)c.put(q,r.clone());return r}).catch(()=>c.match(q))))})
