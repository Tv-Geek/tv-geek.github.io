/* Tv-Geek : garde l'appli de côté pour l'ouvrir sans connexion. En ligne, c'est toujours la dernière version du site qui sert. */
const N='tv-geek-3',F=['./','manifest.json','icon-4.png','popcorn.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('tv-geek-')&&n!==N).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  const page=q.mode==='navigate',cle=page?'./':q;if(page&&u.pathname!==new URL('./',self.registration.scope).pathname)return;
  /* La page est toujours redemandée au site : sans cela, le navigateur peut garder l'ancienne une dizaine de minutes. */
  let range;const garde=()=>caches.match(cle,{ignoreSearch:true}),
    site=(page?fetch(u.href,{cache:'no-cache'}):fetch(q)).then(r=>{if(r.ok){const c=r.clone();range=caches.open(N).then(k=>k.put(cle,c))}return r}),
    reponse=site.catch(async()=>await garde()||Response.error());
  e.waitUntil(site.then(()=>range).catch(()=>{}));
  /* Réseau trop lent : au bout de 4 s sans réponse, la page gardée s'affiche. La réponse du site, quand elle arrive, remplace la copie gardée. */
  e.respondWith(page?Promise.race([reponse,new Promise(o=>setTimeout(o,4000))]).then(async r=>r||await garde()||reponse):reponse)});
/* Notifications : la base envoie {t: titre, c: texte, id: série ou film, liste partagée, « voir » pour plusieurs films}. */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  const id=/^((tv|movie)\d{1,9}|voir|de-[0-9a-f-]{36}-liste[1-9]\d{0,8})$/.test(d.id)?d.id:'';
  e.waitUntil(self.registration.showNotification(String(d.t||'Tv-Geek').slice(0,120),{body:String(d.c||'Un nouvel épisode est sorti.').slice(0,400),icon:'icon-4-192.png',badge:'badge-2.png',lang:'fr',data:{id}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const id=e.notification.data?.id||'';
  e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=l.find(c=>c.url.startsWith(self.registration.scope));
    if(c)try{await c.focus();return c.postMessage({ouvre:id})}catch{}
    await self.clients.openWindow('./'+(id==='voir'?'#voir':id.startsWith('de-')?'#liste='+id:id?'#fiche='+id:'#venir'))})())});
