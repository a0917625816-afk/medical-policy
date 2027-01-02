// 跨頁一致性＋邊界值固定檢查：node tools/consist/check.js（需先在 repo 根目錄開 python3 -m http.server 8765）
// 12/31 起每次上線前必跑。原因：同一張保單在建檔、總覽、存摺、我的客戶、建議書、理賠試算曾經各算各的。
const pw=require(process.env.PW||'/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const cx=await b.newContext({viewport:{width:820,height:1180},serviceWorkers:'block',locale:'zh-TW',timezoneId:'Asia/Taipei'});const p=await cx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/index.html',{waitUntil:'load'});await p.waitForFunction(()=>typeof P!=='undefined'&&P.length>1000&&typeof rowCalc==='function',null,{timeout:60000});
const r=await p.evaluate(async()=>{const out=[];const ok=(name,got,exp,tol)=>out.push({name,got,exp,ok:Array.isArray(exp)?(got>=exp[0]&&got<=exp[1]):Math.abs(got-exp)<=(tol||0)});
const byCode=c=>P.find(x=>(x.codes||[]).includes(c));const item=r=>({i:r.i,plan:r.plan||"",amt:r.amt||0,amt2:r.amt2||0,y:r.y||"",yq:r.yq,d:r.d||"",pa:r.pa||0});
const B=(who,rows)=>bundleCalc({items:rows.map(item)},who);
/* 一、固定案例（稽查找到過的錯） */
{const o=await B({s:"男",age:50,job:1},[{i:3313,amt:1000,y:"20年期",d:"90/06/12"}]);ok("繳滿後退還已繳保費的身故金不能是 0（三商 XSSI）",o.M.death,[150000,260000]);ok("繳滿後年繳為 0",o.prem,0);}
{const o=await B({s:"男",age:40,job:1},[{i:1667,amt:50000,d:"110/06/12"}]);ok("美元保單失能不能重複乘匯率（國泰鍾心美福）",o.M.disab,[200000,600000]);}
{const o=await B({s:"男",age:40,job:1},[{i:10864,amt:33000,d:"114/03/01",pa:310000}]);ok("美元保單填台幣實繳，身故不能暴增（臺銀金美旺）",o.M.death,[300000,1100000]);}
{const c={s:"男",age:40,job:1,rows:[{i:3068,amt:50000,g:"g"}]};const bk=await rvBookRows(c);const o=await B(c,c.rows);ok("外幣保單存摺要標幣別（富邦 FDE）",/美元/.test(bk[0].items[0].a)?1:0,1);ok("外幣保單重大傷病換成台幣（5 萬美元）",o.M.major,1550000);ok("存摺帶台幣值給儀表板",bk[0].items[0].tw,1550000);}
{const q=byCode("WKC");if(q){const o=await B({s:"男",age:40,job:1},[{i:q.i,amt:100000}]);ok("澳幣保單要換匯（10 萬澳幣）",o.M.death,2050000);}}
{const e=await recEval(P[8558],{s:"女",age:35,job:3},{amt:1000000});ok("推薦卡要帶職業類別（台灣人壽 NTYA0902 職 3）",e.prem,2100);}
{const rc=await rowCalc({s:"男",age:40,job:3},{i:9423,amt:10000});ok("意外險依職業計價（富邦 ADM 職 3）",rc.st.prem,8000);}
{const rc=await rowCalc({s:"男",age:41,job:1},{i:4716,plan:"計劃五",d:"105/03/01"});ok("一年期附約用現在年齡（全球 MIR 41 歲）",rc.st.prem,8804);}
{const rc=await rowCalc({s:"男",age:51,job:1},{i:2020,d:"110/03/01"});ok("一年期保證續保用現在年齡（凱基享健康Ａ 51 歲）",rc.st.prem,6880);}
{const q=byCode("NTYH1901");const a=await B({s:"男",age:30,job:1},[{i:q.i,plan:"計劃3"}]),c=await B({s:"男",age:30,job:1},[{i:q.i,plan:"計劃三"}]);ok("計劃3／計劃三寫法不同，理賠要一樣",a.tot.appx,c.tot.appx);ok("計劃3 的盲腸炎理賠不是 0",a.tot.appx>0?1:0,1);}
{const q=byCode("DCE");const a=await rowCalc({s:"男",age:35,job:1},{i:q.i,y:"20年"}),c=await rowCalc({s:"男",age:35,job:1},{i:q.i,y:"20年期"});ok("年期 20年／20年期 寫法不同，保費要一樣",a.st.prem,c.st.prem);ok("年期 20年 算得出保費",a.st.prem>0?1:0,1);}
{const o=await B({s:"男",age:30,job:1},[{i:999,plan:"計劃二",d:"115/01/15"},{i:2714,plan:"計劃5",d:"115/01/15"}]);ok("新制實支合計不超過實際自費（盲腸炎 6 萬）",o.tot.appx,[1,60000]);}
{const q=byCode("XB7");const o=await B({s:"男",age:15,job:1},[{i:q.i,amt:1000000}]);ok("意外身故保額不能當成意外實支限額（國泰 XB7）",o.M.accReal,0);}
ok("自費金額全站同一算法（車禍 85,000）",rvCost(Object.assign({},SIM_DEF,SIM_PRESETS.find(z=>z.k==="car").S)),simFee(Object.assign({},SIM_DEF,SIM_PRESETS.find(z=>z.k==="car").S)));
{const t=rocToday(),y=Math.floor(t/10000);KC.push({id:"zzb",name:"生日",s:"男",age:40,bd:(y-46)+"/01/02",rows:[]});kcAgeSync();const c=KC.find(c=>c.id==="zzb");ok("有生日的客戶年齡自動依生日更新",c.age,insAge(rocD(c.bd),t));KC=KC.filter(c=>c.id!=="zzb");}
{const per=async i=>{const pp=P[i];const X=(await loadShard(Math.floor(i/200)))[i];const R=await rateOf(pp);const st=mineSt(pp,X,R,{s:"男",age:40}).st;const res=simRun(X,st,Object.assign({},SIM_DEF,SIM_PRESETS.find(z=>z.k==="ltc").S),pp);return res.rows.filter(z=>z.periodic&&z.pay>0).map(z=>perLab(z).split("，")[0])[0]||""};
 ok("每月給付要標每月（臺銀 HU）",(await per(819))==="每月"?1:0,1);ok("每半年給付要標每半年（三商 ALTC）",(await per(3303))==="每半年"?1:0,1);}
{const b=await bundleCalc({items:[{i:3056,y:"躉繳"},{i:2683}]},{s:"男",age:40,job:1});ok("躉繳不加進年繳合計，另外列",b.one>0&&b.prem<b.one?1:0,1);}
{const q=byCode("XB7");const X=(await loadShard(Math.floor(q.i/200)))[q.i];const R=(await loadRate(Math.floor(q.i/200)))[q.i];const st=mineSt(q,X,R,{s:"女",age:30,amt:500000}).st;const res=simRun(X,st,Object.assign({},SIM_DEF,SIM_PRESETS.find(z=>z.k==="car").S,{death:1}),q);ok("一般車禍身故不算大眾運輸加倍（國泰 XB7 50 萬）",res.total,500000);}
/* 商品頁＝建檔：年齡不能被換掉、預設保額與保費要一樣 */
{const w=ms=>new Promise(r=>setTimeout(r,ms));const L=[1334,9267,9276,9255,9714,10340,8404,8558,9411,9420,9001,9231,2565,8497,8999,10344,4810,14947,5738];let bad=[];const o0=Object.assign({},RECW);
 for(const [sx,age,job] of [["男",50,1],["女",45,3]]) for(const i of L){RECW.s=sx;RECW.age=age;RECW.job=job;location.hash="#learn";await w(15);location.hash="#p"+i;for(let k=0;k<200;k++){await w(8);const d=document.getElementById("dblock"),e=document.getElementById("q-prem");if(d&&+d.dataset.i===i&&e&&e.textContent)break;}await w(20);
  const g=id=>{const e=document.getElementById(id);return e?e.value:""};const m=(document.getElementById("q-prem")||{textContent:""}).textContent.match(/([\d,.]+)/);const pp=m?+m[1].replace(/,/g,""):0;const J=+(g("q-j")||g("q-c"))||job;const rc=await rowCalc({s:sx,age,job:J},{i});
  if((g("q-a")!==""&&+g("q-a")!==age)||(rc.st.prem>0&&Math.abs(pp-rc.st.prem)>Math.max(1.5,pp*0.002)))bad.push([i,sx,age,job,g("q-a"),pp,rc.st.prem].join("/"));}
 Object.assign(RECW,o0);if(bad.length)console.log(bad.join(" "));ok("商品頁與建檔的年齡、預設保費一致"+(bad.length?"："+bad.slice(0,4).join("、"):""),bad.length,0);}
/* 上面換計劃，下面理賠金額要一起換 */
{const w=ms=>new Promise(r=>setTimeout(r,ms));RECW.job=1;for(const [i,lab,prem] of [[16923,"計劃A04（含實支實付）",7525],[17074,"計劃C（含醫療附約）",4340],[9108,"計劃5",3628]]){location.hash="#learn";await w(20);location.hash="#p"+i;let q=null;for(let k=0;k<200;k++){await w(10);const d=document.getElementById("dblock");q=document.getElementById("q-l");if(d&&+d.dataset.i===i&&q)break;}await w(30);q.value=[...q.options].find(o=>o.textContent===lab).value;q.dispatchEvent(new Event("input",{bubbles:true}));ok("換計劃保費與理賠一起換（"+i+" "+lab+"）",CUR_ST&&CUR_ST.plan===lab&&document.querySelectorAll("#claims [data-pp]").length===0?CUR_ST.prem:-1,prem);}}
/* 未成年身故 */
{const D=async(i,age,x)=>{const rc=await rowCalc({s:"男",age,job:1},Object.assign({i},x||{}));const R=simRun(rc.X,rc.st,Object.assign({},SIM_DEF,{death:1,cause:"意外"}),P[i]);return R.rows.filter(z=>z.kind==="死亡").reduce((t,z)=>t+z.pay,0)};
 ok("滿 16 歲才有的意外身故，10 歲不給（國泰 XB7）",await D(8809,10),0);ok("同一張 40 歲照給",await D(8809,40),100000);
 const q=await rowCalc({s:"男",age:10,job:1},{i:1743});ok("未滿 16 歲身故改退還保費（國泰鍾心滿福）",await D(1743,10),q.st.prem,1);ok("同一張 40 歲給保額",await D(1743,40),100000);const q2=await rowCalc({s:"男",age:10,job:1},{i:12710});ok("未成年身故退還保費＝該列保費（12710）",await D(12710,10),q2.st.prem,1);for(const [i,S,w] of [[16826,{s:"男",age:30,job:1,plan:"計劃A"},4043],[17087,{s:"男",age:30,job:4,plan:"計劃B（含附加醫療）"},4607],[16933,{s:"男",age:62,job:1,plan:"計劃A"},4144],[16933,{s:"男",age:40,job:4,plan:"計劃B"},4614],[16982,{s:"女",age:50,job:5},16457],[16920,{s:"女",age:72,job:1,plan:"計劃C40"},7733],[9242,{s:"男",age:30,job:1,amt:30000},600],[13334,{s:"男",age:30,job:1,amt:10000},null]]){const q=await rowCalc(S,Object.assign({i},S.amt?{amt:S.amt}:{},S.plan?{plan:S.plan}:{}));if(w)ok("官方費率 "+i+" "+(S.plan||""),Math.round(q.st.prem),w);}{const keep=rateOf;rateOf=async()=>null;try{ok("保費不明時未成年不能顯示成保額（13334，模擬查不到保費）",await D(13334,10),0);}finally{rateOf=keep;}}}
/* 依已繳保費給付 */
{const D=async(i,x)=>{const rc=await rowCalc({s:"女",age:45,job:1},Object.assign({i},x||{}));const R=simRun(rc.X,rc.st,Object.assign({},SIM_DEF,{death:1}),P[i]);return [R.rows.filter(z=>z.kind==="死亡").reduce((t,z)=>t+z.pay,0),rc.st.prem]};
 const q=await D(1326);ok("身故依已繳保費 1.02 倍（保誠樂齡長青）",q[0],q[1]*1.02,1);
 const w=await rowCalc({s:"男",age:45,job:1},{i:2733});const wr=simRun(w.X,w.st,Object.assign({},SIM_DEF,{death:1}),P[2733]);ok("保費不明時身故不能拿保額頂替（新光愛美力，男性無費率）",wr.rows.filter(z=>z.kind==="死亡").reduce((t,z)=>t+z.pay,0),0);
 const c=await rowCalc({s:"男",age:30,job:1},{i:3664});const b=c.X.ben.find(b=>b.n==="住院慰問保險金");ok("計劃別日額 7 倍（遠雄 800 元計劃）",itemAmount(b,c.st,benFreq(b),c.X.ben),5600);}
/* 二、隨機客戶：同一列保單，共用算法、總覽、建檔頁、存摺要是同一個保費 */
let seed=20261231;const rnd=n=>{seed=(seed*1103515245+12345)%2147483648;return seed%n};const pool=P.filter(x=>x.hr&&x.hd&&!x.grp);const fx=pool.filter(x=>polCur(x)),acc=pool.filter(x=>/傷害|意外/.test(x.name));
const ages=[0,0,5,14,15,16,30,45,65,75,80];let rows=0,bad=0;const ex=[];const box=document.createElement("div");document.body.appendChild(box);
for(let t=0;t<44;t++){const c={id:"zz"+t,name:"測",s:rnd(2)?"男":"女",age:ages[t%ages.length],job:1+rnd(6),bd:"",cars:[],rows:[]};
 for(let k=0;k<5;k++){const src=k===0?fx:k===1?acc:pool;const q=src[rnd(src.length)];const r={i:q.i,g:"g"+k};if(!rnd(3))r.d=(115-rnd(3)*12-rnd(4))+"/03/12";if(!rnd(8))r.pa=1234;c.rows.push(r);}
 KC.push(c);KCUR=c.id;box.innerHTML="";await new Promise(async done=>{try{await kRows(c,{box,done:()=>done()})}catch(e){done()}setTimeout(done,6000)});
 const o=await B(c,c.rows);
 for(let k=0;k<c.rows.length;k++){const r=c.rows[k];const rc=await rowCalc(c,r);const a=Math.round(rc.st.prem||0),b1=Math.round((o.comps[k]&&o.comps[k].prem)||0),kv=K_PV.get(r),b2=kv?Math.round(kv.prem||0):a;rows++;if(a!==b1||a!==b2||!(a>=0)||a>5e7){bad++;if(ex.length<8)ex.push([P[r.i].i,P[r.i].name.slice(0,18),c.s,c.age,c.job,a,b1,b2].join(" "));}}
 KC.pop();}
ok("隨機 "+rows+" 列：共用算法＝總覽＝建檔頁（含 0 歲、外幣、意外險）",bad,0);
return {out,ex}});
let bad=0;for(const x of r.out){if(!x.ok)bad++;console.log(x.ok?"OK ":"NG ",x.name,"→",x.got,"預期",JSON.stringify(x.exp));}
if(r.ex.length)console.log("不一致例：\n"+r.ex.join("\n"));if(errs.length){bad++;console.log("NG  頁面錯誤",errs.slice(0,3));}
await b.close();process.exit(bad?1:0)})().catch(e=>{console.log("NG  執行失敗",e.message);process.exit(1)});
