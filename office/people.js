/* 虛擬辦公室：員工依「走道路網」走動
   - 只能沿走道節點走（不穿牆、不穿家具），上下平台一定走樓梯
   - 往畫面下方走用正面兩張步伐輪播，往上方（背對我們）走用背影
   - 家具前景圖層會擋住站在它後面的人（例如坐在桌子後面只看到上半身）
   設定檔 office/layout.json：nodes / edges / spots / occ / people */
(function(){
const st=document.getElementById("stage");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];

window.startPeople=async function(opts){
  const L=await fetch("layout.json?t="+Date.now()).then(r=>r.json());
  const N=L.nodes, adj={};
  Object.keys(N).forEach(k=>adj[k]=[]);
  L.edges.forEach(e=>{ const [a,b,f]=e; if(!N[a]||!N[b]) return console.warn("路網缺節點",a,b); adj[a].push([b,f||""]); adj[b].push([a,f||""]); });
  const AR=()=>st.clientWidth/st.clientHeight||16/9;
  const dist=(a,b)=>Math.hypot((N[a][0]-N[b][0])*AR(),N[a][1]-N[b][1]);
  // 最短路徑（Dijkstra，樓梯算比較遠一點）
  const route=(s,t)=>{ const D={},P={},Q=new Set(Object.keys(N)); Object.keys(N).forEach(k=>D[k]=Infinity); D[s]=0;
    while(Q.size){ let u=null; Q.forEach(k=>{ if(u===null||D[k]<D[u]) u=k; }); if(D[u]===Infinity||u===t) break; Q.delete(u);
      adj[u].forEach(([v,f])=>{ const w=dist(u,v)*(f==="stairs"?1.6:1); if(D[u]+w<D[v]){ D[v]=D[u]+w; P[v]=u; } }); }
    if(s!==t&&!P[t]) return null; const p=[t]; while(p[0]!==s) p.unshift(P[p[0]]); return p; };
  const isStairs=(a,b)=>adj[a].some(([v,f])=>v===b&&f==="stairs");

  // 家具前景（擋住後面的人）
  (L.occ||[]).forEach(o=>{ const im=document.createElement("img"); im.src=o.src; im.className="occ"; im.alt="";
    Object.assign(im.style,{left:o.box[0]+"%",top:o.box[1]+"%",width:o.box[2]+"%",height:o.box[3]+"%",zIndex:1000+Math.round(o.z*10)}); st.appendChild(im); });

  const people=L.people.map((p,i)=>{
    const d=document.createElement("div"); d.className="wk";
    d.innerHTML=`<div class="say"></div><div class="sh"></div><img alt=""><div class="nm"></div>`;
    d.querySelector(".nm").textContent=p.nm; d.querySelector("img").alt=p.nm;
    d.onclick=()=>opts.open&&opts.open(p.k); st.appendChild(d);
    const pre=["a","b","k"].concat(p.seat?["s1","s2"]:[]).map(s=>{ const im=new Image(); im.src=`c_${p.c}_${s}.png`; return im; });
    const o={p,d,img:d.querySelector("img"),say:d.querySelector(".say"),at:p.home,x:N[p.home][0],y:(p.seat&&L.sit&&L.sit[p.home])||N[p.home][1],frame:(p.seat&&L.sit&&L.sit[p.home])?"s1":(p.homeFr||"a"),flip:!!p.flipHome,lane:[-1.1,1.1,-.5,.5,-1.6,1.6,0,-.8,.8,1.3][i%10]};
    if(o.frame==="s1") d.classList.add("sit"); draw(o); return o; });

  function draw(o){ o.d.style.left=o.x+"%"; o.d.style.top=o.y+"%"; o.d.style.zIndex=1001+Math.round(o.y*10);
    const src=`c_${o.p.c}_${o.frame}.png`; if(!o.img.src.endsWith(src)) o.img.src=src; o.d.classList.toggle("flip",o.flip); }
  function talk(o,t,ms){ if(!t) return; o.say.textContent=typeof t==="function"?t():t; o.say.classList.add("on"); setTimeout(()=>o.say.classList.remove("on"),ms||3500); }
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;

  async function walk(o,to){
    const path=route(o.at,to); if(!path) return false;
    for(let i=1;i<path.length;i++){
      const a=path[i-1], b=path[i], A=N[a], B=N[b], stairs=isStairs(a,b);
      const len=dist(a,b), sp=(o.p.sp||5)*(stairs?.55:1), T=len/sp*1000, t0=performance.now();
      const dx=B[0]-A[0], dy=B[1]-A[1], back=dy<-0.15*Math.abs(dx*AR())&&dy<0;
      if(Math.abs(dx)>.05) o.flip=dx<0;
      o.d.classList.add("go"); o.d.classList.toggle("stairs",stairs);
      await new Promise(res=>{ const tick=now=>{ const k=Math.min(1,(now-t0)/T);
        // 走道上每個人靠自己的「車道」走，兩人擦身而過不會疊在一起
        const lane=o.lane*Math.sin(Math.PI*Math.min(1,k*4,(1-k)*4)), nl=Math.hypot(dx*AR(),dy)||1;
        o.x=A[0]+dx*k+(-dy/nl)*lane/AR(); o.y=A[1]+dy*k+(dx*AR()/nl)*lane*.5;
        o.frame=back?"k":(Math.floor((now-t0)/260)%2?"b":"a");
        draw(o); if(k<1) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
      o.at=b;
    }
    o.d.classList.remove("go","stairs"); o.frame="a"; draw(o); return true;
  }

  async function life(o,i){
    await sleep(rnd(1000,22000));
    while(true){
      // 在座位上工作
      const sitY=o.p.seat&&L.sit&&L.sit[o.p.home];
      o.frame=sitY?"s1":(o.p.homeFr||"a"); o.flip=!!o.p.flipHome; if(sitY) o.y=sitY; draw(o); o.d.classList.add("work"); o.d.classList.toggle("sit",!!sitY);
      if(Math.random()<.5) talk(o,opts.say&&opts.say(o.p.k),3500);
      const wEnd=performance.now()+rnd(o.p.workMin||9000,o.p.workMax||20000);
      if(sitY){ // 坐著打字：一陣子打字、一陣子停下來看螢幕
        while(performance.now()<wEnd){ const burst=performance.now()+rnd(1500,4000);
          while(performance.now()<burst&&performance.now()<wEnd){ o.frame=o.frame==="s1"?"s2":"s1"; draw(o); await sleep(rnd(170,260)); }
          o.frame="s2"; draw(o); await sleep(rnd(800,2600)); }
        o.frame="a"; o.y=N[o.p.home][1]; draw(o); o.d.classList.remove("sit"); await sleep(400); // 站起來
      } else await sleep(wEnd-performance.now());
      o.d.classList.remove("work");
      // 出去辦事
      // 同時出去辦事的人不超過 4 位，其他人繼續坐著工作
      if(away>=4){ await sleep(rnd(4000,8000)); continue; }
      const job=pick(o.p.jobs); const spot=L.spots[job]; if(!spot){ await sleep(3000); continue; }
      // 同一個地點有好幾個位置，挑沒人站的
      const cands=[].concat(spot.n), taken=new Set(people.filter(q=>q!==o).map(q=>q.target||q.at));
      const free=cands.filter(n=>!taken.has(n)); if(!free.length){ await sleep(4000); continue; }
      o.target=pick(free); away++;
      const ok=await walk(o,o.target); if(!ok){ away--; o.target=null; await sleep(3000); continue; }
      if(spot.face!=null) o.flip=!!spot.face; o.frame=spot.fr||"a"; draw(o);
      talk(o,spot.say?pick(spot.say):null,3800);
      if(spot.exit){ await sleep(1800); o.d.style.opacity=0; await sleep(rnd(8000,15000)); o.flip=false; o.frame="a"; draw(o); o.d.style.opacity=1; await sleep(600); }
      else await sleep(rnd(spot.min||3500,spot.max||7000));
      o.target=o.p.home; await walk(o,o.p.home); o.target=null; away--;
    }
  }
  if(reduce) return;
  let away=0;
  people.forEach((o,i)=>life(o,i));
};
})();
