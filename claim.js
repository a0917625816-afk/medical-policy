/* 理賠小助手：業務員查「申請理賠要準備什麼」。資料在 claims/all.json（各保險公司官網與保發中心公開的各家條款），不呼叫 AI。 */
(function(){
"use strict";
const TYPES=["住院","手術","癌症","意外","重大傷病","身故"];
const SV=["受益人變更","基本資料變更","復效","解約","補發保單","繳費","保單借款","投保體檢"];
const isSv=t=>SV.includes(t);
const lab=t=>isSv(t)?t:t+"理賠";
const SVSYN={
  "受益人變更":["授益人","改受益人","變更受益人","受益人變更","換受益人","加受益人","新增受益人","受益人怎麼改","受益人更改"],
  "基本資料變更":["改地址","地址變更","變更地址","換地址","改電話","電話變更","改名","姓名變更","改姓名","基本資料","通訊地址","改email","改信箱","搬家","地址換","換手機","改手機","手機號碼","電話換","換電話","換地址"],
  "復效":["復效","停效","恢復效力","失效","效力停止","腹效"],
  "解約":["解約","終止契約","退保","不保了","不想保","退掉","不想繳"],
  "補發保單":["補發","補寄","保單遺失","保單不見","保單弄丟","保單搞丟","保單找不到","保單掉了","捕發"],
  "繳費":["繳費","扣款","刷卡","寬限期","繳保費","保費怎麼繳","轉帳","超商繳","換信用卡","改月繳","改年繳","改季繳","年繳改","月繳改","停繳","繳不出","改繳別"],
  "保單借款":["保單借款","保單貸款","借款","借錢","還款","保貸","帶款"],
  "投保體檢":["體檢","免體檢","核保","健康告知","告知事項"]
};
const SYN={
  "住院":["住院","日額","實支","實支實付","醫療險","病房"],
  "手術":["手術","開刀","門診手術","刀"],
  "癌症":["癌症","癌","罹癌","腫瘤","化療","標靶","放療"],
  "意外":["意外","傷害","骨折","車禍","燒燙傷","受傷","摔"],
  "重大傷病":["重大傷病","重大疾病","重疾","特定傷病","重大"],
  "身故":["身故","死亡","過世","往生","喪葬","身亡","走了","離世","去世","過逝"]
};
/* 業務員常用的簡稱 → 公司代碼 */
const NICK={"中壽":"205","中國人壽":"205","凱基":"205","國壽":"204","國泰":"204","南山":"206","新壽":"208","新光":"208","富邦":"209","北富":"209","三商":"211","三商美邦":"211","玉山":"211","遠雄":"216","宏泰":"217","安聯":"218","郵局":"220","郵政":"220","壽險處":"220","第一金":"221","合庫":"222","合作金庫":"222","友邦":"257","aia":"257","元大":"261","全球":"264","法巴":"267","法國巴黎":"267","保誠":"203","台壽":"202","台灣人壽":"202","臺銀":"201","台銀":"201","康健":"256","國泰產":"115","富邦產":"105","南山產":"109","新光產":"113","新安":"117","東京海上":"117","明台":"108","泰安":"107","和泰":"106","兆豐":"102","臺產":"101","台產":"101","華南":"114","第一產":"110","旺旺":"112","友聯":"112","中信產":"118","中信人壽":"254","中國信託人壽":"254","法巴產":"146"};
let DB=null, ST={co:null,ty:null}, LOGK="claim_miss_v1", LASTK="claim_last_co";
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const S2T={"约":"約","复":"復","补":"補","发":"發","缴":"繳","费":"費","体":"體","检":"檢","变":"變","贷":"貸","续":"續","单":"單","遗":"遺","号":"號","码":"碼","电":"電","话":"話","报":"報","领":"領","帐":"帳","户":"戶","满":"滿","额":"額","换":"換","丢":"丟","没":"沒","办":"辦","么":"麼","样":"樣","种":"種","资":"資","养":"養","终":"終","订":"訂","设":"設","历":"歷","癌":"癌","赔":"賠","术":"術","国":"國","伤":"傷","帮":"邦","险":"險","寿":"壽","产":"產","华":"華","医":"醫","疗":"療","诊":"診","断":"斷","书":"書","证":"證","龙":"龍","华":"華","万":"萬","联":"聯","达":"達","亚":"亞","东":"東","邮":"郵","银":"銀","湾":"灣","远":"遠","宏":"宏","术":"術","癌":"癌","死":"死","离":"離","过":"過","丧":"喪"};
const nz=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[\u4e00-\u9fff]/g,c=>S2T[c]||c).replace(/臺/g,"台").replace(/\s+/g,"");
function say(m){ if(typeof toast==="function") toast(m); }
function co(c){ const o=DB.co[c]; return o&&o.same?Object.assign({},DB.co[o.same],{n:o.n}):o; }
function codes(){ return Object.keys(DB.co).filter(c=>!DB.co[c].same); }
/* 個資：身分證字號、手機、長串數字 */
function hasPII(t){ return /[A-Za-z][12]\d{8}/.test(t)||/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/.test(t)||/\d{8,}/.test(t.replace(/[-\s]/g,"")); }
function findTypes(q){ let x=q.replace(/(沒有?|未|不用|無)住院/g,"").replace(/住院醫療險?/g,"住院"); const hit=[];
  for(const t of TYPES){ let pos=-1; for(const k of SYN[t]){ const i=x.indexOf(nz(k)); if(i>=0&&(pos<0||i<pos)) pos=i; } if(pos>=0) hit.push([t,pos]); }
  let ts=hit.sort((a,b)=>a[1]-b[1]).map(h=>h[0]);
  if(/(沒有?|未|不用|無)住院/.test(q)&&!ts.includes("意外")&&/骨折|車禍|受傷|摔|意外/.test(q)) ts.unshift("意外");
  if(ts.includes("重大傷病")&&ts.length>1&&!/重大傷病|重大疾病|重疾|特定傷病/.test(x)) ts=ts.filter(t=>t!=="重大傷病");
  const sv=[]; for(const t of SV){ let pos=-1; for(const k of SVSYN[t]){ const i=x.indexOf(nz(k)); if(i>=0&&(pos<0||i<pos)) pos=i; } if(pos>=0) sv.push([t,pos]); }
  if(!sv.length&&!ts.length&&x.includes("受益人")) sv.push(["受益人變更",0]);
  if(sv.length){ const names=sv.sort((a,b)=>a[1]-b[1]).map(h=>h[0]); ts=names.concat(ts.filter(t=>!(t==="身故"&&names.includes("受益人變更")))); }
  return ts.slice(0,3); }
/* 小助手不回答的問題 */
const OOS=[[/會不會賠|賠不賠|會賠嗎|可以賠|能不能賠|賠多少|理賠金額|可以申請嗎|能申請嗎/,"能不能理賠、賠多少，要由保險公司依保單條款審核，這裡不判斷。"],[/多久|幾天|時效|何時/,"多久、幾天這類時效各家規定不同；下面有列的照官網，沒列的請向保險公司確認。"],[/保費多少|多少錢|試算|續保/,"金額要向保險公司查詢；保費試算請到商品頁或「我的客戶」。"],[/改要保人|變更要保人|要保人變更|減額繳清|繳清|展期|滿期金|生存金|紅利|印鑑|改簽名|契約撤銷|猶豫期|匯款帳戶|理賠申請書/,"這一題目前還沒有整理，請向保險公司客服確認。"],[/失能|殘廢|長照|長期照顧|看護|豁免|洗腎|失智|生育|住院前|門診(?!手術)/,"失能、長照、豁免保費等理賠目前還沒有整理，請向保險公司確認。"]];
function oos(q){ return OOS.filter(([re])=>re.test(q)).map(x=>x[1]); }
function findCo(q){
  const hit=new Map(), hm={}; const add=(c,w,m)=>{ if(!DB.co[c]) return; if(DB.co[c].same) c=DB.co[c].same; if(w>(hit.get(c)||0)){ hit.set(c,w); hm[c]=m; } };
  for(const c of codes()){ const o=DB.co[c]; const names=[o.n].concat(o.aka||[]);
    for(const nm of names){ const f=nz(nm); if(!f) continue; if(q.includes(f)) add(c,f.length+10,f);
      const s=f.replace(/(人壽|產物保險|產物|產險|保險|\(.*?\)|（.*?）)/g,""); if(s.length>=2&&q.includes(s)) add(c,s.length+(q.includes("產")===(o.k==="產")?2:0),s); } }
  for(const k in NICK){ if(q.includes(nz(k))) add(NICK[k],k.length+(/產/.test(k)?6:1),nz(k)); }
  const wantP=/產險|產物/.test(q), wantL=/人壽|壽險/.test(q);
  if(/安達/.test(q)&&!/產|人壽|壽險|康健|國際|安達保險/.test(q)) return [{c:"256",w:9,amb:1},{c:"132",w:9,amb:1}];
  if(/中信|中國信託/.test(q)&&!/產|人壽|壽險/.test(q)) return [{c:"254",w:9,amb:1},{c:"118",w:9,amb:1}];
  let arr=[...hit.entries()].map(([c,w])=>({c,b:w,m:hm[c],w:w+((wantP&&DB.co[c].k==="產")||(wantL&&DB.co[c].k==="壽")?20:0)+(!wantP&&DB.co[c].k==="壽"?1:0)})).sort((a,b)=>b.w-a.w);
  return arr;
}
function leftover(q){ let x=q; for(const c of codes()){ const o=DB.co[c]; for(const nm of [o.n].concat(o.aka||[])){ const f=nz(nm); x=x.split(f).join(""); const st=f.replace(/(人壽|產物保險|產物|產險|保險|\(.*?\)|（.*?）)/g,""); if(st.length>=2) x=x.split(st).join(""); } }
  for(const k in NICK) x=x.split(nz(k)).join(""); for(const t of TYPES) for(const k of SYN[t]) x=x.split(nz(k)).join(""); for(const t of SV) for(const k of SVSYN[t]) x=x.split(nz(k)).join(""); x=x.replace(/受益人|變更|怎麼辦|怎麼改|辦理|流程|可以|方式/g,"");
  return x.replace(/人壽|壽險|產險|產物|保險|公司|理賠|申請|文件|資料|準備|需要|什麼|甚麼|怎麼|如何|要|的|了|嗎|呢|請問|客戶|我|他|她|阿公|阿嬤|爸爸|媽媽|先生|太太|保單|有|在|是|跟|和|與|，|,|。|？|\?|！|!|、|：|:/g,""); }
function guess(q){ const sc=codes().map(c=>{ const n=nz(DB.co[c].n).replace(/人壽|產物|保險/g,""); let k=0; for(const ch of new Set(q)) if(n.includes(ch)) k++; return [c,k/Math.max(2,n.length)]; }).filter(x=>x[1]>=0.3).sort((a,b)=>b[1]-a[1]); return sc.slice(0,5).map(x=>x[0]); }
function logMiss(q,why){ try{ const a=JSON.parse(localStorage.getItem(LOGK)||"[]"); a.push({q:String(q).slice(0,60),why,at:new Date().toISOString().slice(0,16)}); localStorage.setItem(LOGK,JSON.stringify(a.slice(-200))); }catch(e){} }
function cell(o,t){ return (isSv(t)?(o.sv||{})[t]:o.ty[t])||{st:"待補",d:[],n:[]}; }
function srcOf(o,x,t){ const a=(t&&isSv(t)?o.ssrc:o.src)||[]; return a[x.s||0]||a[0]||null; }
/* 給客戶的訊息不放內部備註 */
function goodUrl(u){ return u&&u.length<80&&!/%[0-9A-F]{2}|\?/i.test(u); }
function lineText(o,t,x,from){
  const old=from||((o.aka||[]).find(a=>a!==o.n&&/三商美邦人壽|康健人壽|中國人壽/.test(a)&&!/（|\(/.test(a))||"").replace(/（.*?）|\(.*?\)/g,"");
  const L=[`【${o.n}${old?`（原${old.replace(/^原/,"")}${from?"保單":""}）`:""}｜${isSv(t)?t:t+"理賠 要準備的文件"}】`]; x.d.forEach((d,i)=>L.push(`${i+1}. ${!isSv(t)?d:String(d).replace(/[（(][^（()）]*(見|依舊版|官網舉例|帳號見|頁列出)[^（()）]*[)）]/g,"").trim()}`));
  L.push("",isSv(t)?"・實際辦理方式以保險公司通知為準。":"・實際可能另需其他文件，以保險公司通知為準。");
  const f=formsOf(o,t).find(f=>goodUrl(f.u)); const s0=srcOf(o,x,t); if(f) L.push(`・${f.t}：${f.u}`); else if(s0&&goodUrl(s0.u)) L.push(`・官網說明：${s0.u}`);
  if(o.tel) L.push(`・${o.n}客服：${o.tel}`);
  L.push("",`※ 依${x.lim?"這家公司特定商品的保單條款":"保險公司官網"}整理（${o.chk||DB.at} 查證）${x.lim?"，您的商品可能略有不同":""}。${isSv(t)?"實際規定":"是否給付及應備文件"}，以保險公司公告及保單條款為準。`); return L.join("\n");
}
async function copy(t){ try{ await navigator.clipboard.writeText(t); }catch(e){ const a=document.createElement("textarea"); a.value=t; a.style.cssText="position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try{document.execCommand("copy");}catch(_){} a.remove(); } say("已複製，可以貼到 LINE"); }
function telHTML(o){ return o.tel?`<a class="cb-tel" href="tel:${esc(o.tel.replace(/[^\d+]/g,""))}">☎ ${esc(o.n)}客服 ${esc(o.tel)}</a>`:`<span class="cb-tel off">客服電話：官網尚未查到</span>`; }
const FRE={"受益人變更":/變更|批改|契約內容/,"基本資料變更":/變更|批改|契約內容/,"補發保單":/補發|變更|批改|契約內容/,"解約":/終止|解約|退保/,"復效":/復效/,"繳費":/繳費|授權|扣款|付款/,"保單借款":/借款|貸款/,"投保體檢":/體檢|告知/};
function formsOf(o,t){ if(!t||!isSv(t)) return o.forms||[]; return (o.sforms||[]).filter(f=>FRE[t].test(f.t)&&(t==="繳費"||!/繳費平台|信用卡付款授權/.test(f.t))); }
function formsHTML(o,t){ return formsOf(o,t).slice(0,3).map(f=>`<a href="${esc(f.u)}" target="_blank" rel="noopener">📄 ${esc(f.t)}</a>`).join(""); }
function answerHTML(c,t,from){
  const o=co(c); if(!o) return "";
  if(o.succ){ const sc=codes().find(k=>DB.co[k].n===o.succ||(DB.co[k].aka||[]).includes(o.succ));
    let h=`<div class="cb-card cb-succ"><p class="cb-warn"><b>${esc(o.n)}</b> 已由 <b>${esc(o.succ)}</b> 承接，${t&&isSv(t)?"保單服務":"理賠"}請向${esc(o.succ)}${t&&isSv(t)?"辦理":"申請"}。${o.ss?` <a href="${esc(o.ss)}" target="_blank" rel="noopener">官方依據</a>`:""}</p>${sc&&t?"":telHTML(sc?co(sc):o)}</div>`;
    if(sc) h+=answerHTML(sc,t,o.n); return h; }
  if(!t) return overviewHTML(c);
  const x=cell(o,t); const s=srcOf(o,x,t);
  if(x.st==="不適用") return `<div class="cb-card"><h4>${esc(o.n)}｜${esc(t)}</h4><p>${isSv(t)?(o.k==="產"?"產險公司沒有這項業務。":"這家公司沒有這項業務。"):`<b>這家公司沒有這類商品</b>，所以沒有應備文件清單。`}</p>${isSv(t)?"":(x.n||[]).slice(0,2).map(n=>`<p class="cb-fine">${esc(n)}</p>`).join("")}${telHTML(o)}</div>${typeBar(c,t)}`;
  if(x.st!=="完成"){ logMiss(`${o.n} ${t}`,"待補");
    return `<div class="cb-card"><h4>${esc(o.n)}｜${t}</h4><p class="cb-warn">這一項目前<b>沒有資料</b>：保險公司官網還查不到明確的${isSv(t)?"說明":"應備文件"}，我們不用別家的資料代替。</p>${(x.n||[]).slice(0,2).map(n=>`<p class="cb-fine">${esc(n)}</p>`).join("")}<p>請直接向保險公司確認：</p>${telHTML(o)}<div class="cb-links">${formsHTML(o,t)}</div><p class="cb-fine">已記下這個問題，之後補上。</p></div>${typeBar(c,t)}`; }
  const txt=lineText(o,t,x,from); const aka=(o.aka||[]).filter(a=>!/（|\(/.test(a)&&a!==o.n&&/三商美邦人壽|台新人壽|康健人壽|中國人壽/.test(a)).slice(0,1);
  return `<div class="cb-card" data-line="${esc(txt)}"><h4>${esc(o.n)}｜${lab(t)}${from?`<small>（${esc(from)}保單適用）</small>`:aka.length?`<small>（原 ${esc(aka.join("、"))}）</small>`:""}</h4>
    ${x.lim?`<p class="cb-warn">依特定商品的條款整理，其他商品請對照保單條款。</p>`:""}
    <p class="cb-h">${t==="繳費"?"可以怎麼繳":isSv(t)?"怎麼辦、要準備什麼":"要準備的文件"}</p><ol class="cb-docs">${x.d.map(d=>`<li>${esc(d)}</li>`).join("")}</ol>
    <button type="button" class="cb-copy" data-copy>複製成 LINE 訊息</button>
    ${(x.n||[]).length?`<p class="cb-h">注意事項（給業務員看，不會複製給客戶）</p><ul class="cb-notes">${x.n.slice(0,8).map(n=>`<li>${esc(n)}</li>`).join("")}</ul>`:""}
    <div class="cb-links">${formsHTML(o,t)}</div>${telHTML(o)}
    <p class="cb-src">出處：${s&&s.u?`<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t||"保險公司官網")}</a>`:"保險公司官網"}${s&&s.upd?`（官方文件日期 ${esc(s.upd)}）`:""}・查證日 ${esc(o.chk||DB.at)}</p>
    <p class="cb-dis">${isSv(t)?"本工具只整理官網公開的辦理方式；實際以保險公司公告及保單條款為準。":"本工具只整理「要準備什麼」，不判斷會不會賠；一切以保險公司公告及保單條款為準。"}</p>
</div>${typeBar(c,t)}`;
}
function typeBar(c,cur){ const o=co(c); const row=(L,cls)=>`<div class="cb-types ${cls}" data-co="${c}">${L.map(t=>{ const st=o.succ?"":cell(o,t).st; return `<button type="button" data-ty="${t}" aria-pressed="${t===cur}" class="${st==="完成"?"":"na"}">${t.replace("基本資料變更","改地址電話").replace("受益人變更","改受益人")}</button>`; }).join("")}</div>`; return `<p class="cb-h cb-rowh">理賠文件</p>${row(TYPES,"")}<p class="cb-h cb-rowh">保單服務</p>${row(SV,"sv")}`; }
function overviewHTML(c){ const o=co(c); return `<div class="cb-card"><h4>${esc(o.n)}</h4><p>要查哪一項？</p>${telHTML(o)}<div class="cb-links">${formsHTML(o)}</div></div>${typeBar(c,null)}`; }
function pickHTML(list,t,msg){ return `<div class="cb-card"><p>${esc(msg)}</p><div class="cb-pick">${list.map(c=>`<button type="button" data-pick="${c}">${esc(co(c).n)}</button>`).join("")}</div></div>`; }
function allCoHTML(t){ const life=codes().filter(c=>DB.co[c].k==="壽"&&!DB.co[c].succ), prop=codes().filter(c=>DB.co[c].k==="產"&&!DB.co[c].succ), old=codes().filter(c=>DB.co[c].succ);
  const g=(n,a)=>`<p class="cb-h">${n}</p><div class="cb-pick">${a.map(c=>`<button type="button" data-pick="${c}">${esc(DB.co[c].n)}</button>`).join("")}</div>`;
  return `<div class="cb-card"><p>${t?`要查哪一家的「${lab(t)}」？`:"選保險公司："}</p>${g("壽險",life)}${g("產險",prop)}${g("已停業／已合併",old)}</div>`; }
/* 查商品：用網站已載入的商品清單（P），點了直接開那一張 */
function prodFind(raw,c){ let L; try{ L=P; }catch(e){ return null; } if(!L||!L.length) return null;
  const norm=typeof cnDig==="function"?cnDig:(x=>x); const toks=String(raw).trim().toLowerCase().split(/\s+/).map(t=>norm(t)).filter(t=>t.length>=2||/^[a-z0-9]{2,}$/i.test(t)); if(!toks.length) return [];
  const hit=L.filter(p=>(!c||p.co===c)&&toks.every(t=>p.key.includes(t)));
  const exact=t=>p=>p.codes.some(k=>k.toLowerCase()===t)?0:1; hit.sort((a,b)=>exact(toks[0])(a)-exact(toks[0])(b)||(a.e?1:0)-(b.e?1:0)||a.name.length-b.name.length);
  return hit; }
function prodHTML(raw,c){ const hit=prodFind(raw,c); if(!hit||!hit.length) return "";
  const coN=k=>{ try{ return (DB.co[k]||{}).n||CO[k]||k; }catch(e){ return k; } };
  return `<div class="cb-card"><p class="cb-h">找到 ${hit.length} 張商品${hit.length>8?"，先列 8 張（再多打幾個字可以縮小）":""}</p><div class="cb-prod">${hit.slice(0,8).map(p=>`<a href="#p${p.i}" data-prod><b>${esc(p.name)}</b><small>${esc(coN(p.co))}${p.codes.length?"・"+esc(p.codes.slice(0,2).join(" ")):""}・${p.e?"停售":"現售"}</small></a>`).join("")}</div><p class="cb-fine">點一下會開這張商品的條款重點、保費和理賠項目。</p></div>`; }
function show(h){ const b=$("#cb-out"); b.innerHTML=h; b.scrollTop=0; }
function done(){ const i=$("#cb-q"); if(!i) return; if(matchMedia("(max-width:600px)").matches) i.blur(); else { try{ i.select(); }catch(e){} } }
function run(raw){
  const q0=String(raw||"").trim(); if(!q0) return; if(q0.length>80){ show(`<div class="cb-card"><p class="cb-warn">請只輸入「保險公司＋要查的事」，例如：富邦 住院、國泰 改受益人。</p></div>`); return; }
  if(hasPII(q0.normalize("NFKC"))){ $("#cb-q").value=""; show(`<div class="cb-card"><p class="cb-warn"><b>請不要輸入客戶的身分證字號、電話或保單號碼。</b></p><p>這裡只需要「保險公司＋理賠種類」，例如：富邦 住院。</p></div>`); return; }
  const q=nz(q0); const ts=findTypes(q); const cs=findCo(q); const out=oos(q); const rest=leftover(q);
  const pre=out.map(m=>`<p class="cb-warn cb-oos">${esc(m)}</p>`).join("");
  const multi=h=>ts.length>1?`<p class="cb-fine cb-last">這個情況可能同時要申請 ${ts.map(t=>`「${t}」`).join("、")}，都列在下面。</p>`+h:h;
  const answers=c=>ts.length?multi(ts.map(t=>answerHTML(c,t)).join("")):answerHTML(c,null);
  { const cOnly=cs.length&&!cs[0].amb?cs[0].c:null; const m0=cOnly&&cs[0].m||""; const restRaw=(m0?q.split(m0).join(" "):q0).replace(/人壽|產物|產險/g," ").trim(); const looks=/保險|附約|條款|險$/.test(restRaw)&&restRaw.replace(/\s/g,"").length>=4; const ptab=ST.tab==="p";
    if(ptab||looks||(!ts.length&&!out.length&&(!cs.length||restRaw.replace(/\s/g,"").length>=2))){ const ph=(restRaw.replace(/\s/g,"").length>=2?prodHTML(restRaw,cOnly):"")||prodHTML(q0,null);
      if(ph){ show(ph+(cOnly&&!ptab?typeBar(cOnly,null):"")); if(cOnly) ST.co=cOnly; done(); return; }
      if(ptab||(cOnly&&!ts.length&&!out.length&&restRaw.replace(/\s/g,"").length>=2)){ show(`<div class="cb-card"><p class="cb-warn">找不到這個商品名稱或代號。</p><p class="cb-fine">可以少打幾個字，或只打代號再試一次。</p></div>`+(cOnly?typeBar(cOnly,null):"")); if(cOnly) ST.co=cOnly; done(); return; } } }
  if(cs.length){ const top=cs.filter(x=>x.amb||x.w>=cs[0].w-1&&x.w>=cs[0].w*0.9).map(x=>x.c);
    const m0=cs[0].m||""; const distinct=[cs[0].c].concat(cs.slice(1).filter(x=>x.m&&x.b>=2&&!m0.includes(x.m)&&!x.m.includes(m0)&&![...x.m].some(ch=>m0.includes(ch)&&q.indexOf(x.m)<q.indexOf(m0)+m0.length&&q.indexOf(m0)<q.indexOf(x.m)+x.m.length)).map(x=>x.c));
    if(cs[0].amb||(top.length>1&&top.some(c=>DB.co[c].k!==DB.co[top[0]].k))){ ST.ty=ts[0]||null; ST.co=null; show(pre+pickHTML(top.slice(0,4),ST.ty,"是哪一家？")); done(); return; }
    if(distinct.length>1){ ST.ty=ts[0]||null; ST.co=null; show(pre+pickHTML(distinct.slice(0,4),ST.ty,"一次查一家，要先看哪一家？")); done(); return; }
    ST.co=top[0]; ST.ty=ts[0]||null; try{localStorage.setItem(LASTK,ST.co);}catch(e){}
    show(pre+(out.length&&!ts.length?`<div class="cb-card">${telHTML(co(ST.co))}</div>`+typeBar(ST.co,null):answers(ST.co))); done(); return; }
  /* 沒認出公司：只有「單打理賠種類」才沿用上一家 */
  if(ts.length&&rest.length<=1&&!out.length){ ST.ty=ts[0]; let last=null; try{last=localStorage.getItem(LASTK);}catch(e){} if(last&&DB.co[last]){ ST.co=last; show(`<p class="cb-warn cb-last">沒有寫公司，以下是上次查的「<b>${esc(co(last).n)}</b>」。<button type="button" class="cb-lk" data-all>換一家</button></p>`+answers(last)); } else show(allCoHTML(ST.ty)); done(); return; }
  ST.co=null; ST.ty=ts[0]||null;
  if(out.length&&!ts.length){ show(`<div class="cb-card">${pre}<p>可以查：六種理賠的應備文件、保單服務（改受益人、改地址電話、復效、解約、補發、繳費、借款、體檢），也可以直接打商品名稱或代號。</p></div>`); done(); return; }
  const g=guess(rest||q); logMiss(q0.slice(0,30),"認不出公司");
  show(`<div class="cb-card">${pre}<p class="cb-warn">${ts.length?`認不出是哪一家保險公司（要查：${ts.join("、")}）。`:"找不到這家保險公司，也找不到這個商品名稱或代號。"}</p>${g.length?`<p>是不是這幾家？</p><div class="cb-pick">${g.map(c=>`<button type="button" data-pick="${c}">${esc(DB.co[c].n)}</button>`).join("")}</div>`:`<p>這家公司可能沒有收錄。</p>`}<button type="button" class="cb-lk" data-all>看全部保險公司</button></div>`); done();
}
const CSS=`#cb{position:fixed;right:max(12px,env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));width:min(440px,calc(100vw - 24px));height:min(900px,calc(100dvh - 24px));z-index:2147482000;display:flex;flex-direction:column;background:var(--surface,#fff);color:var(--ink,#3a2a1c);border:1px solid var(--line,#e6d9c4);border-radius:22px;box-shadow:0 18px 50px -12px rgba(0,0,0,.45);overflow:hidden;font-family:inherit}
#cb[hidden]{display:none}#cb *{box-sizing:border-box}
#cb .cb-hd{display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--soft,#fbefdc);border-bottom:1px solid var(--line,#e6d9c4)}#cb .cb-hd img{width:40px;height:40px;flex:none}#cb .cb-hd b{font-size:1.08rem;display:block;line-height:1.2}#cb .cb-hd small{color:var(--muted,#7d6b55);font-size:.78rem}#cb .cb-x{margin-left:auto;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:1.5rem;cursor:pointer;flex:none}
#cb .cb-tabs{display:flex;gap:6px;padding:0 12px 8px}#cb .cb-tabs button{flex:1;min-height:40px;border-radius:999px;border:1.5px solid var(--line,#d9c9ae);background:transparent;color:inherit;font:inherit;font-size:.92rem;cursor:pointer}#cb .cb-tabs button[aria-pressed=true]{background:var(--accent,#e8853a);color:var(--accent-ink,#fff);border-color:transparent;font-weight:700}#cb .cb-quick.sv,#cb .cb-types.sv{grid-template-columns:repeat(4,1fr)}#cb .cb-quick.sv button,#cb .cb-types.sv button{font-size:.82rem}#cb .cb-quick[hidden]{display:none}#cb .cb-ft a{display:inline-block;padding:11px 0}#cb .cb-quick.cb-ptip{display:block;margin:0;padding:0 14px 10px;font-size:.86rem;color:var(--muted,#7d6b55)}#cb .cb-rowh{margin:10px 2px 4px}#cb .cb-prod{display:grid;gap:6px}#cb .cb-prod a{display:block;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#e6d9c4);text-decoration:none;color:inherit;min-height:44px}#cb .cb-prod a small{display:block;color:var(--muted,#7d6b55);font-size:.8rem}
#cb .cb-pii{margin:0;padding:6px 12px;font-size:.8rem;background:#fff4d6;color:#7a4b00;border-bottom:1px solid var(--line,#e6d9c4)}
#cb .cb-in{display:flex;gap:8px;padding:10px 12px 6px}#cb .cb-in input{flex:1;min-width:0;height:46px;border-radius:14px;border:1.5px solid var(--line,#d9c9ae);padding:0 14px;font:inherit;font-size:1rem;background:var(--surface,#fff);color:inherit}#cb .cb-in button{height:46px;padding:0 16px;border-radius:14px;border:0;background:var(--accent,#e8853a);color:var(--accent-ink,#fff);font:inherit;font-weight:700;cursor:pointer;flex:none}
#cb .cb-quick{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;padding:0 12px 10px}#cb .cb-quick button,#cb .cb-types button{min-height:42px;border-radius:12px;border:1px solid var(--line,#d9c9ae);background:var(--surface,#fff);color:inherit;font:inherit;font-size:.9rem;font-weight:700;cursor:pointer;padding:0 2px;white-space:nowrap}
#cb .cb-types{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:10px 0 4px}#cb .cb-types button[aria-pressed=true]{background:var(--accent,#e8853a);color:var(--accent-ink,#fff);border-color:transparent}#cb .cb-types button.na{opacity:.55;font-weight:500}
#cb #cb-out{flex:1;overflow-y:auto;padding:4px 12px 14px;-webkit-overflow-scrolling:touch}
#cb .cb-card{border:1px solid var(--line,#e6d9c4);border-radius:16px;padding:12px 14px;margin:8px 0;background:var(--surface,#fff)}#cb .cb-card h4{margin:0 0 6px;font-size:1.08rem}#cb .cb-card h4 small{font-weight:500;font-size:.8rem;color:var(--muted,#7d6b55);margin-left:4px}#cb .cb-card p{margin:6px 0}
#cb .cb-h{font-weight:700;font-size:.88rem;color:var(--muted,#7d6b55);margin:10px 0 2px!important}#cb .cb-docs{margin:4px 0;padding-left:1.4em}#cb .cb-docs li{margin:4px 0;font-size:1.02rem}#cb .cb-notes{margin:4px 0;padding-left:1.2em;font-size:.9rem}#cb .cb-notes li{margin:3px 0}
#cb .cb-warn{background:#fff1e0;color:#8a3d00;border-radius:10px;padding:8px 10px;font-size:.92rem}#cb .cb-fine,#cb .cb-src,#cb .cb-dis{font-size:.8rem;color:var(--muted,#7d6b55);overflow-wrap:anywhere}#cb .cb-dis{border-top:1px dashed var(--line,#e6d9c4);padding-top:6px}
#cb .cb-links{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#cb .cb-links a,#cb .cb-tel{display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--line,#d9c9ae);text-decoration:none;color:inherit;font-size:.9rem;font-weight:600;background:var(--soft,#fbf3e4)}#cb .cb-tel.off{font-weight:400;color:var(--muted,#7d6b55)}#cb a{color:inherit}
#cb .cb-copy{width:100%;min-height:48px;margin:8px 0 4px;border:0;border-radius:14px;background:#06c755;color:#fff;font:inherit;font-weight:700;font-size:1rem;cursor:pointer}
#cb .cb-pick{display:flex;flex-wrap:wrap;gap:6px}#cb .cb-pick button{min-height:42px;padding:0 12px;border-radius:12px;border:1px solid var(--line,#d9c9ae);background:var(--surface,#fff);color:inherit;font:inherit;font-size:.92rem;cursor:pointer}
#cb .cb-succ{padding:6px 8px}#cb .cb-succ .cb-warn{margin:2px 0}#cb .cb-last{margin:8px 0 0}#cb .cb-oos{margin:8px 0}#cb .cb-lk{border:0;background:none;color:inherit;text-decoration:underline;font:inherit;cursor:pointer;padding:6px 2px;min-height:40px}#cb .cb-ft{padding:6px 12px 8px;font-size:.74rem;color:var(--muted,#7d6b55);border-top:1px solid var(--line,#e6d9c4);display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap}
@media(max-width:600px){#cb{right:0;left:0;bottom:0;width:100%;height:min(92dvh,760px);border-radius:22px 22px 0 0;border-bottom:0}#cb .cb-quick,#cb .cb-types{grid-template-columns:repeat(3,1fr)}}
@media print{#cb{display:none!important}}`;
function build(){
  const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  const d=document.createElement("section"); d.id="cb"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","業務小助手"); d.hidden=true;
  d.innerHTML=`<div class="cb-hd"><img src="claim-bot.webp" alt=""><div><b>業務小助手</b><small>理賠文件・保單服務・查商品</small></div><button type="button" class="cb-x" aria-label="關閉">×</button></div>
  <p class="cb-pii">⚠ 請勿輸入客戶姓名、身分證字號、電話等個資</p>
  <form class="cb-in" autocomplete="off"><input id="cb-q" type="search" enterkeyhint="search" placeholder="富邦 住院／國泰 改受益人／HSV" aria-label="輸入保險公司和要查的事，或商品名稱、代號"><button type="submit">查</button></form>
  <div class="cb-tabs" role="tablist"><button type="button" data-tab="c" aria-pressed="true">理賠文件</button><button type="button" data-tab="s" aria-pressed="false">保單服務</button><button type="button" data-tab="p" aria-pressed="false">查商品</button></div>
  <div class="cb-quick" data-g="c">${TYPES.map(t=>`<button type="button" data-q="${t}">${t}</button>`).join("")}</div>
  <div class="cb-quick sv" data-g="s" hidden>${SV.map(t=>`<button type="button" data-q="${t}">${t.replace("基本資料變更","改地址電話").replace("受益人變更","改受益人")}</button>`).join("")}</div>
  <p class="cb-quick cb-ptip" data-g="p" hidden>在上面打商品名稱或代號（例如 HSV、真安心），會列出本站的商品，點了直接看條款重點、保費和理賠項目。</p>
  <div id="cb-out"></div>
  <div class="cb-ft"><span id="cb-at"></span><a href="claim-progress.html" target="_blank" rel="noopener">各家資料進度</a></div>`;
  document.body.appendChild(d);
  $(".cb-x",d).addEventListener("click",()=>{ d.hidden=true; });
  $("form",d).addEventListener("submit",e=>{ e.preventDefault(); run($("#cb-q").value); });
  d.addEventListener("click",e=>{
    const tb=e.target.closest("[data-tab]"); if(tb){ d.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",b===tb)); d.querySelectorAll("[data-g]").forEach(g=>g.hidden=g.dataset.g!==tb.dataset.tab); ST.tab=tb.dataset.tab; if(tb.dataset.tab==="p"){ $("#cb-q").focus(); } return; }
    if(e.target.closest("[data-prod]")){ d.hidden=true; return; }
    const q=e.target.closest("[data-q]"); if(q){ const t=q.dataset.q; ST.ty=t; $("#cb-q").value=""; if(ST.co){ show(answerHTML(ST.co,t)); } else show(allCoHTML(t)); return; }
    const ty=e.target.closest("[data-ty]"); if(ty){ ST.co=ty.parentNode.dataset.co; ST.ty=ty.dataset.ty; show(answerHTML(ST.co,ST.ty)); return; }
    const pk=e.target.closest("[data-pick]"); if(pk){ ST.co=pk.dataset.pick; $("#cb-q").value=""; try{localStorage.setItem(LASTK,ST.co);}catch(_){} show(answerHTML(ST.co,ST.ty)); return; }
    if(e.target.closest("[data-all]")){ ST.co=null; show(allCoHTML(ST.ty)); return; }
    const cp=e.target.closest("[data-copy]"); if(cp){ copy(cp.closest("[data-line]").dataset.line); cp.textContent="✓ 已複製，可以貼到 LINE"; setTimeout(()=>{ if(cp.isConnected) cp.textContent="複製成 LINE 訊息"; },1800); return; }
  });
  document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!d.hidden) d.hidden=true; });
  return d;
}
async function open(){
  let d=$("#cb")||build(); d.hidden=false;
  if(!DB){ show(`<p class="cb-fine">載入資料中…</p>`); try{ const r=await fetch("claims/all.json?v="+(window.CLAIM_V||Date.now())); DB=await r.json(); }catch(e){ show(`<div class="cb-card"><p class="cb-warn">資料載入失敗，請檢查網路後再點一次。</p></div>`); return; }
    $("#cb-at").textContent="資料更新 "+DB.at; show(allCoHTML(null)); }
  setTimeout(()=>{ if(matchMedia("(min-width:601px)").matches) $("#cb-q").focus(); },50);
}
window.claimBot={open,run:q=>{ return open().then(()=>run(q)); },_db:()=>DB,_miss:()=>{ try{return JSON.parse(localStorage.getItem(LOGK)||"[]");}catch(e){return [];} }};
})();
