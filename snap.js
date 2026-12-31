/* ===== 拍照建檔：拍保單／建議書 → AI 辨識 → 比對保單資料庫 → 確認存入建檔 =====
   獨立檔案，只用到 index.html 的 P、CO、KC、kcNew、kcSave、kgid、esc、fmtN、cnDig、location.hash。
   AI 辨識兩種模式：
   1. 正式：設定 SNAP_API（中繼站網址）後，照片直接送 AI 辨識（付費，尚未開通）。
   2. 暫用：複製辨識指令 → 把照片和指令貼到 ChatGPT → 把回傳的結果貼回來。 */
(function(){
const SNAP_API_KEY="snap-api"; const SNAP_MAX=10;
const SNAP_API_DEF="https://script.google.com/macros/s/AKfycbxP1h9c4mRHy7AV6cRlAaT4wLWQbmEidWMNCVCzpcRYoXXwGAW0Iw7fkpFyna65AKCt1w/exec";  /* 正式中繼站網址（Google Apps Script 網頁應用程式），開通後填入 */
const snapApi=()=>{ try{ return localStorage.getItem(SNAP_API_KEY)||SNAP_API_DEF; }catch(e){ return SNAP_API_DEF; } };
let SN={step:1,imgs:[],rows:[],who:{name:"",s:"",birth:"",age:""},cid:""};
const $s=q=>document.getElementById(q);
const PROMPT=`你是台灣保險保單辨識助手。請讀取我附上的保單／建議書照片（可能有多頁），只回傳一段 JSON，不要任何說明文字，不要用程式碼框。
格式：
{"insured":{"name":"被保險人姓名（看不到就空白）","gender":"男或女","birth":"YYYY/MM/DD（民國年請換成西元）"},
 "policies":[{"kind":"主約或附約","company":"保險公司名稱","name":"商品完整名稱","code":"商品代號或險種代號（沒有就空白）","amount":"保額原文，例如 100萬、1,000元、2單位","plan":"計劃別原文，例如 計劃3（沒有就空白）","years":"繳費年期，例如 20年（沒有就空白）","date":"投保日 YYYY/MM/DD（民國年換西元）","sure":"high 或 low（這一列有沒有看不清楚的地方）"}]}
規則：每一個主約、附約各一列；看不清楚的欄位寧可空白也不要猜，並把 sure 設為 low；不要輸出身分證字號、地址、電話。`;

/* ---------- 比對 ---------- */
const NORM_DROP=/保險股份有限公司|人壽|產物|保險|附約|附加條款|健康|終身|定期|一年期|一年|\(|\)|（|）|\s|・|－|-|型/g;
function nrm(s){ return cnDig(String(s||"")).toLowerCase().replace(NORM_DROP,""); }
function bigr(s){ const a=new Set(); for(let i=0;i<s.length-1;i++) a.add(s.slice(i,i+2)); if(s.length===1) a.add(s); return a; }
function dice(a,b){ if(!a.size||!b.size) return 0; let n=0; for(const x of a) if(b.has(x)) n++; return 2*n/(a.size+b.size); }
function rocDate(d){ const m=String(d||"").match(/(\d{2,4})\D+(\d{1,2})\D+(\d{1,2})/); if(!m) return ""; let y=+m[1]; if(y>1911) y-=1911; return String(y).padStart(3,"0")+String(+m[2]).padStart(2,"0")+String(+m[3]).padStart(2,"0"); }
function coMatch(p,co){ if(!co) return 0.5; const n=(CO[p.co]||"")+p.name; const k=String(co).replace(/人壽|產物|保險|股份有限公司|\s/g,"").slice(0,2); return k&&n.includes(k)?1:0; }
let CODE_IX=null;
function codeIx(){ if(CODE_IX) return CODE_IX; CODE_IX={}; for(const p of P) for(const c of (p.codes||[])) (CODE_IX[c.toUpperCase()]=CODE_IX[c.toUpperCase()]||[]).push(p.i); return CODE_IX; }
function matchRow(r){
  const code=String(r.code||"").toUpperCase().replace(/\s/g,""); const dt=rocDate(r.date); const nm=nrm(r.name); const bg=bigr(nm);
  const inVer=p=>!dt||p.vers.some(v=>(!v.s||v.s<=dt)&&(!v.e||v.e>=dt));
  let cands=[];
  if(code){ const hit=(codeIx()[code]||[]).map(i=>P[i]).filter(p=>coMatch(p,r.company)>0); for(const p of hit) cands.push({i:p.i,sc:0.9+(inVer(p)?0.08:0)+(dice(bg,bigr(nrm(p.name)))>0.5?0.02:0)}); }
  if(nm){ for(const p of P){ if(cands.some(c=>c.i===p.i)) continue; const cm=coMatch(p,r.company); if(!cm) continue; const pn=nrm(p.name); const d=dice(bg,bigr(pn))+(nm.length>=3&&(pn.includes(nm)||nm.includes(pn.replace(/^(富邦|國泰|南山|新光|台灣|臺灣|全球|凱基|保誠|遠雄|三商美邦|宏泰|元大|第一金|安聯|友邦|合作金庫|臺銀|中國)/,"")))?0.12:0); if(d<0.35) continue;
      cands.push({i:p.i,sc:d*0.85+(inVer(p)?0.1:0)+(String(r.kind).includes("附")===(p.form!==0)?0.03:0)}); } }
  cands.sort((a,b)=>b.sc-a.sc); cands=cands.slice(0,3).map(c=>Object.assign(c,{sc:Math.min(0.99,c.sc)}));
  return cands; }
function parseAmt(a){ const s=String(a||"").replace(/,/g,""); const m=s.match(/([\d.]+)\s*(萬|千|元|單位|口)?/); if(!m) return {amt:0,unit:false}; let v=+m[1];
  if(m[2]==="萬") v*=10000; else if(m[2]==="千") v*=1000; return {amt:Math.round(v),unit:m[2]==="單位"||m[2]==="口"}; }

/* ---------- 畫面 ---------- */
function steps(){ return `<ol class="sn-steps">${["拍照","辨識確認","完成"].map((t,k)=>`<li class="${SN.step>k+1?"done":SN.step===k+1?"on":""}"><b>${SN.step>k+1?"✓":k+1}</b><span>${t}</span></li>`).join("")}</ol>`; }
function render(){ const box=$s("snap-box"); if(!box) return; if(window.SNAP_PRESET_CID&&typeof KC!=="undefined"){ const c=KC.find(x=>x.id===window.SNAP_PRESET_CID); window.SNAP_PRESET_CID=null; if(c&&SN.step===1&&!SN.imgs.length){ SN.cid=c.id; SN.who.name=c.name||""; SN.who.s=c.s||""; SN.who.age=c.age==null?"":c.age; } } if(typeof P==="undefined"||!P.length){ box.innerHTML=`<p class="fine">資料載入中…</p>`; setTimeout(render,600); return; }
  box.innerHTML=`<div class="sn">${steps()}<div class="sn-body">${SN.step===1?v1():SN.step===2?v2():v3()}</div></div>`; bind(); }
function v1(){ const api=snapApi();
  return `<section class="sn-card sn-cam"><div class="sn-tip">📷 對準<b>保單首頁</b>或<b>契約內容頁</b>（有主約、附約、保額那一頁），可以連拍多頁</div>
    ${(()=>{ const c=SN.cid&&typeof KC!=="undefined"&&KC.find(x=>x.id===SN.cid); return c?`<div class="sn-tip sn-to">👤 辨識後會存到客戶：<b>${esc(c.name||"未命名客戶")}</b>（下一步可以改）</div>`:""; })()}
    <label class="sn-shot"><input type="file" accept="image/*" capture="environment" multiple id="sn-cap" hidden><span class="sn-big">📸</span><b>拍照</b></label>
    <div class="sn-thumbs">${SN.imgs.map((m,k)=>`<figure><img src="${m}" alt="第 ${k+1} 頁"><figcaption>${k+1}</figcaption><button type="button" data-rm="${k}" aria-label="刪除第 ${k+1} 頁">✕</button></figure>`).join("")}${SN.imgs.length<SNAP_MAX?`<label class="sn-add"><input type="file" accept="image/*" multiple id="sn-pick" hidden>＋<small>相簿上傳</small></label>`:""}</div>
    <p class="fine">已拍 ${SN.imgs.length} / ${SNAP_MAX} 頁</p>
    <button type="button" class="btn sn-go" id="sn-go" ${SN.imgs.length?"":"disabled"}>🤖 開始 AI 辨識</button>
    ${api?"":`<details class="sn-alt" ${SN.imgs.length?"open":""}><summary>目前 AI 自動辨識尚未開通：先用 ChatGPT 辨識（免費）</summary>
      <ol><li>按「複製辨識指令」。</li><li>打開 ChatGPT，把<b>照片</b>和<b>指令</b>一起貼上送出。</li><li>把 ChatGPT 回傳的整段文字貼到下面，按「讀取結果」。</li></ol>
      <button type="button" class="btn ghost" id="sn-copy">📋 複製辨識指令</button>
      <textarea id="sn-json" rows="5" placeholder="把 ChatGPT 回傳的結果貼在這裡"></textarea><button type="button" class="btn" id="sn-read">讀取結果 →</button></details>`}
  </section>`; }
function conf(sc){ return sc>=0.85?["hi","高信心"]:sc>=0.65?["mid","中信心"]:["lo","低信心"]; }
function v2(){ const w=SN.who; const opts=KC.map(c=>`<option value="${c.id}" ${c.id===SN.cid?"selected":""}>${esc(c.name||"未命名客戶")}</option>`).join("");
  return `<section class="sn-card"><div class="sn-ai">🤖 <b>AI 已完成辨識與資料庫比對</b><small>黃底欄位是辨識不確定的地方，請確認或點選修正</small></div>
   <div class="sn-who"><h4>👤 客戶資料</h4>
    <label>存到<select id="sn-cid"><option value="">＋ 新客戶</option>${opts}</select></label>
    <label>姓名<input id="sn-nm" value="${esc(w.name)}"></label>
    <label>性別<select id="sn-s"><option ${w.s==="男"?"selected":""}>男</option><option ${w.s==="女"?"selected":""}>女</option></select></label>
    <label>年齡<input id="sn-age" type="number" min="0" max="99" value="${w.age==null?"":w.age}" class="${w.age===""||w.age==null?"warn":""}"></label></div>
   <h4 class="sn-h">📋 辨識結果（共 ${SN.rows.length} 張：主約 ${SN.rows.filter(r=>!/附/.test(r.kind)).length}／附約 ${SN.rows.filter(r=>/附/.test(r.kind)).length}）</h4>
   ${SN.rows.map((r,k)=>{ const c=r.cands[r.sel]; const [cl,ct]=c?conf(c.sc):["lo","找不到"]; const low=r.sure==="low";
    return `<article class="sn-row sn-${r.manual&&c?"hi":cl}"><button type="button" class="kdel sm sn-del" data-del="${k}" aria-label="刪除這一列" title="刪除這一列">✕</button><div class="sn-l"><span class="sn-kind ${/附/.test(r.kind)?"r":"m"}">${/附/.test(r.kind)?"附約":"主約"}</span><b>${esc(r.company||"")}</b>
      <div class="sn-f">${esc(r.name||"（沒讀到名稱）")}</div><div class="sn-f">代號：${esc(r.code||"—")}</div>
      <label class="sn-f ${low||!r.amount?"warn":""}">保額<input data-amt="${k}" value="${esc(r.amount||"")}"></label>
      <label class="sn-f ${low&&r.plan?"warn":""}">計劃<input data-plan="${k}" value="${esc(r.plan||"")}"></label>
      <div class="sn-f">投保日：${esc(r.date||"—")}</div></div>
     <div class="sn-m"><small>比對到的資料庫商品</small>${c?`<b>${esc(P[c.i].name)}</b>${P[c.i].codes&&P[c.i].codes.length?`<span class="cd">${esc(P[c.i].codes[0])}</span>`:""}${r.manual?`<span class="sn-man">已手動選定</span>`:`<span class="sn-cf ${cl}">${ct}（${Math.round(c.sc*100)}%）</span>`}`:`<b>找不到相符商品</b><span class="sn-cf lo">請手動搜尋</span>`}
      ${r.cands.length>1||cl!=="hi"?`<details ${cl!=="hi"?"open":""}><summary>前三名候選商品</summary>${r.cands.map((x,j)=>{ const [c2,t2]=conf(x.sc); return `<label class="sn-cand"><input type="radio" name="sn-c${k}" data-row="${k}" value="${j}" ${j===r.sel?"checked":""}><span>${esc(P[x.i].name)}</span><i class="sn-cf ${c2}">${Math.round(x.sc*100)}%</i></label>`; }).join("")}
        <label class="sn-cand"><input type="radio" name="sn-c${k}" data-row="${k}" value="-1" ${r.sel===-1?"checked":""}><span>不要存這一列</span></label></details>`:""}<div class="sn-srch"><input type="search" data-q="${k}" placeholder="🔍 不對？輸入商品名稱或代號換一張" value="${esc(r.q||"")}" autocomplete="off"><div class="sn-hits" data-hits="${k}"></div></div></div></article>`; }).join("")}
   <button type="button" class="btn ghost sn-addrow" id="sn-addrow">＋ 新增一列（辨識漏掉的保單）</button>
   <div class="sn-act"><button type="button" class="btn ghost" id="sn-back">← 重拍</button><button type="button" class="btn sn-go" id="sn-save">✓ 確認存入客戶資料</button></div></section>`; }
function v3(){ const n=SN.saved||{n:0,m:0,r:0};
  return `<section class="sn-card sn-done"><div class="sn-ok">✓</div><h3>加入完成！</h3><p>已加入 <b>${n.n}</b> 張保單（主約 ${n.m}／附約 ${n.r}）</p>
   <a class="btn sn-go" href="#mine" data-rvgo="book">📖 回客戶頁看保險存摺</a><a class="btn" href="#mine" data-rvgo="dash">📊 看儀表板</a><button type="button" class="btn ghost" id="sn-again">📷 再拍一張</button>
   <p class="fine">計劃、保額若要細調，可到客戶頁的「壽險保單」修改。</p></section>`; }

/* ---------- 事件 ---------- */
function addFiles(fs){ const L=[...fs].slice(0,SNAP_MAX-SN.imgs.length); let left=L.length; if(!left) return;
  L.forEach(f=>{ const rd=new FileReader(); rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const s=Math.min(1,1600/Math.max(im.width,im.height)); const cv=document.createElement("canvas"); cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s); cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height); SN.imgs.push(cv.toDataURL("image/jpeg",0.85)); if(--left===0) render(); }; im.src=rd.result; }; rd.readAsDataURL(f); }); }
