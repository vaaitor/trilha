importScripts('core.js');
const C='trilha-v5',F=['./','index.html','app.js','core.js','style.css','manifest.json','icone-192.png','icone-512.png','trilha3d.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
self.addEventListener('push',e=>{let slot;try{slot=e.data.json().t}catch{}e.waitUntil(load().catch(()=>null).then(S=>notify(registration,S,slot)))});
self.addEventListener('notificationclick',e=>{const id=e.notification.data?.h;e.notification.close();e.waitUntil((async()=>{
 const wins=await clients.matchAll({type:'window',includeUncontrolled:true});
 if(e.action==='feito'&&id){const S=await load(),h=S?.habits.find(h=>h.id===id);if(h){h.done[iso(new Date())]=1;await save(S)}wins.forEach(w=>w.postMessage({refresh:1}));return}
 if(wins[0]){wins[0].postMessage({aviso:id});return wins[0].focus()}
 return clients.openWindow('./'+(id?'#aviso='+encodeURIComponent(id):''));
})())});
