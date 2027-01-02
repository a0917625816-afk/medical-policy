// 全站完整度普查：node tools/audit/full.js [輸出檔]（先在 repo 根目錄開 python3 -m http.server 8765）
// 每張現售商品查四件事：條款、給付項目、給付金額、保費。每個缺口都要有歸類，沒有歸類的就是「真缺」。
const pw=require(process.env.PW||'/opt/npm-tools/node_modules/playwright');const fs=require('fs');const OUT=process.argv[2]||'ops/complete.json';
(async()=>{const b=await pw.chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});const cx=await b.newContext({viewport:{width:820,height:1180},serviceWorkers:'block',locale:'zh-TW',timezoneId:'Asia/Taipei'});const p=await cx.newPage();
await p.goto('http://localhost:8765/index.html',{waitUntil:'load'});await p.waitForFunction(()=>typeof P!=='undefined'&&P.length>1000&&typeof rowCalc==='function',null,{timeout:60000});
const ids=await p.evaluate(()=>P.filter(x=>onSale(x)&&!x.grp).map(x=>x.i));const L=[];
for(let a=0;a<ids.length;a+=200)L.push(...await p.evaluate(async ids=>{const out=[];for(const i of ids){const p=P[i];const co=CO[p.co]||p.co;const pc=/產物|產險/.test(co+p.name)&&!/人壽/.test(co+p.name);
 const o={i,c:(p.codes||[])[0]||'',n:p.name,co,t:p.type,g:pc?'產險':p.type===15?'壽險儲蓄':p.type===11?'海外突發':[8,9,14].includes(p.type)?'人壽意外':'人壽醫療類',cl:1,ben:'',amt:[],prem:''};
 let X=null,prem=0,rc=null;try{for(const [s,age,job] of [['男',30],['女',30],['男',0],['女',10],['男',20],['女',45],['男',55],['男',62],['男',70],['男',40,5]]){const q=await rowCalc({s,age,job:job||1},{i});rc=rc||q;if(q.st.prem>0){prem=q.fxq?2:1;rc=q;break}}X=rc&&rc.X}catch(e){o.err=e.message}
 if(!p.hd||!X)o.cl=0;
 o.prem=prem===1?'有':prem===2?'參考':typeof noPremKind==='function'&&noPremKind(p,X)||'真缺';
 if(X){if(!X.ben||!X.ben.length)o.ben=X.rn||noBenWhy(p)?'說明':'真缺';else{o.ben='有';o.nb=X.ben.length;X.ben.forEach((b,k)=>{if(/豁免|祝壽|滿期|生存|還本|解約|紅利/.test(b.n))return;let v=null;try{v=itemAmount(b,rc.st,benFreq(b),X.ben)}catch(e){o.err=e.message}if(v>0)return;
  const why=amtKind(b,p,rc.st);o.amt.push({k,n:b.n,r:(b.r||[]).join('；'),d:(b.d||'').slice(0,260),why})})}}
 /* 算得出來嗎：保額單位對不上（每日幾十萬）、或按單位投保卻算不出倍數 */
 if(X&&X.ben&&o.g==='人壽醫療類'){const nx=X.ben.filter(b=>/^(?:保額|日額) × [\d.]+ 倍$/.test((b.r||[]).find(r=>/×/.test(r))||'')&&!b.rg&&!b.only&&!b.pin);if(rc.st.unit&&nx.length&&nx.every(b=>!(itemAmount(b,rc.st,benFreq(b),X.ben)>0)))o.calc='按單位投保，倍數算不出';
  const S=Object.assign({},SIM_DEF,SIM_PRESETS.find(z=>z.k==='stroke').S);if(simRun(X,rc.st,S,p).rows.some(z=>/金額異常偏高/.test(z.note||'')))o.calc='每日金額異常偏高'}
 out.push(o)}return out},ids.slice(a,a+200)));
/* 保費缺口再分：不另收保費、官方登錄時就沒公開數字、真缺（查得到但還沒補） */
const NR={};for(const f of fs.readdirSync('r'))if(/^\d+\.json$/.test(f)){const d=JSON.parse(fs.readFileSync('r/'+f));for(const k in d)if(d[k]&&(d[k].nr||d[k].why))NR[k]=d[k].nr||d[k].why}
for(const o of L)if(/^(真缺|專案價|依天數計價|併入主約)$/.test(o.prem)&&NR[o.i]){o.nr=NR[o.i];o.prem=/不另收保費/.test(o.nr)?"不另收":/依投保天數/.test(o.nr)?"依天數計價":/未登錄這張商品|請業務員報價|年金險沒有固定保費|不能換算|不能用單一年齡|分開計價|只列計算公式|請洽本公司|沒有基準保費|不適用個人/.test(o.nr)?'官方未公開':o.prem}
fs.writeFileSync(OUT,JSON.stringify(L));const G={};for(const o of L){const g=G[o.g]=G[o.g]||{現售:0,缺條款:0,缺給付項目:0,缺金額:0,缺保費:0,官方未公開保費:0,專案價:0,依天數計價:0,併入主約:0,算不出:0,程式錯誤:0};g.現售++;if(!o.cl)g.缺條款++;if(o.ben==='真缺')g.缺給付項目++;if(o.amt.some(a=>a.why==='真缺'))g.缺金額++;if(o.prem==='真缺')g.缺保費++;if(o.prem==='官方未公開')g.官方未公開保費++;if(['專案價','依天數計價','併入主約'].includes(o.prem))g[o.prem]++;if(o.calc)g.算不出++;if(o.err)g.程式錯誤++}
console.table(G);
/* 上線門檻：缺口只能變少不能變多，也不能有程式錯誤。補好之後用 --save 更新基準 */
const BF='tools/audit/baseline.json';const cur={};for(const g in G)cur[g]={缺條款:G[g].缺條款,缺給付項目:G[g].缺給付項目,缺金額:G[g].缺金額,缺保費:G[g].缺保費,官方未公開保費:G[g].官方未公開保費,算不出:G[g].算不出,程式錯誤:G[g].程式錯誤};
let bad=0;if(fs.existsSync(BF)&&!process.argv.includes('--save')){const B=JSON.parse(fs.readFileSync(BF));for(const g in cur)for(const k in cur[g])if(cur[g][k]>((B[g]||{})[k]??0)){bad++;console.log('NG  ',g,k,'從',(B[g]||{})[k],'變成',cur[g][k])}}else fs.writeFileSync(BF,JSON.stringify(cur,null,1));
const need=L.filter(o=>!o.cl||o.ben==='真缺'||o.prem==='真缺'||o.calc||o.amt.some(a=>a.why==='真缺')).map(o=>({i:o.i,c:o.c,n:o.n,co:o.co,g:o.g,缺:[!o.cl?'條款':'',o.ben==='真缺'?'給付項目':'',o.prem==='真缺'?'保費':'',o.calc||'',...o.amt.filter(a=>a.why==='真缺').map(a=>'金額：'+a.n)].filter(Boolean)}));fs.writeFileSync('ops/need_all.json',JSON.stringify(need).replace(/\},\{/g,'},\n{'));console.log('待補總表',need.length,'張；',bad?'有缺口變多，不能上線':'門檻通過');if(bad)process.exitCode=1;await b.close()})().catch(e=>{console.log('普查失敗',e.message);process.exit(1)});
