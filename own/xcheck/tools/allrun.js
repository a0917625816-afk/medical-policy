const {chromium}=require('playwright');
const port=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await b.newPage();
p.on('pageerror',e=>console.error('ERR',e.message));
await p.goto(`http://localhost:${port}/index.html`,{waitUntil:'load'});await p.waitForFunction(()=>typeof P!=='undefined'&&P.length>1000,null,{timeout:60000});
await p.waitForTimeout(1500);
const out=await p.evaluate(async(NOTX)=>{ const res={}; const PR=SIM_PRESETS.map(x=>({k:x.k,S:Object.assign({},x.S,(x.k==="target"&&NOTX!=="notx")?{tx:"target"}:{})}));
 for(const pol of P){ if(!pol.hd) continue; const n=Math.floor(pol.i/200); const X=(await loadShard(n)||{})[pol.i]; if(!X) continue; const R=pol.hr?((await loadRate(n))||{})[pol.i]:null;
  if(X._surg===undefined){X._surg=null; if(needSurgX(X)){const sj=await loadSurg(n); X._surg=sj&&sj[pol.i]||null;}}
  let st; try{ st=mineSt(pol,X,R,{s:'男',age:35}).st; }catch(e){ continue; }
  const row={}; for(const q of PR){ try{ row[q.k]=simRun(X,st,Object.assign({},SIM_DEF,q.S),pol).total; }catch(e){ row[q.k]='E'; } } res[pol.i]=row; }
 return res; },process.argv[3]||"");
console.log(JSON.stringify(out)); await b.close();})();
