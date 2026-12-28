/* Works offline: answer from the cache, refresh it in the background. A new version shows on the next open. */
const C='ticket-wallet-1',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ticket-wallet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':FILES.find(x=>new URL(x,location).pathname===u.pathname);if(!key)return;
  e.respondWith(caches.open(C).then(async c=>{
    const old=await c.match(key),net=fetch(e.request).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(old){e.waitUntil(net.catch(()=>{}));return old}
    return net;
  }));
});
