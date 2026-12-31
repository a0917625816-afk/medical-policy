/* 受益人關係圖：把一張保單的受益人畫成家庭樹（頭貼＋比例環），可存成圖片傳給客戶。只用客戶端資料，不連網。 */
(function(){
"use strict";
const GROUPS=[["death","身故受益人","身故保險金給誰"],["mat","滿期受益人","滿期金給誰"],["live","生存受益人","生存金給誰"]];
const GOOD=["錢會到你想給的人手上：指定誰、各拿多少比例，保險公司就照這個給。","家人比較快拿到錢：受益人備齊文件就能申請，不必等全部繼承人一起辦。","不會變成遺產：身故時給付給指定受益人的保險金，依保險法不算被保險人的遺產。","原則上不計入遺產總額：前提是要保人和被保險人同一人，而且有明確指定受益人。","可以排順位、可以隨時改：結婚、生小孩、家庭狀況變了，記得回來檢查。"];
const TIPS=["不要只寫一個人：受益人若比被保險人早走或同時身故，保險金會回到被保險人的遺產。建議最後一順位加上「法定繼承人」。","3,740 萬是所得稅（最低稅負）的門檻，不是遺產稅的：要保人和受益人不同人時，身故給付每一申報戶全年超過 3,740 萬元的部分才計入基本所得額。","滿期金、生存金沒有 3,740 萬這個額度，要全額計入基本所得額。","別跟客戶說「一定免稅」：高齡、重病、鉅額、短期、躉繳、舉債這類投保，國稅局可能依實質課稅原則把保險金算回遺產。","要保人和被保險人不同人要另外說明：要保人先身故時，保單價值會被當成要保人的遺產。"];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const C1="#D9662B", C2="#F6D2BF", INK="#4A2B17", MUT="#8A6A55", BG="#FFF8EE", CARD="#FFFFFF";
/* 頭貼：依關係畫簡單的臉（不用照片，傳給客戶沒有隱私問題） */
function isFem(name,rel,insF,idx){ const n=String(name||""); if(/太太|媽|母|女|妹|姊|姐|奶|嬤|婆|小姐|美|芳|玲|婷|雅|惠|珍|娟|萍|麗|慧|淑/.test(n)) return true; if(/先生|爸|父|公|哥|弟|兒|爺|伯|叔|雄|豪|強|明|志|偉|傑|寶|翔|宏|凱|軒|宇/.test(n)) return false; if(rel==="本人") return insF; if(rel==="配偶") return !insF; let h=0; for(const ch of n) h=(h*31+ch.charCodeAt(0))%997; return h%2===1; }
function face(cx,cy,r,rel,idx,fem){
  if(/法定繼承人/.test(rel)) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#FDEFDC"/><circle cx="${cx-9}" cy="${cy-4}" r="7" fill="#E8B58F"/><circle cx="${cx+9}" cy="${cy-4}" r="7" fill="#E8B58F"/><circle cx="${cx}" cy="${cy+1}" r="8" fill="#D9662B"/><path d="M${cx-16} ${cy+20} q16 -16 32 0" fill="#D9662B"/>`;
  const kid=/子女|孫/.test(rel), old=/父母|祖/.test(rel);
  const skin="#FBD9B9", hair=old?"#B9B2AA":"#5B3A26", shirt=["#E8853A","#5BA890","#E0A33A","#7C8FD6","#D97B93"][idx%5];
  const k=r/30; let h=`<clipPath id="fc${cx}_${cy}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r}" fill="#FDEFDC"/><g clip-path="url(#fc${cx}_${cy})">`;
  h+=`<ellipse cx="${cx}" cy="${cy+r*1.05}" rx="${r*0.95}" ry="${r*0.55}" fill="${shirt}"/>`;
  if(fem) h+=`<path d="M${cx-16*k} ${cy-3*k} Q${cx-17*k} ${cy-22*k} ${cx} ${cy-22*k} Q${cx+17*k} ${cy-22*k} ${cx+16*k} ${cy-3*k} L${cx+18*k} ${cy+21*k} Q${cx+12*k} ${cy+25*k} ${cx+9*k} ${cy+13*k} L${cx-9*k} ${cy+13*k} Q${cx-12*k} ${cy+25*k} ${cx-18*k} ${cy+21*k}Z" fill="${hair}"/>`;
  h+=`<circle cx="${cx}" cy="${cy-1*k}" r="${(kid?13:12.5)*k}" fill="${skin}"/>`;
  h+=fem?`<path d="M${cx-13*k} ${cy-5*k} Q${cx} ${cy-22*k} ${cx+13*k} ${cy-5*k} Q${cx} ${cy-13*k} ${cx-13*k} ${cy-5*k}Z" fill="${hair}"/>`:`<path d="M${cx-13*k} ${cy-4*k} Q${cx-10*k} ${cy-19*k} ${cx+2*k} ${cy-15*k} Q${cx+13*k} ${cy-17*k} ${cx+13*k} ${cy-4*k} Q${cx} ${cy-11*k} ${cx-13*k} ${cy-4*k}Z" fill="${hair}"/>`;
  h+=`<circle cx="${cx-4.5*k}" cy="${cy}" r="${1.5*k}" fill="${INK}"/><circle cx="${cx+4.5*k}" cy="${cy}" r="${1.5*k}" fill="${INK}"/><path d="M${cx-4*k} ${cy+5*k} Q${cx} ${cy+9*k} ${cx+4*k} ${cy+5*k}" stroke="${INK}" stroke-width="${1.3*k}" fill="none" stroke-linecap="round"/>`;
  if(kid) h+=`<circle cx="${cx-8*k}" cy="${cy+4*k}" r="${2.4*k}" fill="#F7B7A3"/><circle cx="${cx+8*k}" cy="${cy+4*k}" r="${2.4*k}" fill="#F7B7A3"/>`;
  if(old&&!fem) h+=`<path d="M${cx-8*k} ${cy-1*k} h${6*k} M${cx+2*k} ${cy-1*k} h${6*k}" stroke="${INK}" stroke-width="${1*k}"/>`;
  return h+`</g>`; }
function ring(cx,cy,r,pct,dash){ const R=r+8; let h=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C2}" stroke-width="8"${dash?' stroke-dasharray="4 6"':""}/>`;
  if(pct>0&&!dash){ if(pct>=99.9) h+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C1}" stroke-width="8"/>`; else { const a=pct/100*2*Math.PI, x=cx+R*Math.sin(a), y=cy-R*Math.cos(a); h+=`<path d="M${cx} ${cy-R} A${R} ${R} 0 ${pct>50?1:0} 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${C1}" stroke-width="8" stroke-linecap="round"/>`; } }
  return h; }
function share(L){ L=L.filter(x=>x&&x.n); if(!L.length) return []; const allPct=L.every(x=>x.m==="比例"), rank=L.some(x=>x.m==="順位");
  return L.map(x=>{ if(rank&&x.m==="順位") return {x,lab:`第 ${x.v||"?"} 順位`,pct:0,dash:1}; if(allPct){ const v=+x.v||0; return {x,lab:(Math.round(v*10)/10)+"%",pct:v}; } /* 有人寫比例、有人寫均分：寫比例的照比例，剩下的由寫均分的人平分 */ const PL=L.filter(z=>z.m==="比例"&&+z.v>0), EL=L.filter(z=>z.m!=="比例"&&z.m!=="順位"); if(PL.length&&EL.length){ const used=PL.reduce((s,z)=>s+(+z.v||0),0), rest=Math.max(0,100-used)/EL.length; if(x.m==="比例"){ const v=+x.v||0; return {x,lab:(Math.round(v*10)/10)+"%",pct:v}; } return {x,lab:`其餘均分 ${Math.round(rest*10)/10}%`,pct:rest}; } const v=100/L.length; return {x,lab:L.length===1?"100%":`均分 ${Math.round(v*10)/10}%`,pct:v}; }); }
const short=s=>{ s=String(s||""); return s.length>7?s.slice(0,6)+"…":s; };
function svgOf(p,withGood){ const W=720, F='font-family="Noto Sans TC,PingFang TC,Microsoft JhengHei,sans-serif"'; let y=0, b="";
  b+=`<text x="40" y="62" font-size="34" font-weight="700" fill="${INK}" ${F}>受益人關係圖</text><text x="40" y="96" font-size="19" fill="${MUT}" ${F}>${esc(short2(p.name||"保單",26))}${p.co?"・"+esc(p.co):""}</text>`; y=120;
  const ins=p.ins||p.own||"被保險人"; let any=false; const insF=p.sex==="女";
  for(const [k,t,sub] of GROUPS){ const S0=(p.ben||{})[k]||[]; const S=share(S0); if(!S.length) continue; any=true;
    const per=Math.min(4,S.length), rows=Math.ceil(S.length/per), gh=250+rows*170; b+=`<rect x="24" y="${y}" width="${W-48}" height="${gh}" rx="24" fill="${CARD}" stroke="#EADBC6"/>`;
    b+=`<text x="48" y="${y+40}" font-size="23" font-weight="700" fill="${C1}" ${F}>${t}</text><text x="${W-48}" y="${y+40}" font-size="17" fill="${MUT}" text-anchor="end" ${F}>${sub}</text>`;
    const cx=W/2, cy=y+100; b+=`<g data-bt="${k}:ins" style="cursor:pointer">`+face(cx,cy,36,"本人",0,p.insG?p.insG==="f":isFem(ins,"本人",insF,0))+`</g>`+`<circle cx="${cx}" cy="${cy}" r="36" fill="none" stroke="${C1}" stroke-width="4"/><text x="${cx}" y="${cy+62}" font-size="21" font-weight="700" fill="${INK}" text-anchor="middle" ${F}>${esc(short(ins))}</text><text x="${cx}" y="${cy+86}" font-size="16" fill="${MUT}" text-anchor="middle" ${F}>被保險人</text>`;
    const ty=cy+100; for(let r=0;r<rows;r++){ const row=S.slice(r*per,r*per+per), gap=(W-96)/row.length, by=ty+70+r*170; const xs=row.map((_,i)=>48+gap*(i+0.5));
      if(r===0) b+=`<path d="M${cx} ${ty} V${ty+14} M${xs[0]} ${ty+14} H${xs[xs.length-1]} ${xs.map(x=>`M${x} ${ty+14} V${ty+26}`).join(" ")}" stroke="${C1}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      row.forEach((s,i)=>{ const x=xs[i], idx=r*per+i+1; b+=ring(x,by,30,s.pct,s.dash)+`<g data-bt="${k}:${S0.indexOf(s.x)}" style="cursor:pointer">`+face(x,by,30,s.x.r||"",idx,s.x.g?s.x.g==="f":isFem(s.x.n,s.x.r||"",insF,idx))+`</g>`+`<text x="${x}" y="${by+62}" font-size="20" font-weight="700" fill="${INK}" text-anchor="middle" ${F}>${esc(short(s.x.n))}</text><text x="${x}" y="${by+86}" font-size="17" fill="${MUT}" text-anchor="middle" ${F}>${esc(s.x.r||"")}　<tspan fill="${C1}" font-weight="700">${esc(s.lab)}</tspan></text>`; }); }
    y+=gh+18; }
  if(!any){ b+=`<rect x="24" y="${y}" width="${W-48}" height="110" rx="24" fill="${CARD}" stroke="#EADBC6"/><text x="${W/2}" y="${y+64}" font-size="21" fill="${MUT}" text-anchor="middle" ${F}>這張保單還沒有填受益人</text>`; y+=128; }
  if(withGood){ const lines=[]; GOOD.forEach((g,i)=>{ const [h,t]=g.split("："); lines.push({h:`${i+1}. ${h}`}); wrap(t,31).forEach(l=>lines.push({t:l})); }); const gh=70+lines.length*29+44;
    b+=`<rect x="24" y="${y}" width="${W-48}" height="${gh}" rx="24" fill="#FDEFDC"/><text x="48" y="${y+44}" font-size="23" font-weight="700" fill="${INK}" ${F}>為什麼要把受益人寫清楚？</text>`; let ly=y+84;
    lines.forEach(l=>{ b+=l.h?`<text x="48" y="${ly}" font-size="19" font-weight="700" fill="${C1}" ${F}>${esc(l.h)}</text>`:`<text x="72" y="${ly}" font-size="18" fill="${INK}" ${F}>${esc(l.t)}</text>`; ly+=29; });
    b+=`<text x="48" y="${ly+12}" font-size="14" fill="${MUT}" ${F}>稅務依個案而定，實際以稅捐機關認定及保單條款為準。</text>`; y+=gh+18; }
  const H=y+16; return {w:W,h:H,svg:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`}; }
function short2(s,n){ s=String(s); return s.length>n?s.slice(0,n-1)+"…":s; }
function wrap(t,n){ const o=[]; t=String(t||""); for(let i=0;i<t.length;i+=n) o.push(t.slice(i,i+n)); return o; }
function toPng(g){ return new Promise((ok,no)=>{ const im=new Image(); im.onload=()=>{ const c=document.createElement("canvas"); c.width=g.w*2; c.height=g.h*2; const x=c.getContext("2d"); x.drawImage(im,0,0,c.width,c.height); c.toBlob(b=>b?ok(b):no(new Error("轉圖失敗")),"image/png"); }; im.onerror=()=>no(new Error("轉圖失敗")); im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(g.svg); }); }
const CSS=`#bt-dlg{border:0;padding:0;border-radius:22px;width:min(760px,calc(100vw - 20px));max-height:calc(100dvh - 20px);background:var(--surface,#fff);color:var(--ink,#3a2a1c);box-shadow:0 18px 50px -12px rgba(0,0,0,.45);overflow:hidden}#bt-dlg::backdrop{background:rgba(40,25,10,.45)}#bt-dlg[open]{display:flex;flex-direction:column}
#bt-dlg .bt-hd{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--line,#e6d9c4)}#bt-dlg .bt-hd b{font-size:1.1rem;flex:1}#bt-dlg .bt-x{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:1.5rem;cursor:pointer}
#bt-dlg .bt-bd{overflow:auto;padding:12px 14px;-webkit-overflow-scrolling:touch}#bt-dlg .bt-pic svg{display:block;width:100%;height:auto;border-radius:16px}
#bt-dlg .bt-act{display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px;border-top:1px solid var(--line,#e6d9c4)}#bt-dlg .bt-act button{flex:1 1 150px;min-height:46px;border-radius:14px;border:1.5px solid var(--line,#d9c9ae);background:var(--surface,#fff);color:inherit;font:inherit;font-weight:700;cursor:pointer}#bt-dlg .bt-act .pri{background:var(--accent,#e8853a);color:var(--accent-ink,#fff);border-color:transparent}
#bt-dlg label.bt-ck{display:flex;align-items:center;gap:8px;min-height:44px;font-size:.95rem}#bt-dlg label.bt-ck input{width:22px;height:22px}
#bt-dlg details{margin-top:10px;border:1px solid var(--line,#e6d9c4);border-radius:14px;padding:0 12px;background:var(--soft,#fbefdc)}#bt-dlg summary{min-height:46px;display:flex;align-items:center;font-weight:700;cursor:pointer}#bt-dlg details ul{margin:0 0 12px;padding-left:1.2em}#bt-dlg details li{margin:6px 0;line-height:1.6}#bt-dlg .bt-msg{font-size:.9rem;color:var(--muted,#7d6b55);margin:6px 0 0;min-height:1.2em}`;
let CUR=null, SAVE=null;
function dlg(){ let d=document.getElementById("bt-dlg"); if(d) return d; const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  d=document.createElement("dialog"); d.id="bt-dlg"; d.innerHTML=`<div class="bt-hd"><b>受益人關係圖</b><button type="button" class="bt-x" aria-label="關閉">×</button></div><div class="bt-bd"><label class="bt-ck"><input type="checkbox" id="bt-good" checked>圖片下方附上「為什麼要把受益人寫清楚」</label><p class="bt-msg" style="margin:0 0 6px">點一下頭貼可以換男生／女生。</p><div class="bt-pic" id="bt-pic"></div><details><summary>業務員提醒（只有你看得到，不會出現在圖片裡）</summary><ul>${TIPS.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></details><p class="bt-msg" id="bt-msg" aria-live="polite"></p></div><div class="bt-act"><button type="button" class="pri" id="bt-share">傳給客戶</button><button type="button" id="bt-save">存成圖片</button></div>`;
  document.body.appendChild(d);
  d.querySelector(".bt-x").addEventListener("click",()=>d.close()); d.addEventListener("click",e=>{ if(e.target===d) d.close(); });
  d.querySelector("#bt-good").addEventListener("change",paint);
  d.querySelector("#bt-pic").addEventListener("click",e=>{ const g=e.target.closest("[data-bt]"); if(!g||!CUR) return; const [k,i]=g.dataset.bt.split(":"); const insF=CUR.sex==="女";
    if(i==="ins"){ const now=CUR.insG?CUR.insG==="f":isFem(CUR.ins||CUR.own,"本人",insF,0); CUR.insG=now?"m":"f"; }
    else { const L=(CUR.ben||{})[k]||[], x=L[+i]; if(!x||/法定繼承人/.test(x.r||"")) return; const idx=L.filter(y=>y&&y.n).indexOf(x)+1; const now=x.g?x.g==="f":isFem(x.n,x.r||"",insF,idx); x.g=now?"m":"f"; (CUR.ben[k]||[]).forEach(y=>{ if(y!==x&&y.n===x.n) y.g=x.g; }); ["death","mat","live"].forEach(kk=>((CUR.ben||{})[kk]||[]).forEach(y=>{ if(y.n===x.n) y.g=x.g; })); }
    paint(); try{ SAVE&&SAVE(); }catch(_){} });
  const msg=t=>{ d.querySelector("#bt-msg").textContent=t; };
  const file=async()=>{ const g=svgOf(CUR,d.querySelector("#bt-good").checked); const b=await toPng(g); return new File([b],"受益人關係圖.png",{type:"image/png"}); };
  const down=f=>{ const u=URL.createObjectURL(f), a=document.createElement("a"); a.href=u; a.download=f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); };
  d.querySelector("#bt-save").addEventListener("click",async()=>{ try{ down(await file()); msg("圖片已存到這台裝置的下載項目。"); }catch(e){ msg("存圖失敗，請改用螢幕截圖。"); } });
  d.querySelector("#bt-share").addEventListener("click",async()=>{ try{ const f=await file(); if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:"受益人關係圖"}); msg(""); } else { down(f); msg("這台裝置不能直接分享，已先存成圖片，請到 LINE 選這張圖傳給客戶。"); } }catch(e){ if(e&&e.name==="AbortError") return; msg("分享失敗，請改按「存成圖片」。"); } });
  return d; }
function paint(){ const d=dlg(); d.querySelector("#bt-pic").innerHTML=svgOf(CUR,d.querySelector("#bt-good").checked).svg; }
window.benTree={open(p,onSave){ CUR=p||{}; SAVE=onSave||null; const d=dlg(); d.querySelector("#bt-msg").textContent=""; paint(); if(!d.open) d.showModal(); d.querySelector(".bt-bd").scrollTop=0; },_svg:svgOf};
})();