function load(j){ let o=j; if(typeof j==="string"){ const m=j.match(/\{[\s\S]*\}/); if(!m) throw new Error("找不到結果"); o=JSON.parse(m[0]); }
  const ins=o.insured||{}; const by=+(String(ins.birth||"").match(/(\d{4})/)||[])[1]; const now=new Date();
  /* 生日換成民國日期，年齡用保險年齡（跟客戶頁同一個算法），不是足歲 */
  const bm=String(ins.birth||"").match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); const bdRoc=bm&&+bm[1]>1911?`${+bm[1]-1911}/${String(+bm[2]).padStart(2,"0")}/${String(+bm[3]).padStart(2,"0")}`:""; let ia=null; try{ if(bdRoc&&typeof insAge==="function") ia=insAge(rocD(bdRoc),rocToday()); }catch(e){}
  SN.who={name:ins.name||"",s:/女/.test(ins.gender)?"女":"男",birth:ins.birth||"",bd:bdRoc,age:ia!=null&&ia>=0?ia:(by?Math.max(0,now.getFullYear()-by):"")};
  SN.rows=(o.policies||[]).map(r=>{ const cands=matchRow(r); return Object.assign({},r,{cands,sel:cands.length?0:-1}); });
  if(!SN.rows.length) throw new Error("結果裡沒有保單"); SN.step=2; render(); }
