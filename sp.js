/* 單張保單建議書（方案1 大字圓角卡片風）
   入口：我的客戶 → 「📄 單張建議書」→ 選一張保單 → 預覽、下載 PDF、列印
   需要 index.html 的：P、CO、loadShard、loadRate、mineSt、itemAmount、benFreq、kPolicies、kForm、kIssueAge、propAgent、PROP_KEY、propLoadH2P、esc、fmtN、toast */
(function(){
const SP_CAT={7:"ltc",8:"ltc",4:"cancer",5:"major",6:"major",9:"acc",14:"acc",15:"life",10:"life"};
const SP_CATN={ltc:"長期照顧",cancer:"癌症",major:"重大傷病",acc:"意外",life:"家庭責任",hosp:"醫療"};
const SP_PAIN={
  ltc:{t:"長照真正的壓力，不是一次，是每個月",L:[
    ["照顧是<em>好幾年</em>的事","請看護、住機構都是按月付錢，一拖就是好幾年，存款很快見底。","m","每月給付，照顧多久就領多久（依條款上限）"],
    ["一開始就要<em>一大筆錢</em>","輔具、電動床、無障礙改裝，剛開始照顧的第一年最花錢。","l","符合條件先給一筆一次金，馬上用得到"],
    ["家人要<em>辭職照顧</em>","收入少一份、照顧者身心也垮，是很多家庭真正的痛。","m","有固定現金流，家人可以請專業照顧"],
    ["倒下後<em>保費繳不下去</em>","需要照顧的人，常常就是原本繳保費的人。","w","符合條件後保費免繳，保障照樣有效"]]},
  cancer:{t:"罹癌最怕的，是好藥要自費",L:[
    ["標靶、免疫治療<em>很多要自費</em>","健保給付有條件，好一點的藥一個療程常常幾十萬。","l","確診先領一筆，治療方式自己選"],
    ["治療期間<em>不能工作</em>","化療、放療要好幾個月，收入中斷但房貸、生活費照付。","l","一次金可以當作這段時間的生活費"],
    ["<em>復發、轉移</em>又是一筆","癌症常常不是一次就結束。","d","住院、治療相關給付，一次一次幫你接住"],
    ["家人<em>陪病請假</em>","陪診、照顧，家人的時間和收入也受影響。","w","依條款給付，減輕全家的負擔"]]},
  major:{t:"重病倒下，最先斷的是收入",L:[
    ["心臟、腦中風來得<em>很突然</em>","前一天還在上班，隔天就住進加護病房。","l","確診符合條件就給一次金"],
    ["復健期<em>好幾個月</em>","中風、心臟病後要長時間復健，很難馬上回職場。","l","一筆錢撐住復健期的生活"],
    ["房貸、學費<em>不會等你</em>","收入停了，每個月的支出還是照來。","l","一次金先補上家庭的缺口"],
    ["之後<em>保費繳不下去</em>","重病後還要繳保費，壓力更大。","w","符合條件後依條款豁免保費"]]},
  acc:{t:"意外不挑時間，也不挑人",L:[
    ["車禍、跌倒<em>天天都在發生</em>","騎車、運動、走樓梯，意外常常就在生活裡。","d","意外醫療依條款給付，小傷也有保障"],
    ["骨折要<em>休養好幾週</em>","打石膏、拄拐杖不能上班，收入少一截。","d","住院、骨折、醫療費用依條款給付"],
    ["嚴重時會<em>失能</em>","意外造成失能，往後的生活和收入都改變。","l","依失能等級給付保險金"],
    ["最壞的情況","萬一意外身故，家人要面對的不只是傷心。","l","身故保險金留給家人"]]},
  life:{t:"愛家人，就要替他們想到萬一",L:[
    ["房貸還有<em>好多年</em>","家庭支柱倒下，房貸、車貸還是要繳。","l","身故保險金讓家人不用賣房子"],
    ["孩子的<em>教育費</em>","從小學到大學，每一筆都是長期的承諾。","l","一筆錢守住孩子的學費"],
    ["家人的<em>生活費</em>","少了一份收入，生活品質馬上受影響。","l","給家人時間重新站起來"],
    ["給爸媽的<em>孝養金</em>","爸媽年紀大了，也需要我們照顧。","l","保障一份給爸媽的心意"]]},
  hosp:{t:"住院的錢，健保沒付的才是重點",L:[
    ["病房差額<em>每天都在算</em>","想住單人房、雙人房，差額一天幾千元，健保不給付。","d","住院給付依條款每天給，病房自己選"],
    ["自費醫材<em>動輒數萬</em>","塗藥支架、人工水晶體、達文西手術，很多都要自費。","x","實支實付依收據補，限額內實報實銷"],
    ["請看護<em>一天兩三千</em>","住院時家人上班走不開，請看護就是一筆開銷。","d","日額給付可以用來支付看護費"],
    ["出院後<em>還要休養</em>","回家休養、回診，收入和開銷都受影響。","l","依條款給付，休養期間也有支持"]]}
};
/* 台灣長照實際花費（2026，附來源）；m=每月、o=一次 */
const SP_COST=[
  {k:"cost-fw",n:"外籍看護",u:"m",lo:26000,hi:35000,note:"薪資、就業安定費、健保、加班費合計",src:"萬通人力 2026/11；TVBS 2026/03"},
  {k:"cost-lw",n:"本國看護 24 小時",u:"m",lo:90000,hi:135000,note:"每天約 3,000～4,500 元",src:"萬通人力 2026/11；優照護 2026/01"},
  {k:"cost-nh",n:"護理之家",u:"m",lo:37000,hi:55000,note:"含住宿、三餐、基本護理；政府住宿補助每年最高 18 萬",src:"21世紀人力 2026；中央社 2026/09"},
  {k:"cost-dp",n:"尿布與照護耗材",u:"m",lo:2000,hi:5000,note:"紙尿褲、看護墊、藥品耗材",src:"21世紀人力 2026"},
  {k:"cost-bed",n:"電動照顧床",u:"o",lo:22000,hi:55000,note:"雙／三馬達；長照補助約 1.3～1.8 萬",src:"順康醫療器材"},
  {k:"cost-wc",n:"輪椅、減壓氣墊床",u:"o",lo:10000,hi:40000,note:"規格差異大；長照補助各約 0.9～1.3 萬",src:"愛長照；新光人壽長照護網"},
  {k:"cost-hf",n:"居家無障礙改裝",u:"o",lo:20000,hi:80000,note:"扶手、斜坡、浴室止滑；輔具＋無障礙補助每 3 年最高 4 萬",src:"愛長照"}];
const SP_FAC=[["年繳",1,1],["半年繳",0.52,2],["季繳",0.262,4],["月繳",0.088,12]];
const spCN=t=>{ t=String(t); if(/^\d+$/.test(t)) return +t; const d={零:0,一:1,二:2,兩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9}; let n=0,cur=0; for(const ch of t){ if(ch in d) cur=d[ch]; else if(ch==="十"){ n+=(cur||1)*10; cur=0; } else if(ch==="百"){ n+=(cur||1)*100; cur=0; } } return n+cur; };
const spMonths=b=>{ const T=[b.d,b.fd,b.n,(b.r||[]).join(" ")].join(" "); const m=T.match(/([0-9]+|[一二三四五六七八九十百兩]+)\s*個月/); if(m){ const v=spCN(m[1]); if(v>=6&&v<=600) return v; } const q=T.match(/([0-9]+|[一二三四五六七八九十百兩]+)\s*期/); if(q&&/分期|每月/.test(T)){ const v=spCN(q[1]); if(v>=6&&v<=600) return v; } return 0; };
const spYears=b=>{ const T=[(b.r||[]).join(" "),b.d,b.fd,b.n].join(" "); let m=T.match(/最多\s*([0-9]+|[一二三四五六七八九十百兩]+)\s*(次|年|期)/)||T.match(/(?:以|達)\s*([0-9]+|[一二三四五六七八九十百兩]+)\s*(次|年|期)為限/)||T.match(/累計(?:給付)?(?:達)?\s*([0-9]+|[一二三四五六七八九十百兩]+)\s*(次|年|期)/); if(m){ const v=spCN(m[1]); if(v>=2&&v<=60) return v; } return 0; };
const spMan=n=>{ n=Math.round(+n||0); if(n>=10000){ const w=n/10000; return (w>=100?Math.round(w):+w.toFixed(w>=10?1:2))+"萬"; } return fmtN(n); };
const spCall=c=>(c.name||"客戶")+(c.s==="女"?" 小姐":" 先生");

async function spData(c,g){
  const rows=c.rows.map((r,k)=>({r,k})).filter(x=>x.r.g===g&&!x.r.cust&&x.r.proj==null&&P[x.r.i]).sort((a,b)=>kForm(a.r)-kForm(b.r));
  const its=[];
  for(const {r} of rows){ const p=P[r.i], n=Math.floor(p.i/200); const X=(await loadShard(n)||{})[p.i]||{}; const R=p.hr?((await loadRate(n))||{})[p.i]:null;
    const age=kIssueAge(c.age,r,p,c.bd); let st={}; try{ st=mineSt(p,X,R,{s:c.s,age,plan:r.plan||"",amt:r.amt||0,y:r.y||"",d:r.d||"",job:c.job||1}).st; }catch(e){}
    const prem=+r.pa>0?+r.pa:Math.round(st.prem||0); const yv=String(r.y||st.y||""); const ym=yv.match(/(\d+)\s*年/); const yrs=/躉繳/.test(yv)?1:ym?+ym[1]:(st.yrs||0);
    const ben=(X.ben||[]).filter(b=>b.fc||!(X.ben||[]).some(z=>z.fc)).map(b=>{ const f=benFreq(b); let A=null; try{ A=itemAmount(b,st,f,X.ben); }catch(e){} return {b,f,A:A>0?Math.round(A):null}; });
    its.push({r,p,X,st,prem,yrs,yv,age,ben,cfg:st.plan||(st.amt>0?(st.unit?st.amt+" 單位":limFmtS(st.amt)):"") }); }
  const main=its[0]; if(!main) return null;
  const cat=SP_CAT[main.p.type]||"hosp";
  const all=its.flatMap(x=>x.ben.map(y=>Object.assign({it:x},y)));
  const pick=re=>all.filter(y=>y.A&&re.test(y.f||"")).sort((a,b)=>b.A-a.A)[0];
  const lump=all.filter(y=>y.A&&!/每日|每月|每年|每次/.test(y.f||"")).sort((a,b)=>b.A-a.A)[0];
  const mon=pick(/每月/), day=pick(/每日/), yr=pick(/每年/); const months=mon?Math.max(0,...all.filter(y=>/每月/.test(y.f||"")).map(y=>spMonths(y.b))):0; const years=(!mon&&yr)?Math.max(0,...all.filter(y=>/每年/.test(y.f||"")).map(y=>spYears(y.b))):0;
  const prem=its.reduce((s,x)=>s+(x.prem||0),0), tot=its.reduce((s,x)=>s+(x.prem||0)*(x.yrs||1),0);
  const facts=(main.X.facts||[]).filter(f=>/等待期|免責|保障期間|保證續保|續保/.test(f[0]||"")).slice(0,4);
  let estN=false; let months2=months, years2=years;
  if(mon&&!months2){ months2=120; estN=true; } if(!mon&&yr&&!years2){ years2=10; estN=true; }
  return {c,its,main,cat,lump,mon,day,yr,prem,tot,facts,months:months2,years:years2,estN};
}
function limFmtS(v){ return v>=10000?(+(v/10000).toFixed(2))+" 萬元":fmtN(v)+" 元"; }
const spUnit=f=>f==="每日"?"元／日":f==="每月"?"元／月":f==="每年"?"元／年":f==="每次"?"元／次":"元";
const spShort=s=>String(s||"").replace(/保險金$/,"").replace(/（.*?）|\(.*?\)/g,"").slice(0,10);

function spCards(D){ const C=[];
  if(D.lump) C.push([`${spShort(D.lump.b.cn||D.lump.b.n)}`,spMan(D.lump.A),"一次給付"]);
  if(D.mon) C.push(["每月領",spMan(D.mon.A),"按月給付"]);
  if(D.mon&&D.months&&!D.estN) C.push(["最長領",D.months%12===0?(D.months/12)+"年":D.months+"個月",`共 ${D.months} 個月`]);
  if(D.day) C.push(["住院每天",spMan(D.day.A),"每日給付"]);
  if(D.yr&&C.length<3) C.push(["每年領",spMan(D.yr.A),"每年給付"]);
  if(!D.mon&&D.yr&&D.years&&!D.estN) C.push(["最長領",D.years+"年",`共 ${D.years} 期`]);
  const more=D.its.flatMap(x=>x.ben).filter(y=>y.A).sort((a,b)=>b.A-a.A);
  for(const y of more){ if(C.length>=3) break; const lab=spShort(y.b.cn||y.b.n); if(C.some(z=>z[0]===lab||z[1]===spMan(y.A))) continue; C.push([lab,spMan(y.A),y.f&&y.f!=="一次"?y.f:"給付"]); }
  if(C.length<3&&D.prem>0) C.push(["每天只要",fmtN(Math.round(D.prem/365))+"元","年繳換算"]);
  return C.slice(0,3); }

function spHTML(D,o){
  const c=D.c, m=D.main, nm=m.p.name, co=CO[m.p.co]||"", ag=o.ag||"", tel=o.tel||"", today=new Date(), ds=`民國${today.getFullYear()-1911}年${today.getMonth()+1}月${today.getDate()}日`;
  const ft=k=>`<div class="sp-ft"><span>本建議書非保險契約，詳細內容以保單條款及保險公司核保、理賠審核為準</span><span>試算日 ${ds}・<i class="pgno"></i></span></div>`;
  const who=`<div class="sp-who"><span>被保險人 <b>${esc(spCall(c))}</b></span><span>性別 <b>${c.s==="女"?"女":"男"}</b></span><span>保險年齡 <b>${m.age} 歲</b></span><span>職業類別 <b>第 ${esc(String(c.job||1))} 類</b></span></div>`;
  const cards=spCards(D);
  /* 1 封面 */
  const p1=`<section class="sp-pg mg mg-cov"><i class="mg-rib"></i><div class="mg-frame"></div>
    <div class="mg-pill">保險建議書・${esc(SP_CATN[D.cat])}</div>
    <h1 class="mg-h1">${esc(nm)}</h1><div class="mg-rule"><span>❦</span></div>
    <p class="mg-sub">給 <b>${esc(spCall(c))}</b> 的${esc(SP_CATN[D.cat])}保障計畫</p>
    <div class="mg-hero"><img src="pp2/cover-${D.cat==="ltc"?"ltc":"all"}.webp" alt="" onerror="this.src='pp2/cover-ltc.webp';this.onerror=()=>this.parentNode.style.display='none'"></div>
    <div class="mg-cards">${cards.map(x=>`<div><small>${esc(x[0])}</small><b>${esc(x[1])}</b><i>${esc(x[2])}</i></div>`).join("")}</div>
    <div class="mg-bar"><span>被保險人 <b>${esc(spCall(c))}</b> ${m.age}歲</span>${D.prem>0?`<span>年繳 <b>${fmtN(D.prem)}</b>元${m.yrs>1?`・繳${m.yrs}年`:""}</span>`:""}${ag||tel?`<span>服務人員 <b>${esc(ag)}</b> ${esc(tel)}</span>`:""}</div>${ft("1")}</section>`;
  /* 2 內容提要 */
  const rowsT=D.its.map(x=>`<tr><td>${esc(c.name||"")}</td><td class="sp-pn">${esc(x.p.name)}${x.r===m.r?"":"<small>附約</small>"}</td><td>${esc((x.p.codes||[])[0]||"－")}</td><td>${x.yrs>1?x.yrs+" 年":esc(x.yv||"－")}</td><td>年繳</td><td class="n">${esc(x.cfg||"－")}</td><td class="n"><b>${x.prem>0?fmtN(x.prem)+" 元":"依公司試算"}</b></td></tr>`).join("");
  const fac=SP_FAC.map(([n,f,k])=>{ const per=Math.round(D.prem*f); return `<tr><td>${n}</td><td class="n">${fmtN(per)}</td><td class="n">${fmtN(per*k)}</td></tr>`; }).join("");
  const p2=`<section class="sp-pg"><div class="sp-tag">內容提要</div><h2>保險建議書內容提要</h2>${who}
    <div class="sp-card"><table class="sp-t"><tr><th>被保險人</th><th>商品名稱</th><th>代號</th><th>繳費年期</th><th>繳別</th><th class="n">保額／計劃</th><th class="n">應繳保費</th></tr>${rowsT}
      <tr class="sp-tot"><td colspan="6">年繳保費合計</td><td class="n"><b>${D.prem>0?fmtN(D.prem)+" 元":"依公司試算"}</b></td></tr></table></div>
    ${D.prem>0?`<div class="sp-kpi"><div><small>每天約</small><b>${fmtN(Math.round(D.prem/365))} 元</b></div><div><small>繳費期間總繳</small><b>${spMan(D.tot)} 元</b></div><div><small>繳費年期</small><b>${m.yrs>1?m.yrs+" 年":esc(m.yv||"－")}</b></div></div>
    <h3>繳別換算</h3><div class="sp-card"><table class="sp-t"><tr><th>繳別</th><th class="n">每期保費（約）</th><th class="n">一年合計（約）</th></tr>${fac}</table>
    <p class="sp-note">※ 半年繳、季繳、月繳依一般係數估算，各公司略有不同，以保險公司正式試算為準。月繳首期通常需繳 2 個月。</p></div>`:`<p class="sp-note">這張保單網站沒有費率可試算，請在建檔填入「實繳保費」，這裡就會顯示保費與繳別換算。</p>`}${ft("2")}</section>`;
  /* 3 給付保障利益分析 */
  const benRows=D.its.map(x=>`<h3 class="sp-ph">${esc(x.p.name)}${x.cfg?`<small>${esc(x.cfg)}</small>`:""}</h3><table class="sp-t sp-ben"><tr><th>給付內容</th><th class="n">金額</th><th>說明</th></tr>${x.ben.map(y=>`<tr><td><b>${esc(y.b.cn||y.b.n)}</b></td><td class="n sp-a">${y.A!=null?`${fmtN(y.A)}<i>${spUnit(y.f)}</i>`:`<small>${esc((y.b.r||[]).slice(0,2).join("・")||"依條款")}</small>`}</td><td class="sp-d">${esc(y.b.d||y.b.fd||"")}</td></tr>`).join("")}</table>`).join("");
  let sched="";
  if(!D.mon&&D.yr){ const A=D.yr.A, Y=D.years; const sub=D.yr.b.sub||[]; const mx=(sub.find(x=>/最高總額/.test(x.n))||{}).m;
    let g=0; if(mx&&Y>1&&mx>Y&&!D.estN){ g=(mx-Y)/(Y*(Y-1)/2); if(!(g>0.0005&&g<0.2)) g=0; }
    if(Y){ const rows=Array.from({length:Y},(_,k)=>Math.round(A*(1+g*k)/100)*100); let cum=0; const mxv=Math.max(...rows);
      const tr=rows.map((v,k)=>{ cum+=v; return `<tr><td>第 ${k+1} 期（年）</td><td class="n"><b>${fmtN(v)}</b> 元</td><td class="n">約 ${fmtN(Math.round(v/12))} 元</td><td class="n">${fmtN(cum)}</td></tr>`; }).join("");
      sched=`<h3>分期給付期間（每年一期，${D.estN?`以下示意前 ${Y} 年`:`共 ${Y} 期`}）</h3><div class="sp-card sp-sch"><div class="sp-sch-h"><span>每年給付</span><b>${fmtN(rows[0])} 元</b><span>換算每月約</span><b>${fmtN(Math.round(rows[0]/12))} 元</b>${D.estN?"":`<span>最多</span><b>${Y} 期</b>`}<span>${D.estN?`${Y} 年合計`:"合計最高"}</span><b>${spMan(cum)} 元</b></div>
      <div class="sp-bars">${rows.map((v,k)=>`<div><i style="height:${mxv>rows[0]?Math.round(35+65*(v-rows[0])/(mxv-rows[0])):100}%"></i><small>${k+1}</small></div>`).join("")}</div>
      ${D.estN?`<p class="sp-note">※ 條款約定持續符合長照狀態就每年給付、沒有固定期數，以下列出前 ${Y} 年示意。</p>`:""}<table class="sp-t sp-sch-t"><tr><th>期數</th><th class="n">每期給付</th><th class="n">換算每月</th><th class="n">累計</th></tr>${tr}</table></div>`; }
    else sched=`<h3>分期給付</h3><div class="sp-card sp-sch"><div class="sp-sch-h"><span>每年給付</span><b>${fmtN(A)} 元</b><span>換算每月約</span><b>${fmtN(Math.round(A/12))} 元</b></div><p class="sp-note">※ 給付期數依條款約定（例如持續符合長照狀態期間逐年給付），詳見給付明細。</p></div>`; }
  if(D.mon&&D.months){ const A=D.mon.A, M=D.months, Y=Math.max(1,Math.round(M/12)); const sub=D.mon.b.sub||[];
    const mx=(sub.find(x=>/最高總額/.test(x.n))||{}).m, gu=(sub.find(x=>/保證總額/.test(x.n))||{}).m;
    let g=0; if(mx&&Y>1&&!D.estN){ g=(mx/12-Y)/(Y*(Y-1)/2); if(!(g>0.0005&&g<0.2)) g=0; }
    const rows=Array.from({length:Y},(_,k)=>Math.round(A*(1+g*k)/100)*100); let cum=0;
    const tr=rows.map((v,k)=>{ cum+=v*12; return `<tr><td>累計給付年度 ${k+1}</td><td class="n"><b>${fmtN(v)}</b> 元／月</td><td class="n">${fmtN(v*12)}</td><td class="n">${fmtN(cum)}</td></tr>`; }).join("");
    const mxv=Math.max(...rows);
    sched=`<h3>分期給付期間（${D.estN?`以下示意前 ${M} 個月`:`共 ${M} 個月`}）</h3><div class="sp-card sp-sch"><div class="sp-sch-h"><span>第 1 年每月</span><b>${fmtN(rows[0])} 元</b>${g?`<span>每年增加</span><b>${fmtN(rows[1]-rows[0])} 元</b>`:""}${D.estN?"":`<span>最多</span><b>${M} 個月</b>`}${gu?`<span>保證給付</span><b>${gu} 個月</b>`:""}<span>合計最高</span><b>${spMan(cum)} 元</b></div>
    <div class="sp-bars">${rows.map((v,k)=>`<div><i style="height:${mxv>rows[0]?Math.round(35+65*(v-rows[0])/(mxv-rows[0])):100}%"></i><small>${k+1}</small></div>`).join("")}</div>
    ${D.estN?`<p class="sp-note">※ 條款約定持續符合長照狀態就每月給付，以下列出前 ${Y} 年示意。</p>`:""}<table class="sp-t sp-sch-t"><tr><th>年度</th><th class="n">每月給付</th><th class="n">當年合計</th><th class="n">累計</th></tr>${tr}</table>
    ${gu?`<p class="sp-note">※ 保證給付 ${gu} 個月：開始給付後不論被保險人生存與否，至少給付到第 ${gu} 個月（依條款）。</p>`:""}${g?"":`<p class="sp-note">※ 依目前資料以固定金額計算；若條款約定每年遞增，實際金額依條款附表。</p>`}</div>`; }
  /* 正式試算表（照保險公司建議書格式） */
  const code0=c0=>((c0.p.codes||[])[0]||"");
  const fHead=t=>`<div class="sf-top"><b class="sf-co">${esc(co)}</b><h2>${t}</h2><div class="sf-cur">保單計價幣別：新臺幣</div>
    <div class="sf-who"><span>主被保險人：<b>${esc(c.name||"")}</b></span><span>性別：${c.s==="女"?"女":"男"}</span><span>保險年齡：${m.age}歲</span><span>職類：${esc(String(c.job||1))}類</span></div></div>`;
  const fFt=k=>`<div class="sf-ft"><p>本建議書非保險契約，詳細商品內容及變更，以投保當時保單條款內容及保險公司核保、保全作業規定為準</p><div><span>第 <i class="pgno"></i> 頁</span><span>試算日：${ds}</span></div></div>`;
  const ftab=D.its.map(x=>`<tr><td>${esc(c.name||"")}</td><td class="l">${esc(x.p.name)}</td><td>${esc(code0(x)||"－")}</td><td>${x.yrs>1?x.yrs+"年":esc(x.yv||"－")}</td><td>年繳</td><td>${esc(x.cfg||"－")}</td><td class="r">${x.prem>0?fmtN(x.prem)+"元":"依公司試算"}</td></tr>`).join("");
  const SPF=[["年繳",1,1],["半年繳",0.52,1],["季繳",0.262,1],["月繳(2個月)",0.088,2]];
  const fmode=D.prem>0?`<p class="sf-lead">${esc(code0(m)||"")}${m.yrs>1?"":""} 主約保費合計，各繳別首期應繳保費（約）：</p><table class="sf-t"><tr><th>繳別</th><th>每期保費（約）</th><th>首期應繳保費（約）</th></tr>${SPF.map(([n,f,k])=>{ const per=Math.round(D.prem*f); return `<tr><td>${n}</td><td class="r">${fmtN(per)}元</td><td class="r">${fmtN(per*k)}元</td></tr>`; }).join("")}</table>`:"";
  const pF1=`<section class="sp-pg sf">${fHead("保險建議書內容提要")}
    <table class="sf-t"><tr><th>被保險人</th><th>商品名稱</th><th>代號</th><th>繳費年期</th><th>繳別</th><th>保額</th><th>應繳保費</th></tr>${ftab}<tr class="sf-sum"><td colspan="6">年繳保費合計</td><td class="r">${D.prem>0?fmtN(D.prem)+"元":"依公司試算"}</td></tr></table>
    ${fmode}
    <p class="sf-red">※ 半年繳、季繳、月繳依一般係數估算，各公司係數與保費折扣（例如信用卡、自動轉帳、健康管理折扣）不同，以保險公司正式試算為準。</p>
    <p class="sf-red">※ 保險費繳別為月繳者，首期需繳 2 個月之保費。</p>
    <p class="sf-red">※ 本建議書僅供參考，詳細商品內容及變更，以投保當時保單條款內容及保險公司核保、保全作業規定為準。</p>${fFt(1)}</section>`;
  const schRows=(()=>{ if(D.mon&&D.months){ const A=D.mon.A, M=D.months, Y=Math.max(1,Math.round(M/12)); const sub=D.mon.b.sub||[]; const mx=(sub.find(x=>/最高總額/.test(x.n))||{}).m; let g=0; if(mx&&Y>1&&!D.estN){ g=(mx/12-Y)/(Y*(Y-1)/2); if(!(g>0.0005&&g<0.2)) g=0; } return {b:D.mon.b,u:"元/月",lab:"累計給付年度",rows:Array.from({length:Y},(_,k)=>Math.round(A*(1+g*k)/100)*100)}; }
    if(!D.mon&&D.yr&&D.years){ const A=D.yr.A, Y=D.years; const sub=D.yr.b.sub||[]; const mx=(sub.find(x=>/最高總額/.test(x.n))||{}).m; let g=0; if(mx&&Y>1&&mx>Y&&!D.estN){ g=(mx-Y)/(Y*(Y-1)/2); if(!(g>0.0005&&g<0.2)) g=0; } return {b:D.yr.b,u:"元/年",lab:"第",rows:Array.from({length:Y},(_,k)=>Math.round(A*(1+g*k)/100)*100)}; } return null; })();
  let schUsed="";
  const fBen=D.its.map(x=>{ const head=`<tr class="sf-ph"><td colspan="3">${esc(x.p.name)}${code0(x)?`（${esc(code0(x))}）`:""}</td></tr><tr><th>給付內容</th><th>${esc((x.yrs>1?x.yrs:"")+(code0(x)||""))}${x.cfg?"／"+esc(x.cfg):""}</th><th>說明</th></tr>`;
    const body=x.ben.map(y=>{ const desc=esc(y.b.fd||y.b.d||""); const isS=schRows&&schRows.rows.length>1&&(y.b===schRows.b||(y.A!=null&&y.A===schRows.rows[0]&&y.f===(schRows.u==="元/月"?"每月":"每年")));
      if(isS&&schUsed) return `<tr><td class="b">${esc(y.b.cn||y.b.n)}</td><td class="r">${fmtN(schRows.rows[0])}${schRows.u}起</td><td class="sf-d">每月金額同「${esc(schUsed)}」逐年表。${desc}</td></tr>`;
      if(isS){ schUsed=y.b.cn||y.b.n; return `<tr class="sf-sec"><td colspan="3">${esc(y.b.cn||y.b.n)}</td></tr>`+schRows.rows.map((v,k)=>`<tr class="sf-yr"><td>${schRows.lab==="第"?`第${k+1}期（年）`:`累計給付年度${k+1}`}</td><td class="r">${fmtN(v)}${schRows.u}</td>${k===0?`<td class="sf-d" rowspan="${schRows.rows.length}">${desc}</td>`:""}</tr>`).join(""); }
      return `<tr><td class="b">${esc(y.b.cn||y.b.n)}</td><td class="r">${y.A!=null?fmtN(y.A)+"元"+(y.f==="每月"?"/月":y.f==="每日"?"/日":y.f==="每年"?"/年":y.f==="每次"?"/次":""):esc((y.b.r||[]).slice(0,2).join("・")||"依條款")}</td><td class="sf-d">${desc}</td></tr>`; }).join("");
    return head+body; }).join("");
  const pF2=`<section class="sp-pg sf sp-long">${fHead("給付保障利益分析")}<table class="sf-t sf-ben">${fBen}</table>${fFt(2)}</section>`;
  const p3=`<section class="sp-pg sp-long"><div class="sp-tag">月給付表</div><h2>每月可以領多少</h2>${who}${sched||`<div class="sp-card">${benRows}</div>`}<div><p class="sp-note">※ 金額依目前保額／計劃試算；「依條款」項目依實際手術、費用或程度給付。最終給付以保單條款與實際理賠為準。</p></div>${ft("3")}</section>`;
  /* 4 理賠怎麼領 */
  const steps=[];
  const wait=(m.X.facts||[]).find(f=>/等待期|免責/.test(f[0]||""));
  steps.push(["①","發生事故",D.cat==="ltc"?"醫師確診長照狀態":D.cat==="cancer"?"醫師確診癌症":D.cat==="major"?"確診重大傷病":D.cat==="acc"?"發生意外事故":D.cat==="life"?"身故或完全失能":"生病或受傷就醫"]);
  if(wait) steps.push(["②",esc(wait[0]),esc(String(wait[1]).slice(0,22))]);
  if(D.lump) steps.push([steps.length===1?"②":"③","一次給付",`<b>${spMan(D.lump.A)}</b>`]);
  if(D.mon) steps.push([`${"①②③④⑤"[steps.length]}`,"每月給付",`<b>${spMan(D.mon.A)}</b>／月`]);
  else if(D.day) steps.push([`${"①②③④⑤"[steps.length]}`,"住院每天",`<b>${spMan(D.day.A)}</b>／日`]);
  if(D.all_wv||D.its.some(x=>x.ben.some(y=>/豁免/.test(y.b.n)))) steps.push([`${"①②③④⑤"[steps.length]}`,"保費","<b>免繳</b>"]);
  const top=D.its.flatMap(x=>x.ben).filter(y=>y.A).sort((a,b)=>b.A-a.A).slice(0,6);
  const p4=`<section class="sp-pg"><div class="sp-tag">理賠怎麼領</div><h2>萬一發生，錢怎麼來</h2>
    <div class="sp-steps">${steps.slice(0,5).map(s=>`<div><span class="sp-no">${s[0]}</span><small>${s[1]}</small><p>${s[2]}</p></div>`).join("")}</div>
    <h3>可以領多少</h3><div class="sp-grid">${top.map(y=>`<div class="sp-gc"><small>${esc(y.b.cn||y.b.n)}</small><b>${fmtN(y.A)}</b><i>${spUnit(y.f)}</i></div>`).join("")||`<p class="sp-note">這張保單的給付依條款計算，請見給付明細。</p>`}</div>
    ${D.facts.length?`<div class="sp-facts">${D.facts.map(f=>`<span><b>${esc(f[0])}</b>${esc(String(f[1]).slice(0,30))}</span>`).join("")}</div>`:""}
    <h3>申請理賠要準備</h3><div class="sp-docs">${(D.cat==="ltc"?[["📝","理賠申請書","保險公司官網或業務員提供"],["🩺","診斷證明書","載明符合長照狀態（生理功能 ADLs 或認知功能 CDR 評估）"],["📋","專科醫師評估資料","例如巴氏量表、CDR 評估報告"],["🪪","身分證明文件","被保險人與受益人"],["🏦","存摺封面影本","理賠金匯入帳戶"],["🔁","定期複查","分期給付期間，保險公司會定期確認仍在長照狀態"]]:[["📝","理賠申請書","保險公司官網或業務員提供"],["🩺","診斷證明書","載明病名、治療或住院期間"],["🧾","醫療費用收據","實支實付項目需要"],["🪪","身分證明文件","被保險人與受益人"],["🏦","存摺封面影本","理賠金匯入帳戶"],["⏰","申請時效","知道理賠事由起 2 年內申請"]]).map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small></div>`).join("")}</div>
    <p class="sp-note">※ 實際應備文件以保險公司理賠規定為準。</p>${ft("4")}</section>`;
  /* 5 痛點 */
  const pn=SP_PAIN[D.cat];
  const fixAmt=k=>k==="m"&&D.mon?`每月 ${spMan(D.mon.A)} 元`:k==="l"&&D.lump?`一次 ${spMan(D.lump.A)} 元`:k==="d"&&D.day?`每天 ${spMan(D.day.A)} 元`:"";
  const p5=`<section class="sp-pg mg mg-end"><div class="mg-frame"></div><h2 class="mg-h2">${esc(pn.t)}</h2><div class="mg-rule"><span>❦</span></div>
    <div class="mg-rows">${pn.L.map(([h,d,k,fx],ix)=>{ const a=fixAmt(k); return `<div class="mg-row"><div class="mg-pic"><img src="pp2/pain${ix+1}-${D.cat}.webp" alt="" onerror="this.src='pp2/pain${ix+1}-ltc.webp';this.onerror=()=>this.style.visibility='hidden'"></div><div class="mg-pt"><b>${h}</b><small>${d}</small></div><span class="mg-arr">»</span><div class="mg-fx">${a?`<b>${a}</b>`:""}<span>${fx}</span></div></div>`; }).join("")}</div>
    <div class="mg-cta"><div class="mg-cta-t">${D.prem>0?`每天 <b>${fmtN(Math.round(D.prem/365))}</b> 元，`:""}替家人先想好萬一</div>${ag||tel?`<div class="mg-cta-p">📞 服務人員 <b>${esc(ag)}</b>　${esc(tel)}</div>`:""}<div class="mg-cta-s">下一步：確認健康告知 → 選繳費方式 → 送件</div></div>${ft("5")}</section>`;
  /* 6 台灣長照花費 vs 這張保單 */
  const monB=D.mon?D.mon.A:(D.yr?Math.round(D.yr.A/12):0), lumpB=D.lump?D.lump.A:0;
  const cMax=Math.max(monB,...SP_COST.filter(x=>x.u==="m").map(x=>x.hi))*1.08, P=v=>Math.round(v/cMax*1000)/10;
  const cmp=SP_COST.filter(x=>x.u==="m").map(x=>{ const hi=x.hi, ok=monB>=hi, part=monB>=x.lo; return `<div class="cs-cmp"><span class="cs-n">${esc(x.n)}</span><div class="cs-bar"><i class="c" style="left:${P(x.lo)}%;width:${Math.max(1.5,P(hi)-P(x.lo))}%"></i><b class="mk" style="left:${P(monB)}%"></b></div><span class="cs-r ${ok?"ok":part?"mid":"no"}">${!monB?"—":ok?"✔ 夠":part?"約可支應":"差 "+spMan(x.lo-monB)+"起"}</span></div>`; }).join("");
  const p6=D.cat!=="ltc"?"":`<section class="sp-pg mg mg-cost"><div class="mg-frame"></div><h2 class="mg-h2">長照一個月要花多少？這張保單夠不夠</h2><div class="mg-rule"><span>❦</span></div>
    <div class="cs-grid">${SP_COST.map(x=>`<div class="cs-it"><div class="cs-img"><img src="pp2/${x.k}.webp" alt="" onerror="this.style.visibility='hidden'"></div><b>${esc(x.n)}</b><div class="cs-p">${x.u==="m"?"每月":"一次"} <em>${spMan(x.lo)}～${spMan(x.hi)}</em></div><small>${esc(x.note)}</small></div>`).join("")}
      <div class="cs-it cs-me"><b>這張保單</b>${monB?`<div class="cs-p">每月 <em>${spMan(monB)}</em></div>`:""}${lumpB?`<div class="cs-p">一次 <em>${spMan(lumpB)}</em></div>`:""}<small>${D.months?`最多 ${D.months} 個月`:D.years?`最多 ${D.years} 期`:"依條款"}</small></div></div>
    ${monB?`<h3 class="mg-h3">每月給付 ${spMan(monB)} 元，對照每月照顧花費</h3><div class="cs-cmps">${cmp}</div><p class="cs-leg"><i class="c"></i>每月花費區間　<i class="p"></i>保單每月給付 ${spMan(monB)} 元</p>`:""}
    ${lumpB?`<p class="cs-one">一次金 <b>${spMan(lumpB)}</b> 元，可先支應電動床、輪椅、氣墊床、無障礙改裝等一次性支出（合計約 ${spMan(SP_COST.filter(x=>x.u==="o").reduce((a,x)=>a+x.lo,0))}～${spMan(SP_COST.filter(x=>x.u==="o").reduce((a,x)=>a+x.hi,0))} 元）。</p>`:""}
    <p class="cs-src">資料來源：${[...new Set(SP_COST.map(x=>x.src).join("；").split("；"))].join("、")}。金額為市場行情區間，實際依地區、等級與個人狀況而異。</p>${ft("6")}</section>`;
  return `<div class="sp-doc" id="sp-doc">${p1}${pF1}${pF2}${p3}${p4}${p6}${p5}</div>`;
}

function spCSS(){ if(document.getElementById("sp-css")) return; const s=document.createElement("style"); s.id="sp-css"; s.textContent=`
#sp-ov{position:fixed;inset:0;z-index:9000;background:var(--bg);overflow:auto;-webkit-overflow-scrolling:touch}
.sp-pg *{box-sizing:border-box}
#sp-ov .sp-bar{position:sticky;top:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 16px;background:var(--surface);border-bottom:1px solid var(--line)}
#sp-ov .sp-bar b{flex:1;font-size:1.05rem;color:var(--ink)}
.sp-doc{padding:16px 0 40px;font-family:var(--body),var(--body);color:var(--ink)}
.sp-pg{box-sizing:border-box;width:794px;min-height:1123px;margin:0 auto 22px;background:var(--surface);border-radius:6px;position:relative;padding:46px 50px 64px;box-shadow:0 6px 24px rgba(0,0,0,.12);font-size:17px;line-height:1.6;transform-origin:top center}
.sp-tag{display:inline-block;background:var(--warn);color:var(--accent-ink);font-weight:800;font-size:16px;padding:6px 18px;border-radius:99px;box-shadow:0 4px 0 color-mix(in srgb,var(--warn) 70%,#000)}
.sp-pg h1{font-size:40px;line-height:1.25;color:var(--accent-deep);margin:18px 0 8px;font-weight:900}
.sp-pg h2{font-size:34px;color:var(--accent-deep);margin:14px 0 16px;font-weight:900}
.sp-pg h3{font-size:22px;color:var(--accent-deep);margin:22px 0 10px}
.sp-sub{font-size:22px;margin:0 0 10px;background:var(--accent-soft);display:inline-block;padding:6px 18px;border-radius:99px}.sp-sub b{color:var(--warn)}
.sp-art{text-align:center;margin:8px 0}.sp-art img{width:330px;height:330px;object-fit:cover;border-radius:28px}
.sp-big{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:10px 0 16px}
.sp-big div,.sp-kpi div,.sp-gc{background:var(--surface);border:2px solid var(--line);border-radius:22px;text-align:center;padding:10px 8px 12px;box-shadow:0 6px 0 var(--edge)}
.sp-big small{display:block;background:var(--accent);color:var(--accent-ink);font-weight:800;font-size:17px;border-radius:14px;padding:5px 6px;margin:0 4px 6px}
.sp-big b{display:block;font-size:46px;line-height:1.1;color:var(--warn);font-weight:900}.sp-big i,.sp-gc i{font-style:normal;font-size:14px;color:var(--muted)}
.sp-info{background:var(--accent-soft);border-radius:20px;padding:12px 20px;font-size:19px}.sp-info p{margin:4px 0}.sp-info b{color:var(--accent-deep)}
.sp-who{display:flex;flex-wrap:wrap;gap:8px 22px;font-size:16px;margin:0 0 12px;color:var(--muted)}.sp-who b{color:var(--ink)}
.sp-card{background:var(--surface);border:2px solid var(--line);border-radius:22px;padding:14px 16px;box-shadow:0 6px 0 var(--edge)}
.sp-t{width:100%;border-collapse:collapse;font-size:16px}.sp-t th{background:var(--soft);color:var(--muted);font-size:14px;text-align:left;padding:8px}.sp-t td{padding:9px 8px;border-bottom:1px solid var(--line);vertical-align:top}
.sp-t .n{text-align:right;white-space:nowrap}.sp-pn small{display:inline-block;margin-left:6px;font-size:12px;background:var(--warn-soft);color:color-mix(in srgb,var(--warn) 70%,#000);border-radius:99px;padding:0 8px}
.sp-tot td{font-size:18px;border-bottom:0}.sp-tot b{color:var(--warn);font-size:22px}
.sp-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}.sp-kpi small{display:block;color:var(--muted);font-size:15px}.sp-kpi b{font-size:28px;color:var(--accent-deep)}
.sp-note{font-size:13.5px;color:var(--muted);margin:8px 0 0}
.sp-ph{font-size:20px!important;margin:6px 0 8px!important}.sp-ph small{font-size:15px;color:var(--warn);margin-left:8px}
.sp-ben td:first-child{width:24%}.sp-ben .sp-a{width:20%;font-size:19px;font-weight:900;color:var(--warn)}.sp-ben .sp-a i{display:block;font-style:normal;font-size:12px;color:var(--muted);font-weight:400}.sp-ben .sp-a small{font-size:13px;color:var(--muted);font-weight:400}
.sp-d{font-size:14.5px;color:var(--ink);line-height:1.55}
.sp-steps{display:flex;gap:10px;margin:6px 0 10px}.sp-steps div{flex:1;background:var(--surface);border:2px solid var(--line);border-radius:22px;padding:12px 10px;text-align:center;box-shadow:0 6px 0 var(--edge);position:relative}
.sp-steps div+div:before{content:"➜";position:absolute;left:-12px;top:44%;color:var(--warn);font-size:16px}
.sp-no{display:inline-block;width:34px;height:34px;line-height:34px;border-radius:50%;background:var(--warn-soft);font-weight:900;font-size:18px}
.sp-steps small{display:block;font-size:16px;font-weight:800;margin:6px 0 2px}.sp-steps p{margin:0;font-size:17px}.sp-steps p b{font-size:28px;color:var(--warn)}
.sp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.sp-gc small{display:block;font-size:15px;font-weight:700;color:var(--accent);min-height:2.6em}.sp-gc b{display:block;font-size:32px;color:var(--warn);line-height:1.15}
.sp-facts{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.sp-facts span{background:var(--accent-soft);border-radius:99px;padding:6px 14px;font-size:15px}.sp-facts b{color:var(--accent-deep);margin-right:6px}
.sp-pain-art{float:right;margin:-6px 0 6px 14px}.sp-pain-art img{width:220px;height:220px;object-fit:cover;border-radius:26px}
.sp-pain{display:grid;grid-template-columns:1fr 1fr;gap:12px;clear:both}.sp-pain div{background:var(--surface);border:2px solid var(--line);border-radius:22px;padding:12px 16px;box-shadow:0 6px 0 var(--edge)}
.sp-pain h4{margin:0 0 4px;font-size:20px}.sp-pain h4 em{font-style:normal;color:var(--gap)}.sp-pain p{margin:0;font-size:15.5px;color:var(--muted)}
.sp-fix{margin-top:8px;font-size:16px;color:var(--accent-deep);font-weight:800}.sp-fix b{color:var(--warn)}
.sp-cta{margin-top:18px;background:linear-gradient(135deg,var(--accent),var(--accent));color:var(--accent-ink);border-radius:22px;padding:16px 22px;display:flex;justify-content:space-between;align-items:center;gap:12px;box-shadow:0 6px 0 var(--accent-deep)}
.sp-cta b{font-size:21px}.sp-cta small{display:block;opacity:.9;font-size:14px}.sp-cta .r{text-align:right}
.sp-sch-h{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;font-size:16px}.sp-sch-h b{font-size:24px;color:var(--warn);margin-right:10px}
.sp-bars{display:flex;align-items:flex-end;gap:4px;height:90px;margin:12px 0 4px}.sp-bars div{flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end}.sp-bars i{display:block;width:100%;background:linear-gradient(180deg,var(--accent),var(--accent));border-radius:6px 6px 0 0;max-height:70px}.sp-sch-t{margin-top:10px;font-size:15px}.sp-sch-t td{padding:5px 8px}.sp-bars small{font-size:10px;color:var(--muted);white-space:nowrap}
.sp-pg.sf{background:var(--surface);font-family:var(--body);color:var(--ink);padding:40px 46px 70px}
.sf-top{position:relative;margin-bottom:12px}.sf-co{display:block;font-size:22px;color:var(--accent-deep);font-family:var(--display)}.sf h2{text-align:center;font-size:30px;color:var(--ink);margin:4px 0 10px;font-weight:700}
.sf-cur{text-align:right;font-size:15px}.sf-who{display:flex;flex-wrap:wrap;gap:6px 26px;font-size:16px;border-bottom:2px solid var(--ink);padding:4px 0 6px}.sf-who b{font-weight:700}
.sf-t{width:100%;border-collapse:collapse;font-size:16px;margin:12px 0}.sf-t th,.sf-t td{border:1px solid var(--muted);padding:7px 8px;text-align:center;vertical-align:middle}.sf-t th{background:var(--accent-soft);font-weight:600}
.sf-t td.l{text-align:left}.sf-t td.r{text-align:right;white-space:nowrap}.sf-t td.b{text-align:left;font-weight:700}.sf-sum td{font-weight:700;background:var(--soft)}
.sf-lead{font-size:16px;margin:16px 0 0;color:var(--accent-deep)}.sf-red{color:var(--gap);font-size:15px;margin:6px 0}
.sf-ph td{text-align:left!important;font-weight:700;background:#fff;border:0!important;padding:12px 0 4px!important;font-size:17px}
.sf-sec td{text-align:left!important;font-weight:700;background:var(--accent-soft)}.sf-yr td{background:var(--soft)}.sf-yr td:first-child{text-align:left}
.sf-d{text-align:left!important;font-size:14px;line-height:1.55;vertical-align:top!important}.sf-ben td:first-child{width:24%}.sf-ben td:nth-child(2){width:20%}
.sf-ft{position:absolute;left:46px;right:46px;bottom:18px;font-size:13px}.sf-ft p{color:var(--accent-deep);text-align:center;font-weight:700;margin:0 0 4px}.sf-ft div{display:flex;justify-content:space-between;color:var(--muted)}
.sp-docs{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.sp-docs div{background:var(--surface);border:2px solid var(--line);border-radius:18px;padding:10px 12px;box-shadow:0 5px 0 var(--edge)}.sp-docs span{font-size:22px}.sp-docs b{display:block;font-size:17px;margin:2px 0}.sp-docs small{font-size:13.5px;color:var(--muted);line-height:1.45;display:block}
.pgno{font-style:normal}
.sp-pg.dense{font-size:15px}.dense h2{font-size:28px;margin:8px 0 10px}.dense .sf-t{font-size:14px;margin:8px 0}.dense .sf-t th,.dense .sf-t td{padding:4px 6px}.dense .sf-d{font-size:12.5px;line-height:1.4}.dense .sp-t{font-size:14px}.dense .sp-t td{padding:5px 6px}.dense .sp-d{font-size:13px}.dense .sp-bars{height:70px}.dense .sp-sch-t td{padding:3px 6px}
.sp-pg.dense2{font-size:14px}.dense2 h2{font-size:24px;margin:6px 0 8px}.dense2 .sf-t{font-size:12.5px;margin:6px 0}.dense2 .sf-t th,.dense2 .sf-t td{padding:2px 5px}.dense2 .sf-d{font-size:11px;line-height:1.3}.dense2 .sp-t{font-size:12.5px}.dense2 .sp-t td{padding:3px 5px}.dense2 .sp-d{font-size:11.5px;line-height:1.35}.dense2 .sp-bars{height:50px}.dense2 .sp-sch-t td{padding:2px 5px}.dense2 .sp-sch-h b{font-size:19px}
.mg{--mn:var(--accent-deep,#1f2f57);--mg:#b8913a;--mi:#fbf7ef;background:var(--mi)!important;font-family:"Noto Serif TC","Songti TC",var(--body),serif;color:var(--ink)}
.sp-pg.mg{display:flex;flex-direction:column;justify-content:center;padding-bottom:70px}.mg>*{flex:none}
.mg-frame{position:absolute;inset:14px;border:1.5px solid var(--mg);border-radius:4px;pointer-events:none}.mg-frame:after{content:"";position:absolute;inset:5px;border:.5px solid color-mix(in srgb,var(--mg) 60%,transparent)}
.mg-rib{position:absolute;left:0;top:0;width:170px;height:120px;background:linear-gradient(150deg,var(--mn) 0 48%,var(--mg) 48% 51%,transparent 51%);border-top-left-radius:6px}
.mg-pill{display:block;width:max-content;margin:26px auto 0;background:var(--mn);color:#fff;border:2px solid var(--mg);border-radius:99px;padding:7px 26px;font-weight:700;font-size:18px;letter-spacing:.08em}
.mg-h1{text-align:center;color:var(--mn);font-size:40px;text-wrap:balance;line-height:1.3;margin:16px 30px 6px;font-weight:900}.mg-h2{text-align:center;color:var(--mn);font-size:32px;text-wrap:balance;line-height:1.35;margin:22px 30px 4px;font-weight:900}
.mg-h3{color:var(--mn);font-size:20px;margin:16px 0 8px}
.mg-rule{display:flex;align-items:center;gap:10px;margin:4px 110px 10px;color:var(--mg)}.mg-rule:before,.mg-rule:after{content:"";flex:1;height:1px;background:var(--mg)}
.mg-sub{text-align:center;font-size:22px;margin:0 0 14px}.mg-sub b{color:var(--mn)}
.mg-hero{margin:0 6px;border-radius:6px;overflow:hidden;height:390px}.mg-hero img{width:100%;height:100%;object-fit:cover;display:block}
.mg-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:-46px 18px 18px;position:relative}
.mg-cards div{background:var(--mi);border:1.5px solid var(--mg);border-radius:8px;text-align:center;padding:12px 6px 10px;box-shadow:0 6px 16px rgba(0,0,0,.08)}
.mg-cards small{display:block;color:var(--mn);font-weight:700;font-size:17px}.mg-cards b{display:block;font-size:46px;line-height:1.15;font-weight:900;background:linear-gradient(180deg,#d8b25a,#9c7424);-webkit-background-clip:text;background-clip:text;color:transparent}.mg-cards i{font-style:normal;font-size:13px;color:var(--muted)}
.mg-bar{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 22px;background:var(--mn);color:#fff;border:1.5px solid var(--mg);border-radius:6px;padding:10px 14px;font-size:16px;margin:0 6px}.mg-bar b{color:#f3d58a}
.mg-rows{display:grid;gap:12px;margin-top:8px}.mg-row{display:grid;grid-template-columns:108px 1fr 26px 1fr;align-items:center;gap:10px;border:1px solid color-mix(in srgb,var(--mg) 55%,transparent);border-radius:8px;padding:8px;background:#fffdf8}
.mg-pic{width:108px;height:84px;border-radius:6px;overflow:hidden}.mg-pic img{width:100%;height:100%;object-fit:cover}
.mg-pt b{display:block;font-size:20px;line-height:1.35}.mg-pt b em{font-style:normal;color:var(--mn)}.mg-pt small{display:block;font-size:13.5px;color:var(--muted);line-height:1.45;margin-top:2px;font-family:var(--body)}
.mg-arr{color:var(--mg);font-size:30px;font-weight:900;text-align:center}
.mg-fx{background:var(--mn);color:#fff;border:1.5px solid var(--mg);border-radius:8px;padding:10px 12px;font-size:16.5px;line-height:1.45;min-height:84px;display:flex;flex-direction:column;justify-content:center}.mg-fx b{color:#f3d58a;font-size:22px}
.mg-cta{margin-top:16px;background:var(--mn);border:2px solid var(--mg);border-radius:10px;padding:16px 20px;color:#fff;text-align:center}
.mg-cta-t{font-size:26px;font-weight:900}.mg-cta-t b{font-size:40px;color:#f3d58a}.mg-cta-p{display:inline-block;background:#fffdf8;color:var(--mn);border-radius:99px;padding:6px 22px;margin:10px 0 8px;font-size:20px}.mg-cta-p b{font-size:22px}
.mg-cta-s{background:linear-gradient(180deg,#e7c877,#c79a3c);color:#2a1f05;border-radius:99px;padding:6px 16px;font-weight:700;font-size:16px;display:inline-block}
.cs-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:6px}.cs-it{border:1px solid color-mix(in srgb,var(--mg) 55%,transparent);border-radius:8px;background:#fffdf8;padding:7px;text-align:center}
.cs-img{height:104px;border-radius:5px;overflow:hidden;margin-bottom:5px;background:#f1ece2}.cs-img img{width:100%;height:100%;object-fit:cover}
.cs-it b{display:block;font-size:16px;color:var(--mn)}.cs-p{font-size:13.5px}.cs-p em{font-style:normal;font-weight:900;font-size:18px;color:#9c7424}.cs-it small{display:block;font-size:11.5px;color:var(--muted);line-height:1.35;font-family:var(--body)}
.cs-me{background:var(--mn);border-color:var(--mg);display:flex;flex-direction:column;justify-content:center}.cs-me b{color:#f3d58a;font-size:20px}.cs-me .cs-p{color:#fff}.cs-me .cs-p em{color:#f3d58a;font-size:24px}.cs-me small{color:#dfe5f3}
.cs-cmps{display:grid;gap:7px}.cs-cmp{display:grid;grid-template-columns:150px 1fr 110px;align-items:center;gap:10px;font-size:16px}
.cs-bar{position:relative;height:24px;background:#f1ece2;border-radius:6px;overflow:hidden}.cs-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}.cs-bar i.c{background:linear-gradient(90deg,#e4d3ad,#c9a865)}.cs-bar .mk{position:absolute;top:-3px;bottom:-3px;width:3px;margin-left:-1.5px;background:var(--mn);border-radius:2px}
.cs-r{font-weight:700;text-align:right}.cs-r.ok{color:#23845c}.cs-r.mid{color:#9c7424}.cs-r.no{color:var(--gap,#b94a3e)}
.cs-leg{font-size:12.5px;color:var(--muted);margin:4px 0 0}.cs-leg i{display:inline-block;width:14px;height:10px;border-radius:3px;margin:0 4px 0 10px;vertical-align:middle}.cs-leg i.c{background:#d9c8a6}.cs-leg i.p{background:var(--mn);width:3px}
.cs-one{font-size:16px;background:#fffdf8;border-left:4px solid var(--mg);padding:8px 12px;margin:12px 0 0}.cs-one b{color:var(--mn);font-size:20px}
.cs-src{font-size:11.5px;color:var(--muted);margin:10px 0 0;line-height:1.5;font-family:var(--body)}
.sp-ft{position:absolute;left:50px;right:50px;bottom:20px;display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--muted);border-top:1px solid var(--line);padding-top:8px}
@media (max-width:820px){#sp-ov .sp-bar b{display:none}#sp-ov .sp-bar{justify-content:flex-end}}
@media print{body.sp-printing>*:not(#sp-ov){display:none!important}#sp-ov{position:static;background:#fff;overflow:visible}#sp-ov .sp-bar{display:none}.sp-pg{box-shadow:none;margin:0;border-radius:0;page-break-after:always;transform:none!important}#sp-doc{zoom:1!important}@page{size:A4;margin:0}}
`; document.head.appendChild(s); }

async function spPdf(name,btn){ const t0=btn.textContent; btn.disabled=true; btn.textContent="產生中…";
  try{ await propLoadH2P(); const {jsPDF}=window.jspdf; const pdf=new jsPDF({unit:"mm",format:"a4",orientation:"portrait"}); let first=true;
    for(const pg of document.querySelectorAll("#sp-doc .sp-pg")){ const off=document.createElement("div"); off.style.cssText="position:fixed;left:-10000px;top:0;width:794px"; const cl=pg.cloneNode(true); cl.style.transform="none"; cl.style.zoom="1"; cl.style.margin="0"; cl.style.boxShadow="none"; off.appendChild(cl); document.body.appendChild(off);
      try{ const cv=await html2canvas(cl,{scale:2,useCORS:true,backgroundColor:getComputedStyle(document.documentElement).getPropertyValue("--surface").trim()||"#fff",logging:false}); const pagePx=Math.round(cv.width*297/210);
        for(let y=0;y<cv.height-4;y+=pagePx){ const h=Math.min(pagePx,cv.height-y); const sc=document.createElement("canvas"); sc.width=cv.width; sc.height=pagePx; const x=sc.getContext("2d"); x.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--surface").trim()||"#fff"; x.fillRect(0,0,sc.width,sc.height); x.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);
          if(!first) pdf.addPage(); first=false; pdf.addImage(sc.toDataURL("image/jpeg",0.9),"JPEG",0,0,210,297); } }
      finally{ off.remove(); } }
    pdf.save(`${name}_建議書.pdf`); }
  catch(e){ console.error(e); alert("下載 PDF 失敗，請改用列印。"); }
  finally{ btn.disabled=false; btn.textContent=t0; } }

async function spOpen(c,g,o){ spCSS(); const D=await spData(c,g); if(!D){ toast("這張保單沒有資料庫商品，無法產生建議書"); return; }
  let ov=document.getElementById("sp-ov"); if(!ov){ ov=document.createElement("div"); ov.id="sp-ov"; document.body.appendChild(ov); }
  ov.innerHTML=`<div class="sp-bar"><b>單張建議書｜${esc(D.main.p.name)}</b><button type="button" class="btn" id="sp-pdf">⬇ 下載 PDF</button><button type="button" class="btn ghost" id="sp-prt">🖨 列印</button><button type="button" class="btn ghost" id="sp-x">✕ 關閉</button></div>${spHTML(D,o)}`;
  document.body.style.overflow="hidden";
  { const pgs=[...ov.querySelectorAll("#sp-doc .sp-pg")]; pgs.forEach((pg,k)=>pg.querySelectorAll(".pgno").forEach(x=>x.textContent=(k+1)+" / "+pgs.length));
    const tidy=()=>pgs.forEach(pg=>{ pg.classList.remove("dense","dense2"); pg.style.minHeight=""; if(pg.scrollHeight>1125) pg.classList.add("dense"); if(pg.scrollHeight>1125){ pg.classList.remove("dense"); pg.classList.add("dense2"); } if(pg.scrollHeight>1125){ pg.classList.remove("dense2"); pg.classList.add("dense"); pg.style.minHeight=Math.ceil(pg.scrollHeight/1123)*1123+"px"; } });
    tidy(); setTimeout(tidy,600); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(tidy); }
  const fit=()=>{ const d=ov.querySelector("#sp-doc"); if(d) d.style.zoom=Math.min(1,(innerWidth-28)/794); }; fit(); addEventListener("resize",fit);
  ov.querySelector("#sp-x").addEventListener("click",()=>{ ov.remove(); document.body.style.overflow=""; removeEventListener("resize",fit); });
  ov.querySelector("#sp-pdf").addEventListener("click",e=>spPdf((c.name||"客戶")+"_"+D.main.p.name.replace(CO[D.main.p.co]||"","").slice(0,14),e.currentTarget));
  ov.querySelector("#sp-prt").addEventListener("click",()=>{ document.body.classList.add("sp-printing"); const done=()=>document.body.classList.remove("sp-printing"); addEventListener("afterprint",done,{once:true}); setTimeout(()=>{ window.print(); setTimeout(done,4000); },100); });
}

window.spDlg=function(c){
  const G=kPolicies(c).filter(g=>g.rows.some(x=>!x.r.cust&&x.r.proj==null));
  if(!G.length){ toast("這位客戶還沒有資料庫裡的保單"); return; }
  let dlg=document.getElementById("sp-dlg"); if(!dlg){ dlg=document.createElement("dialog"); dlg.id="sp-dlg"; dlg.className="rep-dlg"; document.body.appendChild(dlg); }
  const ag=propAgent();
  dlg.innerHTML=`<form method="dialog" class="rep-form"><h3>單張建議書</h3>
    <label><span>選一張保單</span><select id="sp-g">${G.map(g=>{ const m=(g.main||g.rows[0]).r; return `<option value="${g.g}">${esc(P[m.i]?P[m.i].name:g.co)}${g.rows.length>1?`（＋${g.rows.length-1} 附約）`:""}</option>`; }).join("")}</select></label>
    <label><span>業務員姓名</span><input type="text" id="sp-ag" value="${esc(ag.name||"")}" placeholder="你的名字"></label>
    <label><span>聯絡電話／LINE</span><input type="text" id="sp-tel" value="${esc(ag.tel||"")}" placeholder="例如 0912-345-678"></label>
    <div class="actions"><button type="button" class="btn" id="sp-go">產生</button><button type="button" class="btn ghost" id="sp-cx">取消</button></div></form>`;
  dlg.querySelector("#sp-cx").addEventListener("click",()=>dlg.close());
  dlg.querySelector("#sp-go").addEventListener("click",async()=>{ const o={ag:dlg.querySelector("#sp-ag").value.trim(),tel:dlg.querySelector("#sp-tel").value.trim()};
    try{ const old=propAgent(); localStorage.setItem(PROP_KEY,JSON.stringify(Object.assign(old,{name:o.ag,tel:o.tel}))); }catch(e){}
    const g=dlg.querySelector("#sp-g").value; dlg.close(); await spOpen(c,g,o); });
  dlg.showModal(); };
window.SP_TEST=spOpen;
/* 商品頁（長照）入口：用試算區的年齡、性別、保額、年期產生建議書 */
window.spQuick=function(p){
  const q=id=>document.getElementById(id); const sx=document.querySelector('#quote .q-sex [aria-pressed="true"]');
  const ysS=document.querySelector('#quote .q-static'); const y=q("q-y")?q("q-y").value:(ysS&&/年|歲/.test(ysS.textContent)?ysS.textContent.trim():"");
  const base={s:sx?sx.dataset.s:"男",age:q("q-a")?+q("q-a").value||30:30,amt:q("q-v")?+q("q-v").value||0:0,y,plan:q("q-p")?q("q-p").value:""};
  let dlg=document.getElementById("sp-dlg"); if(!dlg){ dlg=document.createElement("dialog"); dlg.id="sp-dlg"; dlg.className="rep-dlg"; document.body.appendChild(dlg); }
  const ag=propAgent();
  dlg.innerHTML=`<form method="dialog" class="rep-form"><h3>產生長照建議書</h3><p class="fine" style="margin:0">條件：${esc(base.s)}・${base.age} 歲${base.amt?`・保額 ${fmtN(base.amt)}`:""}${base.plan?`・${esc(base.plan)}`:""}${base.y?`・${esc(base.y)}`:""}（要改請先調整上面的試算）</p>
    <label><span>客戶姓名</span><input type="text" id="sp-nm" placeholder="例如 黃大明"></label>
    <label><span>職業類別</span><select id="sp-job">${[1,2,3,4,5,6].map(j=>`<option value="${j}">第 ${j} 類</option>`).join("")}</select></label>
    <label><span>業務員姓名</span><input type="text" id="sp-ag" value="${esc(ag.name||"")}"></label>
    <label><span>聯絡電話／LINE</span><input type="text" id="sp-tel" value="${esc(ag.tel||"")}"></label>
    <div class="actions"><button type="button" class="btn" id="sp-go">產生</button><button type="button" class="btn ghost" id="sp-cx">取消</button></div></form>`;
  dlg.querySelector("#sp-cx").addEventListener("click",()=>dlg.close());
  dlg.querySelector("#sp-go").addEventListener("click",async()=>{ const o={ag:dlg.querySelector("#sp-ag").value.trim(),tel:dlg.querySelector("#sp-tel").value.trim()};
    try{ const old=propAgent(); localStorage.setItem(PROP_KEY,JSON.stringify(Object.assign(old,{name:o.ag,tel:o.tel}))); }catch(e){}
    const c={id:"sp-tmp",name:dlg.querySelector("#sp-nm").value.trim()||"客戶",s:base.s,age:base.age,job:+dlg.querySelector("#sp-job").value||1,rows:[{i:p.i,g:"g0",amt:base.amt,y:base.y,plan:base.plan}]};
    dlg.close(); await spOpen(c,"g0",o); });
  dlg.showModal(); };
})();
