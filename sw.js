/* Newest page when the network answers quickly, the saved one when it is slow or offline. */
const C='ticket-wallet-1',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(f);return c.put(f,r)})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ticket-wallet-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.searchParams.has('fresh'))return;
  const page=e.request.mode==='navigate',key=page?'./':FILES.find(x=>new URL(x,location).pathname===u.pathname);if(!key)return;
  e.respondWith(caches.open(C).then(async c=>{
    const old=await c.match(key),net=fetch(page?u.href:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!old)return net;e.waitUntil(net.catch(()=>{}));if(!page)return old;
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(ok=>setTimeout(ok,2500,old))]);
  }));
});