/* 用量回報給百寶箱後台（站長看每張照片均價用）；失敗不影響辨識 */
function snapLog(n,u){ try{ const tok=localStorage.getItem("bsync-tok")||""; const h={"Content-Type":"application/json"}; if(tok) h["x-sync-token"]=tok;
  fetch("https://cashflowtw.com/api/sync/snaplog",{method:"POST",headers:h,body:JSON.stringify({photos:n,tin:u&&u.in||0,tout:u&&u.out||0,model:u&&u.model||""}),keepalive:true}).catch(()=>{}); }catch(e){} }
async function runAI(){ const api=snapApi(); const b=$s("sn-go");
  if(!api){ const d=document.querySelector(".sn-alt"); if(d){ d.open=true; d.scrollIntoView({behavior:"smooth",block:"center"}); } return; }
  b.disabled=true; b.textContent="AI 辨識中…（約 15～40 秒）";
  try{ const r=await fetch(api,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({t:"lighthouse-snap",v:2,prompt:PROMPT,images:SN.imgs})}); if(!r.ok) throw new Error("辨識服務回應錯誤 "+r.status); let tx=await r.text(); let ej=null; try{ ej=JSON.parse(tx); }catch(e){} if(ej&&ej.error) throw new Error(ej.error);
    /* 新版中繼站會把結果包在 __snap 裡，順便帶回這次用掉的 token 數 */
    let u=null; if(ej&&ej.__snap){ tx=String(ej.r||""); u=ej.u||null; }
    load(tx); snapLog(SN.imgs.length,u); }
  catch(e){ const m=String(e&&e.message||e); alert("辨識失敗："+(/fetch|network|Load failed|NetworkError/i.test(m)?"連不上辨識服務，請確認網路後再按一次；若一直失敗，可以先回客戶頁改用「＋ 新增保單」或「✎ 自己輸入」。":/timeout|逾時/i.test(m)?"辨識太久沒有回應，請換一張比較清楚的照片再試一次。":m)); b.disabled=false; b.textContent="🤖 開始 AI 辨識"; } }
