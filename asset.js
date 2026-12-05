/* 我的客戶 → 資產：儲蓄險解約金（預定利率／宣告利率）＋受益人 */
(function(){
const $q=(r,s)=>r.querySelector(s), $a=(r,s)=>[...r.querySelectorAll(s)];
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const N=v=>{ const n=parseFloat(String(v==null?"":v).replace(/[,，\s]/g,"")); return isFinite(n)?n:0; };
const F=v=>Math.round(v).toLocaleString("zh-TW");
const FW=v=>{ const a=Math.abs(v); return a>=1e4?(Math.round(v/1e3)/10).toLocaleString("zh-TW")+" 萬":F(v); };
const SYM={"台幣":"NT$","美元":"US$","澳幣":"AU$","人民幣":"RMB ","日圓":"JP¥","歐元":"€"};
const FXK=(typeof KEY!=="undefined"?KEY:"mpe")+":as-fx";
const FXD={"台幣":1,"美元":32,"澳幣":21,"人民幣":4.4,"日圓":0.21,"歐元":34.5};
let FX={...FXD}; try{ Object.assign(FX,JSON.parse(localStorage.getItem(FXK))||{}); }catch(e){}
const fxSave=()=>{ try{ localStorage.setItem(FXK,JSON.stringify(FX)); }catch(e){} };
const REL=["本人","配偶","子女","父母","兄弟姊妹","祖父母","孫子女","法定繼承人","其他"];
const MODE=["均分","順位","比例"];
const BEN=[["death","身故受益人"],["mat","滿期受益人"],["live","生存受益人"]];
const STAT=["正常","繳清","減額繳清","展期","停效"];
const nowROC=()=>new Date().getFullYear()-1911;
/* 生效日：民國 yyy/mm/dd 或西元 */
function effY(s){ const m=String(s||"").match(/(\d{2,4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/); if(!m) return null; let y=+m[1]; if(y>1911) y-=1911; return {y,m:+m[2],d:+(m[3]||1)}; }
function polYearNow(p){ const e=effY(p.eff); if(!e) return 1; return Math.max(1,nowROC()-e.y+1); }
function paidYears(p){ const py=polYearNow(p), n=Math.max(1,N(p.yrs)||1); return Math.min(n,py); }

/* ---- 計算：逐保單年度 ---- */
function calc(p,maxT){
  const r=N(p.pr)/100, d=N(p.dr)/100, prem=N(p.prem), n=Math.max(1,N(p.yrs)||1);
  const stop=(p.st&&p.st!=="正常"&&p.st!=="停效")?paidYears(p):n;
  const pinY=t=>t<=Math.min(n,stop)?prem:0;
  const pts=(p.cv||[]).filter(x=>N(x.t)>0&&N(x.v)>0).map(x=>({t:N(x.t),v:N(x.v)})).sort((a,b)=>a.t-b.t);
  const rows=[]; let G=0,A=0,P=0,acc=0;
  for(let t=1;t<=maxT;t++){
    const pin=pinY(t); P+=pin; let g, est=false;
    if(pts.length){
      const k=pts.findIndex(x=>x.t>=t);
      if(k>=0){ const b=pts[k]; if(b.t===t) g=b.v; else { const a=k>0?pts[k-1]:{t:0,v:0}; g=a.v+(b.v-a.v)*(t-a.t)/(b.t-a.t); est=k===0?true:false; if(k>0) est=false; } }
      else { g=G*(1+r)+pin*0.95; est=true; }
    } else {
      acc=acc*(1+r)+pin*(1+r); const L=Math.min(1,0.5+0.08*(t-1)); g=acc*L; est=true;
    }
    const lv=d>r&&p.lv!==false; A=lv?(A*(1+d)+(d-r)*G):0;
    rows.push({t,P,G:g,D:g+A,est}); G=g;
  }
  const be=k=>{ const x=rows.find(z=>z[k]>=z.P&&z.P>0&&z.t>=Math.min(n,stop)*0+1); return x?x.t:null; };
  return {rows,beG:be("G"),beD:be("D"),est:!pts.length};
}
const effYear=p=>{ const e=effY(p.eff); return e?e.y:nowROC(); };
/* 民國 y 年 ＝ 第 (y－生效年＋1) 保單年度 */

/* ---- 樣式 ---- */
if(!document.getElementById("as-css")){ const st=document.createElement("style"); st.id="as-css"; st.textContent=`
.as-dlg{border:0;border-radius:18px;padding:0;width:min(96vw,980px);max-height:94vh;overflow:auto;background:var(--surface);color:var(--ink);box-shadow:var(--shadow)}.as-dlg::backdrop{background:rgba(0,0,0,.45)}
.as-w{padding:18px 20px;display:grid;gap:12px}.as-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.as-top h3{margin:0}
.as-sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}.as-sum div{background:var(--soft);border-radius:14px;padding:10px 12px}.as-sum small{display:block;color:var(--muted);font-size:12px}.as-sum b{font-size:18px}
.as-sum input{width:5em;padding:4px 6px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit}
.as-card{border:1px solid var(--line);border-radius:16px;padding:12px 14px;background:var(--bg)}.as-card h4{margin:0 0 3px;font-size:15px}.as-card .m{color:var(--muted);font-size:12.5px}
.as-pill{display:inline-block;font-size:11.5px;padding:2px 8px;border-radius:999px;margin:6px 4px 0 0;font-weight:700;background:var(--soft)}.as-pill.r{background:#e3ecff;color:#3d5fb8}.as-pill.d{background:#fff0d6;color:#a8700f}.as-pill.b{background:#e3f5ea;color:#2e7d4f}.as-pill.e{background:#fff0d6;color:#a8700f}
.as-two{display:flex;gap:16px;flex-wrap:wrap;margin-top:8px;font-size:13px}.as-two b{font-size:15px}.as-two .dv{color:#3d5fb8}
.as-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.as-add{border:2px dashed var(--line);border-radius:16px;padding:14px;text-align:center;font-weight:800;color:var(--muted);background:none;cursor:pointer;font:inherit;width:100%}
.as-f{display:grid;gap:8px}.as-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.as-f label{display:grid;gap:3px;font-size:12.5px;color:var(--muted)}
.as-f input,.as-f select{padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:inherit;font-size:15px;min-width:0}
.as-auto{background:#eef7ee;border:1px solid #cfe7cf;border-radius:12px;padding:8px 10px;font-size:13px;color:#2f2a24}
.as-sec{font-size:14px;font-weight:800;border-top:1px dashed var(--line);padding-top:10px;margin-top:4px}
.as-cv{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:6px}.as-cv label{background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:6px}.as-cv input{padding:5px 6px;font-size:14px}
.as-ben{display:grid;grid-template-columns:1.3fr 1fr .9fr .7fr auto;gap:6px;align-items:center;margin-top:4px}.as-ben input,.as-ben select{padding:6px 8px;font-size:14px}
.as-bt{font-size:13px;font-weight:800;color:#3d5fb8;margin-top:6px;display:flex;justify-content:space-between;align-items:center}
.as-x{border:0;background:none;color:var(--muted);font-size:18px;cursor:pointer}
.as-tbw{overflow-x:auto;border:1px solid var(--line);border-radius:12px}.as-tb{width:100%;border-collapse:collapse;font-size:13.5px;min-width:560px}.as-tb th{background:var(--soft);padding:8px;text-align:right;font-size:12.5px;position:sticky;top:0}.as-tb td{padding:7px 8px;border-top:1px solid var(--line);text-align:right;white-space:nowrap}.as-tb th:first-child,.as-tb td:first-child{text-align:left}
.as-tb tr.be td{background:#e9f7ee;font-weight:800}.as-tb tr.as-now td:first-child{font-weight:800}.as-tb .dv{color:#3d5fb8}.as-est{font-size:10.5px;background:#fff0d6;color:#a8700f;border-radius:6px;padding:1px 5px;margin-left:3px}
.as-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted)}.as-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.as-seg{display:flex;gap:6px;flex-wrap:wrap}.as-seg button{border:1px solid var(--line);background:var(--bg);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer;color:var(--ink)}.as-seg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent-deep)}
.as-note{font-size:12px;color:var(--muted);line-height:1.6}
.as-sugg{border:1px solid var(--line);border-radius:10px;background:var(--surface);max-height:220px;overflow:auto}.as-sugg button{display:block;width:100%;text-align:left;border:0;border-top:1px solid var(--line);background:none;padding:7px 10px;font:inherit;font-size:13.5px;cursor:pointer;color:var(--ink)}.as-sugg button:first-child{border-top:0}.as-sugg small{color:var(--muted)}
.as-w>*,#as-print{min-width:0}
@media (max-width:599px){.as-w{padding:14px}.as-tb{min-width:0;font-size:12px}.as-tb th,.as-tb td{padding:6px 5px}.as-tb th{font-size:11px}.as-ben{grid-template-columns:1fr 1fr;}.as-ben .as-x{justify-self:end}}
`; document.head.appendChild(st); }

/* ---- 對話框 ---- */
let C=null, VIEW="list", EDIT=null, TB={sel:"all",cur:"twd",span:"near"};
function dlg(){ let d=document.getElementById("as-dlg"); if(!d){ d=document.createElement("dialog"); d.id="as-dlg"; d.className="as-dlg"; document.body.appendChild(d); d.addEventListener("close",()=>{ if(typeof renderClients==="function") try{renderClients();}catch(e){} }); } return d; }
function save(){ if(typeof kcSave==="function") kcSave(); }
const twd=(p,v)=>v*(FX[p.cur]||1);

window.assetDlg=function(c){ C=c; if(!C.assets) C.assets=[]; VIEW="list"; EDIT=null; draw(); const d=dlg(); if(!d.open) d.showModal(); if(typeof savLoad==="function") savLoad().catch(()=>{}); };
window.assetSummary=function(c){ const A=(c&&c.assets)||[]; if(!A.length) return ""; let tg=0,td=0; A.forEach(p=>{ const t=polYearNow(p); const x=calc(p,t).rows[t-1]; if(x){ tg+=twd(p,x.G); td+=twd(p,x.D); } }); return `儲蓄險 ${A.length} 張・今年解約金約 NT$ ${FW(td)}`; };

function draw(){ const d=dlg(); d.innerHTML=`<div class="as-w">${VIEW==="edit"?formHTML():VIEW==="table"?tableHTML():listHTML()}</div>`; wire(d); }

function listHTML(){ const A=C.assets; let tp=0,tg=0,td=0;
  const cards=A.map((p,i)=>{ const t=polYearNow(p), R=calc(p,Math.max(t,N(p.yrs)+20,40)), x=R.rows[t-1]||{P:0,G:0,D:0}; tp+=twd(p,x.P); tg+=twd(p,x.G); td+=twd(p,x.D); const s=SYM[p.cur]||"";
    return `<div class="as-card"><h4>${E(p.name||"（未命名儲蓄險）")}</h4><div class="m">${E(p.co||"")}${p.eff?`・生效 ${E(p.eff)}`:""}・${N(p.yrs)||"?"} 年期・年繳 ${s}${F(N(p.prem))}・已繳 ${paidYears(p)} 年・${E(p.st||"正常")}</div>
      ${N(p.pr)?`<span class="as-pill r">預定利率 ${N(p.pr)}%</span>`:""}${N(p.dr)?`<span class="as-pill d">宣告利率 ${N(p.dr)}%${p.dym?`（${E(p.dym)}）`:""}</span>`:""}${R.beG?`<span class="as-pill b">預定利率第 ${R.beG} 年保本</span>`:""}${R.beD&&R.beD!==R.beG?`<span class="as-pill b">宣告利率第 ${R.beD} 年保本</span>`:""}${R.est?`<span class="as-pill e">未填解約金表・估算</span>`:""}${!N(p.pr)?`<span class="as-pill e">未填預定利率，之後年度不會成長</span>`:""}
      <div class="as-two"><span>今年解約金（預定利率）<br><b>${s}${F(x.G)}</b></span>${N(p.dr)>N(p.pr)?`<span>今年解約金（宣告利率）<br><b class="dv">${s}${F(x.D)}</b></span>`:""}<span>累積已繳<br><b>${s}${F(x.P)}</b></span></div>
      <div class="as-act"><button type="button" class="btn sm" data-as-tb="${i}">年度解約金表</button><button type="button" class="btn ghost sm" data-as-ed="${i}">編輯</button><button type="button" class="kdel sm" data-as-del="${i}" aria-label="刪除">✕</button></div></div>`; }).join("");
  const fxs=[...new Set(A.map(p=>p.cur).filter(c=>c&&c!=="台幣"))];
  return `<div class="as-top"><h3>💰 ${E(C.name||"客戶")}的資產</h3><div class="as-act"><button type="button" class="btn ghost sm" data-as-all ${A.length?"":"disabled"}>全部合計表</button><button type="button" class="btn ghost sm" data-as-close>關閉</button></div></div>
   ${A.length?`<div class="as-sum"><div><small>儲蓄險</small><b>${A.length} 張</b></div><div><small>累積已繳（台幣）</small><b>NT$ ${FW(tp)}</b></div><div><small>今年解約金・預定利率</small><b>NT$ ${FW(tg)}</b></div><div><small>今年解約金・宣告利率</small><b style="color:#3d5fb8">NT$ ${FW(td)}</b></div>${fxs.map(cu=>`<div><small>匯率 ${E(cu)}（可改）</small><input type="number" step="0.01" data-as-fx="${E(cu)}" value="${FX[cu]||""}"></div>`).join("")}</div>`:""}
   ${cards}<button type="button" class="as-add" data-as-new>＋ 新增儲蓄險</button>
   <p class="as-note">預定利率解約金＝保單保證的解約金（照保單上的解約金表輸入最準）；宣告利率解約金＝依目前宣告利率往後推算，宣告利率每月可能調整，非保證。實際金額以保險公司保單價值準備金及解約金為準。</p>`; }

function blank(){ return {name:"",co:"",id:"",cur:"美元",pr:"",dr:"",dym:"",eff:"",yrs:6,prem:"",sa:"",age:C.age||"",sex:C.s||"男",st:"正常",own:C.name||"",ins:C.name||"",cv:[{t:1,v:""},{t:3,v:""},{t:5,v:""},{t:10,v:""},{t:20,v:""}],ben:{death:[{n:"",r:"配偶",m:"均分",v:""}],mat:[{n:C.name||"",r:"本人",m:"均分",v:""}],live:[{n:C.name||"",r:"本人",m:"均分",v:""}]}}; }
function names(){ const s=new Set([C.name].filter(Boolean)); try{ (KC||[]).forEach(k=>{ if(k.name) s.add(k.name); (k.assets||[]).forEach(a=>BEN.forEach(([b])=>((a.ben||{})[b]||[]).forEach(x=>x.n&&s.add(x.n)))); }); }catch(e){} return [...s]; }

function formHTML(){ const p=EDIT.p; const cur=Object.keys(SYM);
  const benRows=b=>(p.ben[b]||[]).map((x,i)=>`<div class="as-ben" data-bk="${b}" data-bi="${i}"><input list="as-names" placeholder="姓名" data-bf="n" value="${E(x.n)}"><select data-bf="r">${REL.map(r=>`<option${r===x.r?" selected":""}>${r}</option>`).join("")}</select><select data-bf="m">${MODE.map(r=>`<option${r===x.m?" selected":""}>${r}</option>`).join("")}</select><input data-bf="v" placeholder="${x.m==="比例"?"%":x.m==="順位"?"順位":"—"}" value="${E(x.v)}" ${x.m==="均分"?"disabled":""}><button type="button" class="as-x" data-ben-del="${b}:${i}" aria-label="刪除">✕</button></div>`).join("");
  return `<div class="as-top"><h3>${EDIT.i==null?"新增":"編輯"}儲蓄險</h3><div class="as-act"><button type="button" class="btn ghost sm" data-as-back>取消</button></div></div>
  <div class="as-f">
   <label>商品名稱（打字搜尋保發中心商品，或直接自己輸入）<input id="as-name" autocomplete="off" value="${E(p.name)}" placeholder="例：88美傳富、豐富美利"></label><div id="as-sugg"></div>
   <div id="as-autoinfo">${p.id?autoInfo(p):""}</div>
   <div class="as-g"><label>保險公司<input data-f="co" value="${E(p.co)}"></label><label>幣別<select data-f="cur">${cur.map(c=>`<option${c===p.cur?" selected":""}>${c}</option>`).join("")}</select></label><label>預定利率（%）<input data-f="pr" type="number" step="0.01" value="${E(p.pr)}" placeholder="例 2.25"></label><label>宣告利率（%）<input data-f="dr" type="number" step="0.01" value="${E(p.dr)}" placeholder="傳統型留空"></label></div>
   <div class="as-g"><label>生效日（民國）<input data-f="eff" value="${E(p.eff)}" placeholder="111/09/06"></label><label>繳費年期<input data-f="yrs" type="number" value="${E(p.yrs)}"></label><label>年繳保費<input data-f="prem" inputmode="decimal" value="${E(p.prem)}"></label><label>保額<input data-f="sa" inputmode="decimal" value="${E(p.sa)}"></label></div>
   <div class="as-g"><label>投保年齡<input data-f="age" type="number" value="${E(p.age)}"></label><label>性別<select data-f="sex"><option${p.sex!=="女"?" selected":""}>男</option><option${p.sex==="女"?" selected":""}>女</option></select></label><label>保單狀況<select data-f="st">${STAT.map(s=>`<option${s===p.st?" selected":""}>${s}</option>`).join("")}</select></label></div>
   <div class="as-g"><label>要保人<input list="as-names" data-f="own" value="${E(p.own)}"></label><label>被保人<input list="as-names" data-f="ins" value="${E(p.ins)}"></label></div>
   <div class="as-sec">解約金表（照保單或建議書填幾個年度就好，其他年度自動補；都沒填就用利率估算）</div>
   <div class="as-cv">${p.cv.map((x,i)=>`<label>第 <input data-cvt="${i}" type="number" value="${E(x.t)}" style="width:3.4em;display:inline-block"> 年<input data-cvv="${i}" inputmode="decimal" placeholder="解約金" value="${E(x.v)}"></label>`).join("")}<button type="button" class="btn ghost sm" data-cv-add>＋ 年度</button></div>
   <div class="as-sec">受益人</div>
   ${BEN.map(([b,t])=>`<div class="as-bt"><span>${t}</span><button type="button" class="btn ghost sm" data-ben-add="${b}">＋ 一位</button></div>${benRows(b)}`).join("")}
   <datalist id="as-names">${names().map(n=>`<option value="${E(n)}">`).join("")}</datalist>
   <p class="as-note">姓名可從「我的客戶」裡已建檔的人選，也可以直接打字。分配方式選「比例」填百分比，「順位」填 1、2、3。</p>
   <div class="as-act"><button type="button" class="btn" data-as-save>儲存</button><button type="button" class="btn ghost" data-as-back>取消</button></div>
  </div>`; }
function autoInfo(p){ return `<div class="as-auto">✔ 已從資料庫帶入：${E(p.co)}・${E(p.cur)}${N(p.pr)?`・預定利率 ${N(p.pr)}%`:"・預定利率資料庫沒有，請自己填"}${N(p.dr)?`・宣告利率 ${N(p.dr)}%（${E(p.dym||"")}）`:(p.lv===false?"・傳統型沒有宣告利率":"")}</div>`; }

function tableHTML(){ const A=C.assets; const sel=TB.sel; const cur=TB.cur;
  const ps=sel==="all"?A.map((p,i)=>({p,i})):[{p:A[+sel],i:+sel}];
  const nowY=nowROC(); let years=[];
  const calcs=ps.map(({p})=>{ const n=N(p.yrs)||1; const maxT=Math.max(polYearNow(p)+30,n+30); return {p,R:calc(p,maxT)}; });
  const startY=Math.min(...calcs.map(({p})=>Math.max(effYear(p),nowY)));
  const endY=TB.span==="near"?startY+12:Math.max(...calcs.map(({p})=>effYear(p)+Math.max(N(p.yrs)||1,1)+20));
  for(let y=startY;y<=endY;y++) years.push(y);
  const single=ps.length===1, p0=ps[0].p, s=single&&cur==="orig"?(SYM[p0.cur]||""):"NT$ ";
  const conv=(p,v)=>single&&cur==="orig"?v:twd(p,v);
  const anyDecl=calcs.some(({p})=>N(p.dr)>N(p.pr));
  let beG=null,beD=null;
  const rows=years.map(y=>{ let P=0,G=0,D=0,eg=false,est=false; calcs.forEach(({p,R})=>{ const t=y-effYear(p)+1; if(t<1) return; const x=R.rows[t-1]; if(!x) return; P+=conv(p,x.P); G+=conv(p,x.G); D+=conv(p,x.D); eg=eg||x.est; est=est||x.est||(N(p.dr)>N(p.pr)&&t>polYearNow(p)); });
    const bg=!beG&&P>0&&G>=P; if(bg) beG=y; const bd=!beD&&P>0&&D>=P; if(bd) beD=y; return {y,P,G,D,eg,est,be:bd||bg}; });
  const hd=single?`${E(p0.name||"儲蓄險")}`:`全部 ${ps.length} 張儲蓄險合計`;
  return `<div class="as-top"><h3>年度解約金表</h3><div class="as-act"><button type="button" class="btn ghost sm" data-as-print>🖨 列印／存 PDF</button><button type="button" class="btn ghost sm" data-as-back>返回</button></div></div>
  <div class="as-seg"><button type="button" data-tb-sel="all" aria-pressed="${sel==="all"}">全部合計</button>${A.map((p,i)=>`<button type="button" data-tb-sel="${i}" aria-pressed="${String(sel)===String(i)}">${E((p.name||"儲蓄險").slice(0,12))}</button>`).join("")}</div>
  <div class="as-seg">${single&&p0.cur!=="台幣"?`<button type="button" data-tb-cur="orig" aria-pressed="${cur==="orig"}">${E(p0.cur)}</button><button type="button" data-tb-cur="twd" aria-pressed="${cur!=="orig"}">換算台幣</button>`:""}<button type="button" data-tb-span="near" aria-pressed="${TB.span==="near"}">近 12 年</button><button type="button" data-tb-span="all" aria-pressed="${TB.span!=="near"}">到繳費期滿後 20 年</button></div>
  <div id="as-print"><h4 style="margin:4px 0">${C.name?E(C.name)+"・":""}${hd}</h4>
  <div class="as-leg"><span><i style="background:#9aa5b8"></i>預定利率解約金（保證）</span>${anyDecl?`<span><i style="background:#3d5fb8"></i>宣告利率解約金（依目前宣告利率推算，非保證）</span>`:""}<span><i style="background:#bfe6cc"></i>保本年度（解約金 ≥ 累積已繳）</span></div>
  <div class="as-tbw"><table class="as-tb"><tr><th>年度</th><th>累積已繳</th><th>解約金・預定利率</th>${anyDecl?"<th>解約金・宣告利率</th>":""}</tr>
  ${rows.map(r=>`<tr class="${r.be?"be":""}${r.y===nowY?" as-now":""}"><td>${r.y}・${r.y+1911}${r.y===beD?" ← 宣告保本":r.y===beG?" ← 預定保本":""}</td><td>${s}${F(r.P)}</td><td>${s}${F(r.G)}${r.eg?'<span class="as-est">估算</span>':""}</td>${anyDecl?`<td class="dv">${s}${F(r.D)}${r.est?'<span class="as-est">推算</span>':""}</td>`:""}</tr>`).join("")}</table></div>
  <p class="as-note">${beG?`預定利率在民國 ${beG} 年保本；`:"表列期間預定利率尚未保本；"}${anyDecl?(beD?`宣告利率在民國 ${beD} 年保本。`:"表列期間宣告利率尚未保本。"):""}${!single||cur!=="orig"?" 外幣依目前設定匯率換算台幣。":""}<br>有填解約金表的年度照表；其他年度依預定利率補算，標「估算」。宣告利率解約金依目前宣告利率逐年推算增值回饋，宣告利率每月可能調整，非保證；實際以保險公司為準。</p></div>`; }

function readForm(d){ const p=EDIT.p;
  $a(d,"[data-f]").forEach(el=>{ p[el.dataset.f]=el.value.trim(); });
  const nm=$q(d,"#as-name"); if(nm) p.name=nm.value.trim();
  $a(d,"[data-cvt]").forEach(el=>{ p.cv[+el.dataset.cvt].t=el.value; }); $a(d,"[data-cvv]").forEach(el=>{ p.cv[+el.dataset.cvv].v=el.value; });
  $a(d,".as-ben").forEach(r=>{ const x=p.ben[r.dataset.bk][+r.dataset.bi]; $a(r,"[data-bf]").forEach(el=>{ x[el.dataset.bf]=el.value.trim(); }); }); }

function sugg(d,q){ const box=$q(d,"#as-sugg"); if(!box) return; q=q.trim(); if(q.length<2||typeof SAVL==="undefined"||!SAVL){ box.innerHTML=""; return; }
  const ws=q.toLowerCase().split(/\s+/); const L=SAVL.rows.filter(r=>ws.every(w=>(r[0]+r[1]).toLowerCase().includes(w))).sort((a,b)=>(a[5]==="未停售"?0:1)-(b[5]==="未停售"?0:1)).slice(0,12);
  box.innerHTML=L.length?`<div class="as-sugg">${L.map(r=>`<button type="button" data-pick="${E(r[6])}">${E(r[1])}<br><small>${E(r[0])}・${E(r[2])}・${E(r[3])}・${r[5]==="未停售"?"現售":"停售"}</small></button>`).join("")}</div>`:""; }
function pick(d,id){ const r=SAVL.rows.find(x=>x[6]===id); if(!r) return; readForm(d); const p=EDIT.p; p.id=id; p.name=r[1]; p.co=r[0]; p.cur=r[2]||p.cur; const pr=(typeof SAVPR!=="undefined"&&SAVPR[id])||null; if(pr&&pr.v&&pr.v.length) p.pr=pr.v[0]; const dc=(typeof savDecl==="function")?savDecl(id):null; const lv=/利/.test(r[3])||/利率變動/.test(r[1]); p.lv=lv; if(dc){ p.dr=dc[0]; p.dym=(typeof savYM==="function"?savYM(dc[1]):dc[1]); } else if(!lv){ p.dr=""; p.dym=""; } draw(); }

function printTb(){ const el=document.getElementById("as-print"); if(!el) return; const w=window.open("","_blank"); if(!w){ if(typeof toast==="function") toast("瀏覽器擋住了列印視窗，請允許彈出視窗"); return; }
  const css=document.getElementById("as-css").textContent; w.document.write(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>年度解約金表</title><style>:root{--surface:#fff;--soft:#f3efe6;--line:#ddd;--ink:#222;--muted:#666;--bg:#fff}body{font-family:"Noto Sans TC",sans-serif;padding:24px;color:#222}${css}.as-tb{min-width:0}.as-tbw{overflow:visible}</style></head><body>${el.innerHTML}<script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); }

function wire(d){
  d.onclick=e=>{ const t=e.target.closest("button"); if(!t) return; const ds=t.dataset;
    if("asClose" in ds){ d.close(); return; }
    if("asNew" in ds){ EDIT={i:null,p:blank()}; VIEW="edit"; draw(); setTimeout(()=>{ const n=$q(d,"#as-name"); n&&n.focus(); },50); return; }
    if(ds.asEd!=null){ EDIT={i:+ds.asEd,p:JSON.parse(JSON.stringify(C.assets[+ds.asEd]))}; ["death","mat","live"].forEach(b=>{ EDIT.p.ben=EDIT.p.ben||{}; EDIT.p.ben[b]=EDIT.p.ben[b]||[]; }); EDIT.p.cv=EDIT.p.cv||[]; [1,3,5,10,20].forEach(t=>{ if(!EDIT.p.cv.some(x=>N(x.t)===t)) EDIT.p.cv.push({t,v:""}); }); EDIT.p.cv.sort((a,b)=>N(a.t)-N(b.t)); VIEW="edit"; draw(); return; }
    if(ds.asDel!=null){ const p=C.assets[+ds.asDel]; if(confirm(`確定刪除「${p.name||"這張儲蓄險"}」？`)){ C.assets.splice(+ds.asDel,1); save(); draw(); } return; }
    if(ds.asTb!=null){ TB.sel=ds.asTb; TB.cur=C.assets[+ds.asTb].cur==="台幣"?"twd":"orig"; VIEW="table"; draw(); return; }
    if("asAll" in ds){ TB.sel="all"; TB.cur="twd"; VIEW="table"; draw(); return; }
    if("asBack" in ds){ VIEW="list"; EDIT=null; draw(); return; }
    if("asPrint" in ds){ printTb(); return; }
    if(ds.tbSel!=null){ TB.sel=ds.tbSel; if(ds.tbSel!=="all") TB.cur=C.assets[+ds.tbSel].cur==="台幣"?"twd":"orig"; else TB.cur="twd"; draw(); return; }
    if(ds.tbCur){ TB.cur=ds.tbCur; draw(); return; }
    if(ds.tbSpan){ TB.span=ds.tbSpan; draw(); return; }
    if(ds.pick){ pick(d,ds.pick); return; }
    if("cvAdd" in ds){ readForm(d); EDIT.p.cv.push({t:"",v:""}); draw(); return; }
    if(ds.benAdd){ readForm(d); EDIT.p.ben[ds.benAdd].push({n:"",r:ds.benAdd==="death"?"子女":"本人",m:"均分",v:""}); draw(); return; }
    if(ds.benDel){ readForm(d); const [b,i]=ds.benDel.split(":"); EDIT.p.ben[b].splice(+i,1); draw(); return; }
    if("asSave" in ds){ readForm(d); const p=EDIT.p; if(!p.name){ alert("請輸入商品名稱"); return; } if(!N(p.prem)){ alert("請輸入年繳保費"); return; }
      for(const [b,t] of BEN){ const L=(p.ben[b]||[]).filter(x=>x.n); if(L.length&&L.every(x=>x.m==="比例")){ const s=L.reduce((a,x)=>a+N(x.v),0); if(Math.abs(s-100)>0.5&&!confirm(`${t}比例合計 ${s}%，不是 100%，仍要儲存嗎？`)) return; } }
      p.cv=p.cv.filter(x=>N(x.t)>0&&N(x.v)>0);
      if(EDIT.i==null) C.assets.push(p); else C.assets[EDIT.i]=p; save(); VIEW="list"; EDIT=null; draw(); if(typeof toast==="function") toast("✓ 已儲存"); return; }
  };
  d.oninput=e=>{ const el=e.target; if(el.id==="as-name") sugg(d,el.value); if(el.dataset&&el.dataset.asFx){ FX[el.dataset.asFx]=N(el.value)||FXD[el.dataset.asFx]||1; fxSave(); clearTimeout(wire._t); wire._t=setTimeout(()=>{ const pos=el.selectionStart; draw(); const n=$q(d,`[data-as-fx="${el.dataset.asFx}"]`); if(n){ n.focus(); try{n.setSelectionRange(pos,pos);}catch(e){} } },600); }
  };
  d.onchange=e=>{ const el=e.target; if(el.dataset&&el.dataset.bf==="m"){ readForm(d); draw(); } };
}

/* 範例客戶：保單、附約、資產、受益人都有，給業務練習與展示 */
window.mcDemo=function(){ if(typeof KC==="undefined") return; const ex=KC.find(c=>c.id==="demo-all"); if(ex){ if(typeof KCUR!=="undefined") KCUR=ex.id; if(typeof toast==="function") toast("範例客戶已經在列表裡了"); const el=document.querySelector('[data-mcid="demo-all"]'); el&&el.scrollIntoView({behavior:"smooth",block:"center"}); return; }
  const c={id:"demo-all",name:"範例・王大明",s:"男",age:45,bd:"70/05/20",rows:[
    {i:4880,g:"dgA",plan:"給付期間20年",amt:50000,y:"20年期"},
    {i:4741,g:"dgA",plan:"計劃六"},
    {i:4861,g:"dgA",plan:"給付期間10年",amt:20000,y:"20年期"},
    {i:2700,g:"dgB",plan:"計劃10",y:"20年期"},
    {i:2336,g:"dgC",amt:100000},
    {i:9277,g:"dgD",amt:1000000},
    {i:9241,g:"dgD",plan:"3萬",amt:30000}],
   assets:[
    {name:"全球人壽88美傳富利率變動型美元終身壽險（範例）",co:"全球人壽",cur:"美元",pr:2.25,dr:4.2,dym:"115 年 12 月",eff:"111/09/06",yrs:20,prem:45483,sa:1000000,age:41,sex:"男",st:"繳清",own:"範例・王大明",ins:"範例・王大明",lv:true,
     cv:[{t:1,v:30500},{t:3,v:118000},{t:5,v:131000},{t:10,v:150000}],
     ben:{death:[{n:"範例・王太太",r:"配偶",m:"比例",v:"50"},{n:"範例・王小寶",r:"子女",m:"比例",v:"50"}],mat:[{n:"範例・王大明",r:"本人",m:"均分",v:""}],live:[{n:"範例・王大明",r:"本人",m:"均分",v:""}]}},
    {name:"台灣人壽豐富美利美元利率變動型終身壽險（範例）",co:"台灣人壽",cur:"美元",pr:2.5,dr:4.05,dym:"115 年 12 月",eff:"111/04/29",yrs:6,prem:3450,sa:50000,age:40,sex:"男",st:"正常",own:"範例・王大明",ins:"範例・王大明",lv:true,
     cv:[{t:1,v:1500},{t:3,v:8800},{t:6,v:19600},{t:10,v:22300}],
     ben:{death:[{n:"範例・王太太",r:"配偶",m:"順位",v:"1"},{n:"範例・王小寶",r:"子女",m:"順位",v:"2"}],mat:[{n:"範例・王大明",r:"本人",m:"均分",v:""}],live:[{n:"範例・王大明",r:"本人",m:"均分",v:""}]}},
    {name:"台幣增額終身壽險（範例・未填解約金表）",co:"範例人壽",cur:"台幣",pr:2,dr:"",eff:"114/05/19",yrs:20,prem:120000,sa:3000000,age:44,sex:"男",st:"正常",own:"範例・王大明",ins:"範例・王小寶",lv:false,cv:[],
     ben:{death:[{n:"範例・王大明",r:"父母",m:"均分",v:""},{n:"範例・王太太",r:"父母",m:"均分",v:""}],mat:[{n:"範例・王小寶",r:"本人",m:"均分",v:""}],live:[{n:"範例・王小寶",r:"本人",m:"均分",v:""}]}}]};
  KC.unshift(c); if(typeof KCUR!=="undefined") KCUR=c.id; save(); if(typeof renderClients==="function") renderClients(); if(typeof toast==="function") toast("✓ 已加入範例客戶「範例・王大明」，可以點理賠試算、建檔修改、資產看看"); };
document.addEventListener("click",e=>{ if(e.target.closest("#mc-demo")) window.mcDemo(); });
})();
