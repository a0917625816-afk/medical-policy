const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch(); const errs=[];
for(const [nm,w,h] of [["phone",390,844],["tablet",820,1180],["desk",1366,900]]){
 const p=await b.newPage({viewport:{width:w,height:h}}); await p.addInitScript(()=>{try{localStorage.setItem('mp-gate','9af15b336e6a9619928537df30b2e6a2376569fcf9d7e773eccede65606529a0')}catch(e){}}); p.on('pageerror',e=>errs.push(nm+': '+e.message));
 await p.goto('http://localhost:8765/index.html#mine',{waitUntil:'load'}); await p.waitForFunction(()=>typeof P!=='undefined'&&P.length>1000,null,{timeout:60000});
 const navs=await p.$$eval('nav a span',a=>a.map(x=>x.textContent)); if(nm==="phone") console.log('選單:',navs.join('、'));
 await p.evaluate(()=>{ const i=P.findIndex(x=>/鑫享照/.test(x.name)); const c=kcNew("測試王小明"); c.age=40; c.rows=[{i,g:"g1",amt:30000}]; kcSave(); MC_OPEN=c.id; MC_TAB="life"; mcSaveOpen(); renderClients(); });
 await p.waitForTimeout(2500); await p.screenshot({path:`/tmp/shots/${nm}_life.png`,fullPage:false});
 const tabs=await p.$$eval('[data-mct]',a=>a.map(x=>x.textContent)); if(nm==="phone") console.log('客戶頁分頁:',tabs.join('、'));
 const snapBtn=await p.$('#mcp-snap'); console.log(nm,'拍照按鈕:',!!snapBtn);
 await p.click('[data-mct="book"]'); await p.waitForTimeout(5000);
 const ok=await p.evaluate(()=>({pages:!!document.querySelector('.mcp-rv #rv-pages .rv-pg'), hiddenIn:getComputedStyle(document.querySelector('.mcp-rv .rv-in')).display, sw:document.documentElement.scrollWidth}));
 console.log(nm,'存摺分頁:',JSON.stringify(ok),'寬',w);
 await p.screenshot({path:`/tmp/shots/${nm}_book.png`,fullPage:false});
 await p.click('#mcp-snap').catch(()=>{}); 
 await p.click('[data-mct="life"]'); await p.waitForTimeout(800); await p.click('#mcp-snap'); await p.waitForTimeout(1200);
 console.log(nm,'點拍照後網址:',p.url().split('#')[1], await p.evaluate(()=>(document.querySelector('.sn-to')||{}).textContent||''));
 await p.screenshot({path:`/tmp/shots/${nm}_snap.png`,fullPage:false});
 await p.close(); }
console.log('錯誤:',errs.length?errs:'無'); await b.close(); })();