function save(){ let c=KC.find(x=>x.id===SN.cid);
  const nm=($s("sn-nm")||{}).value||SN.who.name, s=($s("sn-s")||{}).value||SN.who.s, age=(v=>v===""||v==null||isNaN(+v)?30:+v)($s("sn-age")?$s("sn-age").value:SN.who.age);
  if(!c){ c=kcNew(nm); } c.name=c.name||nm; c.s=s; c.age=age; if(SN.who.bd&&!c.bd){ c.bd=SN.who.bd; try{ const a2=insAge(rocD(c.bd),rocToday()); if(a2!=null&&a2===+age) c.age=a2; }catch(e){} } KCUR=c.id;
  let g=null, n=0, m=0, rr=0;
  for(const r of SN.rows){ if(r.sel<0||!r.cands[r.sel]) continue; const p=P[r.cands[r.sel].i]; const isR=p.form!==0;
    if(!isR||!g) g=kgid(); const a=parseAmt(r.amount);
    c.rows.push({i:p.i,g,plan:r.plan||"",amt:a.amt||0,y:r.years||"",d:rocDate(r.date)||"",src:"snap"}); n++; isR?rr++:m++; }
  kcSave(); SN.saved={n,m,r:rr}; SN.step=3; render(); }
function bind(){
  const cap=$s("sn-cap"), pick=$s("sn-pick"); if(cap) cap.onchange=e=>addFiles(e.target.files); if(pick) pick.onchange=e=>addFiles(e.target.files);
  document.querySelectorAll("#snap-box [data-rm]").forEach(b=>b.onclick=()=>{ SN.imgs.splice(+b.dataset.rm,1); render(); });
  const go=$s("sn-go"); if(go) go.onclick=runAI;
  const cp=$s("sn-copy"); if(cp) cp.onclick=async()=>{ try{ await navigator.clipboard.writeText(PROMPT); cp.textContent="✓ 已複製，貼到 ChatGPT"; }catch(e){ prompt("請手動複製以下指令：",PROMPT); } };
  const rd=$s("sn-read"); if(rd) rd.onclick=()=>{ try{ load($s("sn-json").value); }catch(e){ alert("讀不到結果，請確認貼上的是 ChatGPT 回傳的整段文字。（"+e.message+"）"); } };
  document.querySelectorAll("#snap-box [data-row]").forEach(x=>x.onchange=()=>{ const r=SN.rows[+x.dataset.row]; r.sel=+x.value; r.manual=false; render(); });
  document.querySelectorAll("#snap-box [data-del]").forEach(b=>b.onclick=()=>{ SN.rows.splice(+b.dataset.del,1); render(); });
  const ar=$s("sn-addrow"); if(ar) ar.onclick=()=>{ SN.rows.push({kind:"附約",company:"",name:"",code:"",amount:"",plan:"",years:"",date:"",sure:"low",cands:[],sel:-1,manual:true}); render(); setTimeout(()=>{ const q=document.querySelector(`#snap-box [data-q="${SN.rows.length-1}"]`); if(q){ q.scrollIntoView({behavior:"smooth",block:"center"}); q.focus(); } },60); };
  document.querySelectorAll("#snap-box [data-q]").forEach(inp=>{ const k=+inp.dataset.q; const box=document.querySelector(`#snap-box [data-hits="${k}"]`);
    const show=()=>{ const q=inp.value.trim(); SN.rows[k].q=q; if(q.length<2){ box.innerHTML=""; return; } const qu=q.toUpperCase().replace(/\s/g,""); const nq=nrm(q);
      const hit=[]; for(const p of P){ const byCode=(p.codes||[]).some(c=>c.toUpperCase()===qu); const nm=nrm(p.name); const byName=nq.length>=2&&nm.includes(nq); const raw=p.name.includes(q); if(byCode||byName||raw){ hit.push({p,s:(byCode?3:0)+(raw?2:0)+(byName?1:0)+(p.e?0:0.5)+(SN.rows[k].company&&coMatch(p,SN.rows[k].company)===1?1.5:0)}); } if(hit.length>400) break; }
      hit.sort((a,b)=>b.s-a.s); box.innerHTML=hit.slice(0,8).map(({p})=>`<button type="button" class="sn-hit" data-pick="${p.i}"><b>${esc(p.name)}</b><small>${esc(CO[p.co]||"")}${p.codes&&p.codes.length?"・代號 "+esc(p.codes[0]):""}・${p.form===0?"主約":"附約"}${p.e?"・已停售":"・現售"}</small></button>`).join("")||`<small class="fine">找不到，換個關鍵字試試</small>`;
      box.querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{ const i=+b.dataset.pick, r=SN.rows[k]; r.cands=[{i,sc:1}].concat((r.cands||[]).filter(c=>c.i!==i)).slice(0,3); r.sel=0; r.manual=true; r.q=""; if(!r.name) r.name=P[i].name; r.kind=P[i].form===0?"主約":"附約"; if(!r.company) r.company=CO[P[i].co]||""; render(); }); };
    inp.oninput=show; if(inp.value) show(); });
  document.querySelectorAll("#snap-box [data-amt]").forEach(x=>x.onchange=()=>{ SN.rows[+x.dataset.amt].amount=x.value; });
  document.querySelectorAll("#snap-box [data-plan]").forEach(x=>x.onchange=()=>{ SN.rows[+x.dataset.plan].plan=x.value; });
  const cid=$s("sn-cid"); if(cid) cid.onchange=()=>{ SN.cid=cid.value; const c=KC.find(x=>x.id===SN.cid); if(c){ SN.who.name=c.name; SN.who.s=c.s; SN.who.age=c.age; } render(); };
  ["sn-nm","sn-s","sn-age"].forEach(id=>{ const x=$s(id); if(x) x.onchange=()=>{ SN.who.name=$s("sn-nm").value; SN.who.s=$s("sn-s").value; SN.who.age=$s("sn-age").value===""?"":+$s("sn-age").value; }; });
  const bk=$s("sn-back"); if(bk) bk.onclick=()=>{ SN.step=1; render(); };
  const sv=$s("sn-save"); if(sv) sv.onclick=save;
  const ag=$s("sn-again"); if(ag) ag.onclick=()=>{ SN={step:1,imgs:[],rows:[],who:{name:"",s:"",birth:"",age:""},cid:SN.cid}; render(); };
  document.querySelectorAll("#snap-box [data-rvgo]").forEach(a=>a.onclick=()=>{ try{ RV_PG=a.dataset.rvgo; localStorage.setItem(KEY+":rv-pg",RV_PG); if(SN.cid){ MC_OPEN=SN.cid; MC_TAB="book"; mcSaveOpen(); } }catch(e){} });
}
window.renderSnap=render; window.SNAP_LOAD=load; window.SNAP_MATCH=matchRow; window.SNAP_PROMPT=PROMPT;
})();
