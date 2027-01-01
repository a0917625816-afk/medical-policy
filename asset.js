/* 我的客戶 → 資產：儲蓄險解約金（預定利率／宣告利率）＋受益人 */
(function(){
const $q=(r,s)=>r.querySelector(s), $a=(r,s)=>[...r.querySelectorAll(s)];
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const N=v=>{ const n=parseFloat(String(v==null?"":v).replace(/[,，\s]/g,"")); return isFinite(n)?n:0; };
const F=v=>Math.round(v).toLocaleString("zh-TW");
const FW=v=>{ const a=Math.abs(v); return a>=1e4?(Math.round(v/1e3)/10).toLocaleString("zh-TW")+" 萬":F(v); };
const SYM={"台幣":"NT$","美元":"US$","澳幣":"AU$","人民幣":"RMB ","日圓":"JP¥","歐元":"€"};
const FXK=(typeof KEY!=="undefined"?KEY:"mpe")+":as-fx";
const FXD={"台幣":1,"美元":31,"澳幣":20.5,"人民幣":4.4,"日圓":0.21,"歐元":34.5};
let FX={...FXD}; try{ Object.assign(FX,JSON.parse(localStorage.getItem(FXK))||{}); }catch(e){}
const fxSave=()=>{ try{ localStorage.setItem(FXK,JSON.stringify(FX)); }catch(e){} };
const REL=["本人","配偶","子女","父母","兄弟姊妹","祖父母","孫子女","法定繼承人","其他"];
const MODE=["均分","順位","比例"];
function openTree(p){ const sv=()=>{ try{ save(); }catch(e){} }; if(window.benTree) return benTree.open(p,sv); const sc=document.createElement("script"); sc.src="bentree.js?b="+(typeof BUILD!=="undefined"?BUILD:Date.now()); sc.onload=()=>benTree.open(p,sv); document.head.appendChild(sc); }
const BEN=[["death","身故受益人"],["mat","滿期受益人"],["live","生存受益人"]];
const STAT=["正常","繳清","減額繳清","展期","停效"];
const nowROC=()=>new Date().getFullYear()-1911;
/* 生效日：民國 yyy/mm/dd 或西元 */
function effY(s){ let m=String(s||"").match(/(\d{2,4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/); if(!m){ const q=String(s||"").trim().match(/^(\d{2,3}|(?:19|20)\d{2})(\d{2})(\d{2})$/); if(q) m=q; } if(!m) return null; let y=+m[1]; if(y>1911) y-=1911; return {y,m:+m[2],d:+(m[3]||1)}; }
function polYearNow(p){ const e=effY(p.eff); if(!e) return 1; const n=new Date(); const pass=(n.getMonth()+1)*100+n.getDate()>=e.m*100+e.d; return Math.max(1,nowROC()-e.y+(pass?1:0)); } /* 用生效月日判斷，還沒到週年日不算下一年度 */
function paidYears(p){ const py=polYearNow(p), n=Math.max(1,N(p.yrs)||1); if(N(p.paid)>0) return Math.min(n,N(p.paid)); return Math.min(n,py); }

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
.as-ben{display:grid;grid-template-columns:1.3fr 1fr .9fr .7fr auto;gap:6px;align-items:center;margin-top:4px}.as-ben input,.as-ben select{padding:6px 8px;font-size:14px;min-width:0;width:100%;box-sizing:border-box}.as-ben{min-width:0}
.as-bt{font-size:13px;font-weight:800;color:#3d5fb8;margin-top:6px;display:flex;justify-content:space-between;align-items:center}
.as-x{border:0;background:none;color:var(--muted);font-size:20px;cursor:pointer;min-width:44px;min-height:44px;border-radius:10px}.as-x:active{background:var(--soft)}
.as-tbw{overflow-x:auto;border:1px solid var(--line);border-radius:12px}.as-tb{width:100%;border-collapse:collapse;font-size:13.5px;min-width:560px}.as-tb th{background:var(--soft);padding:8px;text-align:right;font-size:12.5px;position:sticky;top:0}.as-tb td{padding:7px 8px;border-top:1px solid var(--line);text-align:right;white-space:nowrap}.as-tb th:first-child,.as-tb td:first-child{text-align:left}
.as-tb tr.be td{background:#e9f7ee;font-weight:800}.as-tb tr.as-now td:first-child{font-weight:800}.as-tb .dv{color:#3d5fb8}.as-est{font-size:10.5px;background:#fff0d6;color:#a8700f;border-radius:6px;padding:1px 5px;margin-left:3px}
.as-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted)}.as-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.as-seg{display:flex;gap:6px;flex-wrap:wrap}.as-seg button{border:1px solid var(--line);background:var(--bg);border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer;color:var(--ink)}.as-seg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent-deep)}
.as-note{font-size:12px;color:var(--muted);line-height:1.6}
.as-sugg{border:1px solid var(--line);border-radius:10px;background:var(--surface);max-height:220px;overflow:auto}.as-sugg button{display:block;width:100%;text-align:left;border:0;border-top:1px solid var(--line);background:none;padding:7px 10px;font:inherit;font-size:13.5px;cursor:pointer;color:var(--ink)}.as-sugg button:first-child{border-top:0}.as-sugg small{color:var(--muted)}
.as-w>*,#as-print{min-width:0}
.cv-h{margin:14px 0 6px;font-size:16px;border-bottom:2px solid var(--line);padding-bottom:4px}.cv-pol{display:flex;justify-content:space-between;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:9px 12px;margin-bottom:6px;background:var(--bg)}.cv-pol b{font-size:14.5px}.cv-pol small{display:block;color:var(--muted);font-size:12px}.cv-pp{white-space:nowrap;font-size:13px}.cv-ben{display:grid;gap:2px}.asb{margin-top:14px;font-family:inherit}.asb h4{margin:0 0 6px;font-size:16px}.asb-t{width:100%;border-collapse:collapse;font-size:13px;background:#fff;color:#2f2a24}.asb-t th{background:#f6ecdc;padding:6px;font-size:12px;text-align:right;border:1px solid #ead9bf}.asb-t td{padding:6px;border:1px solid #ead9bf;text-align:right;vertical-align:top}.asb-t th:first-child,.asb-t td:first-child,.asb-t td.bn,.asb-t th:last-child{text-align:left}.asb-t td small{display:block;color:#8a7d6b;font-size:11px}.asb-t .bn small{display:inline}.asb-t .bn div{margin-bottom:2px}.asb-t .bn i{font-style:normal;font-weight:800;color:#3d5fb8;margin-right:4px}.asb-t .dv{color:#3d5fb8}.asb-t tfoot td{font-weight:800;background:#fbf5ea;white-space:nowrap}.asb-no{color:#c0503c}.asb-n{font-size:11.5px;color:#8a7d6b;margin:6px 0 0}.cv-cov .cv-zero b{color:#c0503c;font-size:14px}.cv-cov em{display:block;font-style:normal;font-size:11.5px;margin-top:3px;font-weight:700}.cv-cov em.ok{color:#2e8b57}.cv-cov em.mid{color:#a8700f}.cv-cov em.bad{color:#c0503c}.cv-cov .cv-low b{color:#a8700f}.cv-gapl{margin:0 0 6px;font-size:13px}.cv-gapl .bad{color:#c0503c}.cv-need{margin:8px 0;border:1px dashed var(--line);border-radius:12px;padding:6px 10px}.cv-need summary{cursor:pointer;font-weight:700;font-size:13px}.cv-nd{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:6px;margin:8px 0}.cv-nd label{display:flex;flex-direction:column;font-size:12px;color:var(--muted)}.cv-nd label>span{margin-bottom:2px}.cv-nd input{padding:6px 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;width:100%}.cv-nd i{font-style:normal;font-size:11px}@media print{.cv-need{display:none}}.cv-det{border:1px solid var(--line);border-radius:12px;padding:6px 10px;margin-top:6px;background:var(--bg)}.cv-det summary{cursor:pointer;font-weight:800;font-size:14px}.cv-it{display:flex;justify-content:space-between;gap:8px;border-top:1px dashed var(--line);padding:5px 0;font-size:13px}.cv-it small{display:block;color:var(--muted);font-size:11.5px;font-weight:400}.cv-it b{text-align:right;white-space:nowrap}.as-sum small+small{display:block}
@media (max-width:599px){.as-w{padding:14px}.as-sum{grid-template-columns:1fr 1fr}.as-sum div{padding:8px 10px}.as-sum b{font-size:16px}.cv-pol{flex-wrap:wrap}.as-tb{min-width:0;font-size:12px}.as-tb th,.as-tb td{padding:6px 5px}.as-tb th{font-size:11px}.as-ben{grid-template-columns:1fr 1fr;border-bottom:1px dashed var(--line);padding-bottom:6px}.as-ben .as-x{justify-self:end;grid-column:1/-1;font-size:13px}.as-ben .as-x::after{content:" 刪除"}}
`; document.head.appendChild(st); }

/* ---- 對話框 ---- */
let C=null, VIEW="list", EDIT=null, TB={sel:"all",cur:"twd",span:"near"};
let TGT=null; /* 客戶頁內嵌模式：畫在頁面裡，不開視窗 */
function dlg(){ if(TGT) return TGT; let d=document.getElementById("as-dlg"); if(!d){ d=document.createElement("dialog"); d.id="as-dlg"; d.className="as-dlg"; document.body.appendChild(d); d.addEventListener("close",()=>{ if(typeof renderClients==="function") try{renderClients();}catch(e){} }); } return d; }
function save(){ if(typeof kcSave==="function") kcSave(); }
const twd=(p,v)=>v*(FX[p.cur]||1);

window.assetDlg=function(c){ TGT=null; BACK="list"; C=c; if(!C.assets) C.assets=[]; VIEW="list"; EDIT=null; draw(); const d=dlg(); if(d.tagName==="DIALOG"&&!d.open) d.showModal(); if(typeof savLoad==="function") savLoad().catch(()=>{}); };
/* 保單檢視／保險存摺用：儲蓄險解約金＋受益人表 */
window.assetBookHTML=function(c){ const A=(c&&c.assets)||[]; if(!A.length) return ""; let tp=0,tg=0,td=0;
  const one=(x,L)=>`${E(x.n)}<small>（${E(x.r||"")}${x.m==="比例"&&x.v?"・"+E(x.v)+"%":x.m==="順位"&&x.v?"・第 "+E(x.v)+" 順位":x.m==="均分"&&L.length>1?"・均分":""}）</small>`;
  const benTxt=L=>{ L=(L||[]).filter(x=>x&&x.n); return L.length?L.map(x=>one(x,L)).join("、"):""; };
  const rows=A.map(p=>{ const t=polYearNow(p), R=calc(p,Math.max(t,N(p.yrs)+20,40)), x=R.rows[t-1]||{P:0,G:0,D:0}; const sy=SYM[p.cur]||""; tp+=twd(p,x.P); tg+=twd(p,x.G); td+=twd(p,x.D);
    const ey=effYear(p); const be=R.beD||R.beG; const beTxt=be?`第 ${be} 年${ey?`<small>（民國 ${ey+be-1}）</small>`:""}`:"—";
    const bn=BEN.map(([b,tt])=>{ const s=benTxt(p.ben&&p.ben[b]); return s?`<div><i>${tt.replace("受益人","")}</i>${s}</div>`:""; }).join("")||'<span class="asb-no">未填</span>';
    return `<tr><td><b>${E(p.name||"儲蓄險")}</b><small>${E(p.co||"")}・${E(p.cur||"")}・${E(p.eff||"—")} 生效・${N(p.yrs)||"?"} 年期・${E(p.st||"正常")}${R.est?' <span class="as-est">估算</span>':""}</small></td><td>${sy}${F(N(p.prem))}</td><td>${sy}${F(x.P)}</td><td>${sy}${F(x.G)}</td><td class="dv">${N(p.dr)>N(p.pr)?sy+F(x.D):"—"}</td><td>${beTxt}</td><td class="bn">${bn}</td></tr>`; }).join("");
  return `<section class="asb"><h4>💰 儲蓄險・本年度末解約金與受益人</h4><table class="asb-t"><thead><tr><th>商品</th><th>年繳</th><th>累積已繳</th><th>本年度末解約金<br>（預定利率）</th><th>本年度末解約金<br>（宣告利率）</th><th>保本年度</th><th>受益人</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>合計（換算台幣）</td><td></td><td>NT$ ${FW(tp)}</td><td>NT$ ${FW(tg)}</td><td class="dv">NT$ ${FW(td)}</td><td colspan="2"></td></tr></tfoot></table><p class="asb-n">預定利率解約金為保單保證；宣告利率解約金依目前宣告利率推算，非保證。標「估算」的保單沒有填解約金表，由保費與利率推估。實際以保險公司資料為準。</p></section>`; };
window.assetDeathSA=function(c){ const me=String((c&&c.name)||"").trim(); return ((c&&c.assets)||[]).reduce((t,p)=>{ const ins=String(p.ins||"").trim(); if(ins&&ins!==me&&!/本人/.test(ins)) return t;
  let v=N(p.sa); if(/繳清/.test(p.st||"")){ const yr=polYearNow(p), x=calc(p,yr).rows[yr-1]; v=x?Math.max(x.G,x.D):0; } return t+twd(p,v); },0); };
window.clientViewIn=function(el,c){ TGT=el; C=c; if(!C.assets) C.assets=[]; VIEW="cv"; drawCV(); if(typeof savLoad==="function") savLoad().catch(()=>{}); };
window.assetNewWith=function(pre){ if(!C) return; EDIT={i:null,p:Object.assign(blank(),pre||{})}; VIEW="edit"; draw(); };
window.assetIn=function(el,c){ TGT=el; BACK="list"; C=c; if(!C.assets) C.assets=[]; VIEW="list"; EDIT=null; draw(); if(typeof savLoad==="function") savLoad().catch(()=>{}); };
window.asTargetOff=function(){ TGT=null; };
window.assetSummary=function(c){ const A=(c&&c.assets)||[]; if(!A.length) return ""; let tg=0,td=0; A.forEach(p=>{ const t=polYearNow(p); const x=calc(p,t).rows[t-1]; if(x){ tg+=twd(p,x.G); td+=twd(p,x.D); } }); return `儲蓄險 ${A.length} 張・本保單年度末解約金約 NT$ ${FW(td)}`; };

function draw(){ const d=dlg(); d.innerHTML=`<div class="as-w">${VIEW==="edit"?formHTML():VIEW==="table"?tableHTML():listHTML()}</div>`; wire(d); }

function listHTML(){ const A=C.assets; let tp=0,tg=0,td=0;
  const cards=A.map((p,i)=>{ const t=polYearNow(p), R=calc(p,Math.max(t,N(p.yrs)+20,40)), x=R.rows[t-1]||{P:0,G:0,D:0}; tp+=twd(p,x.P); tg+=twd(p,x.G); td+=twd(p,x.D); const s=SYM[p.cur]||"";
    return `<div class="as-card"><h4>${E(p.name||"（未命名儲蓄險）")}</h4><div class="m">${E(p.co||"")}${p.eff?`・生效 ${E(p.eff)}`:""}・${N(p.yrs)||"?"} 年期・年繳 ${s}${F(N(p.prem))}・已繳 ${paidYears(p)} 年・${E(p.st||"正常")}</div>
      ${N(p.pr)?`<span class="as-pill r">預定利率 ${N(p.pr)}%</span>`:""}${N(p.dr)?`<span class="as-pill d">宣告利率 ${N(p.dr)}%${p.dym?`（${E(p.dym)}）`:""}</span>`:""}${R.beG?`<span class="as-pill b">預定利率第 ${R.beG} 年保本</span>`:""}${R.beD&&R.beD!==R.beG?`<span class="as-pill b">宣告利率第 ${R.beD} 年保本</span>`:""}${R.est?`<span class="as-pill e">未填解約金表・估算</span>`:""}${!N(p.pr)?`<span class="as-pill e">未填預定利率，之後年度不會成長</span>`:""}
      <div class="as-two"><span>本年度末解約金（預定利率）<br><b>${s}${F(x.G)}</b></span>${N(p.dr)>N(p.pr)?`<span>本年度末解約金（宣告利率）<br><b class="dv">${s}${F(x.D)}</b></span>`:""}<span>累積已繳<br><b>${s}${F(x.P)}</b></span></div>
      <div class="as-act"><button type="button" class="btn sm" data-as-tb="${i}">年度解約金表</button><button type="button" class="btn ghost sm" data-as-ed="${i}">受益人編輯</button><button type="button" class="btn ghost sm" data-as-tree="${i}">受益人關係圖</button><button type="button" class="kdel sm" data-as-del="${i}" aria-label="刪除">✕</button></div></div>`; }).join("");
  const fxs=[...new Set(A.map(p=>p.cur).filter(c=>c&&c!=="台幣"))];
  return `<div class="as-top"><h3>💰 ${E(C.name||"客戶")}的儲蓄險</h3><div class="as-act"><button type="button" class="btn ghost sm" data-as-all ${A.length?"":"disabled"}>全部合計表</button><button type="button" class="btn ghost sm" data-as-close>關閉</button></div></div>
   ${A.length?`<div class="as-sum"><div><small>儲蓄險</small><b>${A.length} 張</b></div><div><small>累積已繳（台幣）</small><b>NT$ ${FW(tp)}</b></div><div><small>本年度末解約金・預定利率</small><b>NT$ ${FW(tg)}</b></div><div><small>本年度末解約金・宣告利率</small><b style="color:#3d5fb8">NT$ ${FW(td)}</b></div>${fxs.map(cu=>`<div><small>匯率 ${E(cu)}（可改）</small><input type="number" step="0.01" data-as-fx="${E(cu)}" value="${FX[cu]||""}"></div>`).join("")}</div>`:""}
   ${cards}<button type="button" class="as-add" data-as-new>＋ 新增儲蓄險</button>
   <p class="as-note">預定利率解約金＝保單保證的解約金（照保單上的解約金表輸入最準）；宣告利率解約金＝依目前宣告利率往後推算，宣告利率每月可能調整，非保證。實際金額以保險公司保單價值準備金及解約金為準。</p>`; }

function blank(){ return {name:"",co:"",id:"",cur:"美元",pr:"",dr:"",dym:"",eff:"",yrs:6,prem:"",sa:"",age:C.age===0||C.age==="0"?0:(C.age||""),sex:C.s||"男",st:"正常",own:C.name||"",ins:C.name||"",cv:[{t:1,v:""},{t:3,v:""},{t:5,v:""},{t:10,v:""},{t:20,v:""}],ben:{death:[{n:"",r:"配偶",m:"均分",v:""}],mat:[{n:C.name||"",r:"本人",m:"均分",v:""}],live:[{n:C.name||"",r:"本人",m:"均分",v:""}]}}; }
function names(){ const s=new Set([C.name].filter(Boolean)); try{ (KC||[]).forEach(k=>{ if(k.name) s.add(k.name); (k.assets||[]).forEach(a=>BEN.forEach(([b])=>((a.ben||{})[b]||[]).forEach(x=>x.n&&s.add(x.n)))); }); }catch(e){} return [...s]; }

function formHTML(){ const p=EDIT.p; const cur=Object.keys(SYM);
  const benRows=b=>(p.ben[b]||[]).map((x,i)=>`<div class="as-ben" data-bk="${b}" data-bi="${i}"><input list="as-names" placeholder="姓名" data-bf="n" value="${E(x.n)}"><select data-bf="r">${REL.map(r=>`<option${r===x.r?" selected":""}>${r}</option>`).join("")}</select><select data-bf="m">${MODE.map(r=>`<option${r===x.m?" selected":""}>${r}</option>`).join("")}</select><input data-bf="v" placeholder="${x.m==="比例"?"%":x.m==="順位"?"順位":"—"}" value="${E(x.v)}" ${x.m==="均分"?"disabled":""}><button type="button" class="as-x" data-ben-del="${b}:${i}" aria-label="刪除">✕</button></div>`).join("");
  return `<div class="as-top"><h3>${EDIT.i==null?"新增":"編輯"}儲蓄險</h3><div class="as-act"><button type="button" class="btn ghost sm" data-as-back>取消</button></div></div>
  <div class="as-f">
   <label>商品名稱（打字搜尋保發中心商品，或直接自己輸入）<input id="as-name" autocomplete="off" value="${E(p.name)}" placeholder="例：88美傳富、豐富美利"></label><div id="as-sugg"></div>
   <div id="as-autoinfo">${p.id?autoInfo(p):""}</div>
   <div class="as-g"><label>保險公司<input data-f="co" value="${E(p.co)}"></label><label>幣別<select data-f="cur">${cur.map(c=>`<option${c===p.cur?" selected":""}>${c}</option>`).join("")}</select></label><label>預定利率（%）<input data-f="pr" type="number" step="0.01" value="${E(p.pr)}" placeholder="例 2.25"></label><label>宣告利率（%）<input data-f="dr" type="number" step="0.01" value="${E(p.dr)}" placeholder="傳統型留空"></label></div>
   <div class="as-g"><label>生效日（民國）<input data-f="eff" value="${E(p.eff)}" placeholder="111/09/06"></label><label>繳費年期<input data-f="yrs" type="number" value="${E(p.yrs)}"></label><label>年繳保費<input data-f="prem" inputmode="decimal" value="${E(p.prem)}"></label><label>保額<input data-f="sa" inputmode="decimal" value="${E(p.sa)}"></label></div>
   <div class="as-g"><label>投保年齡<input data-f="age" type="number" value="${E(p.age)}"></label><label>性別<select data-f="sex"><option${p.sex!=="女"?" selected":""}>男</option><option${p.sex==="女"?" selected":""}>女</option></select></label><label>保單狀況<select data-f="st">${STAT.map(s=>`<option${s===p.st?" selected":""}>${s}</option>`).join("")}</select></label><label>已繳年數（繳清／減額時填）<input data-f="paid" type="number" value="${E(p.paid||"")}" placeholder="空白＝依生效日推算"></label></div>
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
    if("asClose" in ds){ d.close&&d.close(); return; }
    if("asNew" in ds){ EDIT={i:null,p:blank()}; VIEW="edit"; draw(); setTimeout(()=>{ const n=$q(d,"#as-name"); n&&n.focus(); },50); return; }
    if(ds.asEd!=null){ EDIT={i:+ds.asEd,p:JSON.parse(JSON.stringify(C.assets[+ds.asEd]))}; ["death","mat","live"].forEach(b=>{ EDIT.p.ben=EDIT.p.ben||{}; EDIT.p.ben[b]=EDIT.p.ben[b]||[]; }); EDIT.p.cv=EDIT.p.cv||[]; [1,3,5,10,20].forEach(t=>{ if(!EDIT.p.cv.some(x=>N(x.t)===t)) EDIT.p.cv.push({t,v:""}); }); EDIT.p.cv.sort((a,b)=>N(a.t)-N(b.t)); VIEW="edit"; draw(); setTimeout(()=>{ const sec=[...document.querySelectorAll(".as-sec")].find(x=>x.textContent.trim()==="受益人"); if(sec) sec.scrollIntoView({behavior:"smooth",block:"start"}); },60); return; }
    if(ds.asTree!=null){ openTree(C.assets[+ds.asTree]); return; }
    if(ds.asDel!=null){ const p=C.assets[+ds.asDel]; if(confirm(`確定刪除「${p.name||"這張儲蓄險"}」？`)){ C.assets.splice(+ds.asDel,1); save(); draw(); } return; }
    if(ds.asTb!=null){ TB.sel=ds.asTb; TB.cur=C.assets[+ds.asTb].cur==="台幣"?"twd":"orig"; VIEW="table"; draw(); return; }
    if("asAll" in ds){ TB.sel="all"; TB.cur="twd"; VIEW="table"; draw(); return; }
    if("asBack" in ds){ EDIT=null; if(VIEW==="table"&&BACK==="cv"){ BACK="list"; drawCV(); return; } VIEW="list"; draw(); return; }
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


/* ===== 客戶總覽：醫療／產險／儲蓄險＋受益人，一頁看完 ===== */
function benEditHTML(ai,p){ p.ben=p.ben||{}; return `<div class="cv-ben">${BEN.map(([b,t])=>{ const L=p.ben[b]=p.ben[b]||[]; return `<div class="as-bt"><span>${t}${L.length?`（${L.length} 位）`:""}</span><button type="button" class="btn ghost sm" data-cvb-add="${ai}:${b}">＋ 一位</button></div>${L.length?L.map((x,i)=>`<div class="as-ben" data-cvb="${ai}:${b}:${i}"><input list="as-names2" placeholder="姓名" data-bf="n" value="${E(x.n)}"><select data-bf="r">${REL.map(r=>`<option${r===x.r?" selected":""}>${r}</option>`).join("")}</select><select data-bf="m">${MODE.map(r=>`<option${r===x.m?" selected":""}>${r}</option>`).join("")}</select><input data-bf="v" placeholder="${x.m==="比例"?"%":x.m==="順位"?"順位":"—"}" value="${E(x.v)}" ${x.m==="均分"?"disabled":""}><button type="button" class="as-x" data-cvb-del="${ai}:${b}:${i}" aria-label="刪除">✕</button></div>`).join(""):`<div class="as-note">尚未填寫</div>`}`; }).join("")}</div>`; }
function polRowHTML(r,k){ const p=(typeof P!=="undefined")&&r.i!=null?P[r.i]:null; let nm, co="", ty="";
  if(r.proj!=null){ const pj=(typeof PROJ!=="undefined"&&PROJ[r.proj])||{}; nm=pj.name||"產險專案"; co=pj.co||""; ty="產險專案"; }
  else if(r.cust){ nm=r.cust.name||"自訂保單"; co=r.cust.co||""; ty="自己輸入"; }
  else if(p){ nm=p.name; co=(typeof CO!=="undefined"&&CO[p.co])||p.co; ty=(typeof TYPE_INFO!=="undefined"&&TYPE_INFO[p.type]?TYPE_INFO[p.type].n:""); }
  else nm="（資料庫找不到）";
  const pjPl=r.proj!=null&&typeof PROJ!=="undefined"&&PROJ[r.proj]?((PROJ[r.proj].plans||[])[+r.plan||0]||{}).n:""; const meta=[r.proj!=null?pjPl:r.plan,r.amt?F(r.amt)+(r.amt<100?" 單位":" "+((p&&typeof polCur==="function"&&polCur(p)||{u:"元"}).u)):"",r.y].filter(Boolean).join("・");
  return `<div class="cv-pol"><div><b>${E(nm)}</b><small>${E(co)}${ty?`・${E(ty)}`:""}${meta?`・${E(meta)}`:""}</small></div><div class="cv-pp" data-cvp="${k}">${r.pa>0?`<b>${F(r.pa)}</b> 元`:'<span class="as-note">計算中…</span>'}</div></div>`; }
window.clientView=function(c){ TGT=null; C=c; if(!C.assets) C.assets=[]; const d=dlg(); VIEW="cv"; drawCV(); if(d.tagName==="DIALOG"&&!d.open) d.showModal(); if(typeof savLoad==="function") savLoad().catch(()=>{}); };
function drawCV(){ const d=dlg(); const c=C; const rows=c.rows||[];
  const isProp=r=>r.proj!=null||(r.i!=null&&typeof P!=="undefined"&&P[r.i]&&P[r.i].prop)||(r.cust&&r.cust.prop);
  const med=[],prp=[]; rows.forEach((r,k)=>(isProp(r)?prp:med).push([r,k]));
  const cars=c.cars||[];
  const A=c.assets||[]; let tg=0,td=0,tp=0;
  const assetHTML=A.map((p,i)=>{ const t=polYearNow(p), R=calc(p,Math.max(t,N(p.yrs)+20,40)), x=R.rows[t-1]||{P:0,G:0,D:0}; tp+=twd(p,x.P); tg+=twd(p,x.G); td+=twd(p,x.D); const sy=SYM[p.cur]||"";
    return `<div class="as-card"><h4>${E(p.name||"儲蓄險")}</h4><div class="m">${E(p.co||"")}・${E(p.cur||"")}・生效 ${E(p.eff||"—")}・${N(p.yrs)||"?"} 年期・年繳 ${sy}${F(N(p.prem))}・${E(p.st||"正常")}・要保人 ${E(p.own||"—")}・被保人 ${E(p.ins||"—")}</div>
     ${N(p.pr)?`<span class="as-pill r">預定利率 ${N(p.pr)}%</span>`:""}${N(p.dr)?`<span class="as-pill d">宣告利率 ${N(p.dr)}%</span>`:""}${R.beG?`<span class="as-pill b">預定第 ${R.beG} 年保本</span>`:""}${R.beD&&R.beD!==R.beG?`<span class="as-pill b">宣告第 ${R.beD} 年保本</span>`:""}
     <div class="as-two"><span>累積已繳<br><b>${sy}${F(x.P)}</b></span><span>本年度末解約金（預定）<br><b>${sy}${F(x.G)}</b></span>${N(p.dr)>N(p.pr)?`<span>本年度末解約金（宣告）<br><b class="dv">${sy}${F(x.D)}</b></span>`:""}</div>
     <div class="as-act"><button type="button" class="btn ghost sm" data-cv-tb="${i}">年度解約金表</button></div>
     <div class="as-sec">受益人 <button type="button" class="btn ghost sm" data-cv-tree="${i}" style="margin-left:8px">看關係圖・傳給客戶</button></div>${benEditHTML(i,p)}</div>`; }).join("");
  d.innerHTML=`<div class="as-w"><div class="as-top"><h3>📋 ${E(c.name||"客戶")}・客戶總覽</h3><div class="as-act"><button type="button" class="btn ghost sm" data-cv-print>🖨 列印</button><button type="button" class="btn ghost sm" data-as-close>關閉</button></div></div>
   <div class="as-sum"><div><small>基本資料</small><b>${E(c.age===0||c.age==="0"?"0":(c.age||"—"))} 歲・${E(c.s||"")}性</b>${c.bd?`<small>生日 ${E(c.bd)}</small>`:""}</div><div><small>醫療／壽險保單</small><b>${new Set(med.map(([r])=>r.g)).size} 張</b></div><div><small>產險／車險</small><b>${new Set(prp.map(([r])=>r.g)).size+cars.length} 張</b></div><div><small>儲蓄險</small><b>${A.length} 張</b></div><div><small>保單年繳保費合計</small><b id="cv-tot">計算中…</b></div></div>
   <div class="as-act"><button type="button" class="btn sm" data-cv-go="calc">理賠試算</button><button type="button" class="btn ghost sm" data-cv-go="life">修改保單</button><button type="button" class="btn ghost sm" data-cv-go="asset">💰 資產編輯</button></div>
   <div id="cv-print">
   <h4 class="cv-h">🛡 保障總覽</h4><div id="cv-cover"><p class="as-note">計算中…</p></div>
   <h4 class="cv-h">🩺 醫療／壽險保單</h4>${med.length?med.map(([r,k])=>polRowHTML(r,k)).join(""):'<p class="as-note">沒有醫療保單。</p>'}
   <h4 class="cv-h">🏠 產險／車險</h4>${prp.length?prp.map(([r,k])=>polRowHTML(r,k)).join(""):""}${cars.map(x=>`<div class="cv-pol"><div><b>${E(x.name||"車險")}</b><small>${x.kind==="car"?"汽車":"機車"}</small></div><div class="cv-pp">${x.prem?`<b>${F(x.prem)}</b> 元`:""}</div></div>`).join("")}${!prp.length&&!cars.length?'<p class="as-note">沒有產險或車險。</p>':""}
   <h4 class="cv-h">💰 儲蓄險（含受益人）</h4>${A.length?`<div class="as-sum"><div><small>累積已繳（台幣）</small><b>NT$ ${FW(tp)}</b></div><div><small>本年度末解約金・預定</small><b>NT$ ${FW(tg)}</b></div><div><small>本年度末解約金・宣告</small><b style="color:#3d5fb8">NT$ ${FW(td)}</b></div></div>${assetHTML}`:'<p class="as-note">還沒有儲蓄險，到「資產」分頁新增。</p>'}
   </div><datalist id="as-names2">${names().map(n=>`<option value="${E(n)}">`).join("")}</datalist>
   <p class="as-note">受益人直接在這裡填，改完自動儲存。保費依費率表試算，有填「實繳保費」的以實繳為準。</p></div>`;
  wireCV(d); fillPrem(c,d); fillCover(c,d); }

const COVK=[["day","住院日額","每天"],["misc","實支・住院雜費","每次上限"],["surgMax","手術（最高）","每次"],["cancer","癌症一次金",""],["major","重大傷病一次金",""],["disab","失能一次金",""],["ltc","長照","每月"],["death","身故",""],["accDeath","意外身故（另外加給）",""],["accDisab","意外失能（最高）",""],["accReal","意外醫療實支","每次"]];
const COVG={hosp:"住院",surg:"手術",cancer:"癌症",major:"重大傷病",disab:"失能",ltc:"長照",death:"身故",acc:"意外",opd:"門診"};
const NEED_DEF={day:3000,misc:200000,accReal:100000,cancer:1000000,major:1000000,disab:3000000,ltc:30000,death:3000000};
const NEEDK=[["day","住院日額","元／天"],["misc","實支雜費上限","萬"],["accReal","意外醫療實支","萬"],["cancer","癌症一次金","萬"],["major","重大傷病一次金","萬"],["disab","失能一次金","萬"],["ltc","長照","元／月"],["death","身故","萬"]];
window.covNeed=function(c){ const o=Object.assign({},NEED_DEF,(c&&c.needs)||{}); if(c&&+c.need>0&&!(c.needs&&c.needs.death!=null&&c.needs.death!=="")) o.death=+c.need*10000; return o; };
const FY=v=>v>=1e4?FW(v)+"元":F(v)+" 元";
let COV=null;
async function fillCover(c,d){ const box=d.querySelector("#cv-cover"); if(!box) return; if(!(c.rows||[]).length||typeof bundleCalc!=="function"){ box.innerHTML='<p class="as-note">沒有保單資料。</p>'; return; }
  try{ const who={s:c.s,age:c.age,bd:c.bd||"",job:c.job||""};
    const item=r=>r.proj!=null?{cust:"pj",custObj:(typeof projCust==="function"&&projCust(r,c.age,c.s))||{_ben:[]}}:r.cust?{cust:r.cust.id||"c",custObj:r.cust}:{i:r.i,plan:r.plan||"",amt:r.amt||0,y:r.y||"",d:r.d||"",pa:r.pa||0};
    const o=await bundleCalc({items:c.rows.map(item)},who); COV=o; renderCover(c,d,o);
    (o.comps||[]).forEach((cp,k)=>{ const cell=d.querySelector(`[data-cvp="${k}"]`); if(cell&&cp&&cp.prem>0&&/無法|計算中/.test(cell.textContent)) cell.innerHTML=`<b>${F(cp.prem)}</b> 元`; });
  }catch(e){ box.innerHTML='<p class="as-note">保障計算失敗，請重新整理後再試。</p>'; console.error(e); } }
function renderCover(c,d,o){ const box=d.querySelector("#cv-cover"); if(!box||!o) return; const M=o.M||{}; const nd=covNeed(c); const kid=typeof isU15==="function"&&isU15(c.age,c.bd)&&!(c.needs&&c.needs.death); if(kid) nd.death=0;
  const wasOpen=!!(box.querySelector(".cv-need")||{}).open; let gap=0, ok=0;
  const sa=assetDeathSA(c);
  const tiles=COVK.map(([k,n,u])=>{ const v=(+M[k]||0)+(k==="death"?sa:0), t=nd[k]||0; let cls=v?"":"cv-zero", sub=k==="death"&&sa?`<em class="mid">含儲蓄險身故約 ${FY(sa)}（被保人是本人的）</em>`:""; if(k==="misc"&&M.miscDed) sub+=`<em class="mid">自負額型：自費要先超過 ${FY(M.miscDed)} 才開始賠，最多賠 ${FY(M.miscLim||v)}</em>`;
    if(t&&!v&&M.unk&&M.unk[k]){ sub+=`<em class="mid">算不出金額，請看保單</em>`; cls=""; } else if(t){ if(v>=t){ ok++; sub+=`<em class="ok">建議 ${FY(t)}・✓ 足夠</em>`; } else { gap++; sub+=`<em class="${v/t<.5?"bad":"mid"}">建議 ${FY(t)}・還差 ${FY(t-v)}</em>`; if(v&&v/t<.5) cls="cv-low"; } }
    return `<div class="${cls}"><small>${n}${u?`（${u}）`:""}</small><b>${v?F(v)+" 元":(M.unk&&M.unk[k])?"有，金額依條款":"沒有"}</b>${sub}</div>`; }).join("");
  const its=M.items||{}; const det=Object.keys(its).filter(k=>(its[k]||[]).length).map(k=>`<details class="cv-det"><summary>${COVG[k]||k}（${its[k].length} 項）</summary>${its[k].map(x=>`<div class="cv-it"><span>${E(x.n)}<small>${E(x.pol)}</small></span><b>${x.A!=null?F(x.A)+" 元":"依條款"}${x.f?`<small>${E(x.f)}</small>`:""}</b></div>`).join("")}</details>`).join("");
  const ed=`<details class="cv-need"${wasOpen?" open":""}><summary>⚙ 調整建議額度（只套用在這位客戶）</summary><div class="cv-nd">${NEEDK.map(([k,n,u])=>`<label><span>${n}</span><input type="number" min="0" step="any" data-need="${k}" value="${u==="萬"?nd[k]/1e4:nd[k]}"><i>${u}</i></label>`).join("")}</div><button type="button" class="btn ghost sm" data-need-reset>恢復預設值</button><p class="as-note">預設是一般參考值（日額 3,000、實支 20 萬、癌症／重大傷病 100 萬、失能 300 萬、長照每月 3 萬、身故 300 萬）；保單檢視的儀表板也用同一組數字。</p></details>`;
  { const ks=["day","misc","accReal","cancer","major","disab","ltc","death"], nm={day:"住院日額",misc:"醫療實支",accReal:"意外實支",cancer:"癌症",major:"重大傷病",disab:"失能",ltc:"長照",death:"身故"};
    const ax=ks.map(k=>{ const v=(+M[k]||0)+(k==="death"?sa:0), t=nd[k]||0; return {k,n:nm[k],r:t?Math.min(1,v/t):1}; });
    const names=ax.filter(x=>x.r<1).map(x=>x.n); c.cvs={gap,names,at:Date.now()}; try{ save(); }catch(e){}
    document.dispatchEvent(new CustomEvent("cv-score",{detail:{id:c.id,gap,ax,names}})); }
  box.innerHTML=`<p class="cv-gapl">${gap?`<b class="bad">${gap} 項低於建議額度</b>・`:""}${ok} 項已足夠</p><div class="as-sum cv-cov">${tiles}</div>${ed}${det}<p class="as-note">依網站整理的條款與目前保額加總（同類型多張保單相加），實際以保單條款為準；「沒有」代表目前保單裡沒有這類給付，可以當缺口參考。</p>`; }
async function fillPrem(c,d){ let tot=0, miss=0, one=0; const rows=c.rows||[];
  for(let k=0;k<rows.length;k++){ const r=rows[k]; const cell=d.querySelector(`[data-cvp="${k}"]`); let v=0;
    if(r.proj!=null){ if(typeof projCust==="function") v=+((projCust(r,c.age,c.s)||{}).prem)||0; }
    else if(r.cust) v=+r.cust.prem||0;
    else if(r.i!=null&&typeof P!=="undefined"&&P[r.i]&&typeof rowCalc==="function"){ /* 保費一律問共用算法（實繳、繳滿、職業、參考保費都在裡面） */
      try{ const RC=await rowCalc(c,r); if(RC&&RC.st.paid){ if(cell) cell.innerHTML='<b>0</b> 元<small>已繳滿</small>'; continue; } v=(RC&&RC.st.prem)||0; if(v>0&&RC.one){ one+=v; if(cell) cell.innerHTML=`<b>${F(v)}</b> 元<small>一次繳清</small>`; continue; } }catch(e){} }
    else v=+r.pa||0;
    const free=!v&&r.i!=null&&P[r.i]&&typeof isRider0==="function"&&isRider0(P[r.i]);
    if(cell) cell.innerHTML=v>0?`<b>${F(v)}</b> 元`:`<span class="as-note">${free?"沒有獨立保費":"無法自動算"}</span>`; if(v>0) tot+=v; else if(!free) miss++; }
  (c.cars||[]).forEach(x=>{ if(x.prem) tot+=x.prem; });
  const t=d.querySelector("#cv-tot"); if(t) t.innerHTML=tot||one?`NT$ ${F(tot)}${miss?`<small>另 ${miss} 張無法自動算</small>`:""}${one?`<small>另有一次繳清 ${F(one)} 元</small>`:""}`:"—"; }
function wireCV(d){
  d.onclick=e=>{ const t=e.target.closest("button"); if(!t) return; const ds=t.dataset;
    if("asClose" in ds){ d.close&&d.close(); return; }
    if(ds.cvGo){ const id=C.id; if(ds.cvGo==="asset"){ VIEW="list"; draw(); return; } d.close&&d.close(); if(ds.cvGo==="key"){ if(typeof KCUR!=="undefined") KCUR=id; save(); location.hash="#key"; } else { if(typeof CALC_SRC!=="undefined"){ CALC_SRC=id; try{ localStorage.setItem(KEY+":calc-src",id); }catch(e){} } location.hash="#calc"; } return; }
    if(ds.cvTb!=null){ TB.sel=ds.cvTb; TB.cur=C.assets[+ds.cvTb].cur==="台幣"?"twd":"orig"; VIEW="table"; BACK="cv"; draw(); return; }
    if(ds.cvTree!=null){ openTree(C.assets[+ds.cvTree]); return; }
    if(ds.cvbAdd){ const [i,b]=ds.cvbAdd.split(":"); const p=C.assets[+i]; p.ben[b].push({n:"",r:b==="death"?"子女":"本人",m:"均分",v:""}); save(); drawCV(); return; }
    if(ds.cvbDel){ const [i,b,j]=ds.cvbDel.split(":"); C.assets[+i].ben[b].splice(+j,1); save(); drawCV(); return; }
    if("needReset" in ds){ delete C.needs; save(); renderCover(C,d,COV); return; }
    if("cvPrint" in ds){ const el=d.querySelector("#cv-print"); if(!el) return; const w=window.open("","_blank"); if(!w) return; const css=document.getElementById("as-css").textContent; const clone=el.cloneNode(true); clone.querySelectorAll(".cv-need").forEach(x=>x.remove()); clone.querySelectorAll("input,select").forEach(x=>{ const s=document.createElement("span"); s.textContent=x.value||""; x.replaceWith(s); }); clone.querySelectorAll("button").forEach(b=>b.remove()); w.document.write(`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>${E(C.name||"客戶")}客戶總覽</title><style>:root{--surface:#fff;--soft:#f3efe6;--line:#ddd;--ink:#222;--muted:#666;--bg:#fff}body{font-family:"Noto Sans TC",sans-serif;padding:24px;color:#222}${css}</style></head><body><h2>${E(C.name||"客戶")}・客戶總覽</h2>${clone.innerHTML}<script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); return; }
  };
  const upd=el=>{ const row=el.closest("[data-cvb]"); if(!row) return false; const [i,b,j]=row.dataset.cvb.split(":"); const x=C.assets[+i].ben[b][+j]; x[el.dataset.bf]=el.value.trim(); save(); return {i:+i,b,el}; };
  d.oninput=e=>{ const el=e.target; if(el.dataset&&(el.dataset.bf==="n"||el.dataset.bf==="v")) upd(el); };
  d.onchange=e=>{ const el=e.target; if(el.dataset&&el.dataset.need){ const k=el.dataset.need, u=(NEEDK.find(z=>z[0]===k)||[])[2]; C.needs=C.needs||{}; C.needs[k]=Math.max(0,N(el.value))*(u==="萬"?1e4:1); save(); renderCover(C,d,COV); return; }
    if(el.dataset&&(el.dataset.bf==="r"||el.dataset.bf==="m")){ upd(el); if(el.dataset.bf==="m") drawCV(); } };
}
let BACK="list";

/* 範例客戶：保單、附約、資產、受益人都有，給業務練習與展示 */
window.mcDemo=function(){ if(typeof KC==="undefined") return; const ex=KC.find(c=>c.id==="demo-all"); if(ex&&(ex.demoV||0)<5){ KC=KC.filter(c=>c.id!=="demo-all"); } else if(ex){ if(typeof KCUR!=="undefined") KCUR=ex.id; if(typeof toast==="function") toast("範例客戶已經在列表裡了"); const el=document.querySelector('[data-mcid="demo-all"]'); el&&el.scrollIntoView({behavior:"smooth",block:"center"}); return; }
  const c={id:"demo-all",demoV:5,name:"範例・王大明",s:"男",age:45,bd:"70/05/20",rows:[
    {i:4880,g:"dgA",plan:"給付期間20年",amt:50000,y:"20年期"},
    {i:4741,g:"dgA",plan:"計劃六"},
    {i:4861,g:"dgA",plan:"給付期間10年",amt:20000,y:"20年期"},
    {i:2700,g:"dgB",plan:"計劃10",y:"20年期"},
    {i:2336,g:"dgC",amt:100000},
    {i:9277,g:"dgD",amt:1000000},
    {i:9241,g:"dgD",plan:"3萬",amt:30000},
    {i:8137,g:"dgF",amt:1000000,pa:1200}],
   assets:[
    {name:"全球人壽88美傳富利率變動型美元終身壽險（範例）",co:"全球人壽",cur:"美元",pr:2.25,dr:4.2,dym:"115 年 12 月",eff:"111/09/06",yrs:20,paid:3,prem:45483,sa:1000000,age:41,sex:"男",st:"繳清",own:"範例・王大明",ins:"範例・王大明",lv:true,
     cv:[{t:1,v:30500},{t:3,v:118000},{t:5,v:131000},{t:10,v:150000}],
     ben:{death:[{n:"範例・王太太",r:"配偶",m:"比例",v:"40"},{n:"範例・王小寶",r:"子女",m:"比例",v:"30"},{n:"範例・王小美",r:"子女",m:"比例",v:"30"}],mat:[{n:"範例・王大明",r:"本人",m:"均分",v:""}],live:[{n:"範例・王大明",r:"本人",m:"比例",v:"70"},{n:"範例・王太太",r:"配偶",m:"比例",v:"30"}]}},
    {name:"台灣人壽豐富美利美元利率變動型終身壽險（範例）",co:"台灣人壽",cur:"美元",pr:2.5,dr:4.05,dym:"115 年 12 月",eff:"111/04/29",yrs:6,prem:3450,sa:50000,age:40,sex:"男",st:"正常",own:"範例・王大明",ins:"範例・王大明",lv:true,
     cv:[{t:1,v:1500},{t:3,v:8800},{t:6,v:19600},{t:10,v:22300}],
     ben:{death:[{n:"範例・王太太",r:"配偶",m:"順位",v:"1"},{n:"範例・王小寶",r:"子女",m:"順位",v:"2"}],mat:[{n:"範例・王大明",r:"本人",m:"均分",v:""}],live:[{n:"範例・王大明",r:"本人",m:"均分",v:""}]}},
    {name:"台幣增額終身壽險（範例・未填解約金表）",co:"範例人壽",cur:"台幣",pr:2,dr:"",eff:"114/05/19",yrs:20,prem:120000,sa:3000000,age:12,sex:"男",st:"正常",own:"範例・王大明",ins:"範例・王小寶",lv:false,cv:[],
     ben:{death:[{n:"範例・王大明",r:"父母",m:"均分",v:""},{n:"範例・王太太",r:"父母",m:"均分",v:""},{n:"範例・王小美",r:"兄弟姊妹",m:"均分",v:""}],mat:[{n:"範例・王小寶",r:"本人",m:"均分",v:""}],live:[{n:"範例・王小寶",r:"本人",m:"均分",v:""}]}}]};
  KC.unshift(c); if(typeof KCUR!=="undefined") KCUR=c.id; save(); if(typeof renderClients==="function") renderClients(); if(typeof toast==="function") toast("✓ 已加入範例客戶「範例・王大明」"); setTimeout(()=>{ if(window.mcOpen) mcOpen(c.id); else window.clientView(c); },300); };
document.addEventListener("click",e=>{ if(e.target.closest("#mc-demo")) window.mcDemo(); });
})();
