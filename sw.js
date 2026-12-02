/* 離線快取：有版本號的資料檔（?v= ?h= ?b= ?t=）直接用手機裡的快取，不再連網確認；網頁本身先連網、失敗才用快取。 */
const C="mp-v1"; /* sw 3 */
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  const ver=/[?&](v|h|b|t)=/.test(u.search)&&/\.(json|js|png|webp|jpg)$/.test(u.pathname);
  if(ver){ e.respondWith(caches.open(C).then(async c=>{ const hit=await c.match(r); if(hit) return hit;
      const res=await fetch(r); if(res.ok){ c.put(r,res.clone()); c.keys().then(ks=>ks.forEach(k=>{ const ku=new URL(k.url); if(ku.pathname===u.pathname&&ku.search!==u.search) c.delete(k); })); } return res; })); return; }
  if(r.mode==="navigate"){ e.respondWith(fetch(r.url,{cache:"no-cache",credentials:"same-origin"}).then(async res=>{
      if(!res.ok){ const hit=await caches.open(C).then(c=>c.match("./")); if(hit) return hit; }
      /* 被轉址過的回應不能直接交給瀏覽器（iPhone 主畫面會打不開），重新包一次 */
      const out=res.redirected?new Response(await res.blob(),{status:res.status,statusText:res.statusText,headers:res.headers}):res;
      if(res.ok){ const cp=out.clone(); caches.open(C).then(c=>c.put("./",cp)); }
      return out; }).catch(()=>caches.open(C).then(c=>c.match("./")).then(h=>h||Response.error()))); }
});
