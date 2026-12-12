/* rightHand のサービスワーカー：一度開けば、電波がなくても開けるようにする。
   ページは「まずネットから、だめならスマホに保存した分」。新しい版があれば次に開いたときに入れ替わる */
const CACHE='righthand-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./favicon-16.png','./apple-touch-icon.png','./icon-192.png','./icon-512.png','./LICENSE'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const fromCache=()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./index.html'):undefined));
  const fromNet=fetch(req).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res});
  /* 電波が弱くて待たされないよう、3秒で保存した分に切り替える */
  const timeout=new Promise(res=>setTimeout(res,3000)).then(fromCache);
  e.respondWith(Promise.race([fromNet.catch(fromCache),timeout.then(r=>r||fromNet)]).then(r=>r||fromNet))});
