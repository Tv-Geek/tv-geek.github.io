/* Tv-Geek : garde l'appli de côté pour l'ouvrir sans connexion. En ligne, c'est toujours la dernière version du site qui sert. */
const N='tv-geek-1',F=['./','manifest.json','icon-3.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('tv-geek-')&&n!==N).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  const page=q.mode==='navigate',cle=page?'./':q;if(page&&u.pathname!==new URL('./',self.registration.scope).pathname)return;
  e.respondWith(fetch(q).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(N).then(k=>k.put(cle,c)))}return r}).catch(async()=>await caches.match(cle,{ignoreSearch:true})||Response.error()))});
