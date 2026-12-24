// Automated Stage 4 verification: PWA manifest/icons, Service Worker offline + auto-update,
// offline coins (10m, 8h cap, non-negative, 1-time claim, visibility resume), and surat.json sync.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');

const MIME={
 '.html':'text/html;charset=utf-8',
 '.js':'text/javascript;charset=utf-8',
 '.json':'application/json;charset=utf-8',
 '.webmanifest':'application/manifest+json;charset=utf-8',
 '.png':'image/png'
};

function startTestServer(){
 const state={
  surat:JSON.stringify([{id:'surat-1',judul:'Untuk kamu',tanggal:'Hari pertama',isi:'Kalau aku bisa membangun satu kota dari nol, hal pertama yang kucari tetap rumah di sebelahmu. ♡'}]),
  sw:fs.readFileSync('sw.js','utf8'),
  html:fs.readFileSync('index.html','utf8')
 };
 const server=http.createServer((req,res)=>{
  const p=decodeURIComponent((req.url||'/').split('?')[0]);
  if(p==='/surat.json'){
   res.writeHead(200,{'Content-Type':MIME['.json'],'Cache-Control':'no-store'});
   res.end(state.surat);return
  }
  if(p==='/sw.js'){
   res.writeHead(200,{'Content-Type':MIME['.js'],'Cache-Control':'no-store'});
   res.end(state.sw);return
  }
  if(p==='/'||p==='/index.html'){
   res.writeHead(200,{'Content-Type':MIME['.html'],'Cache-Control':'no-store'});
   res.end(state.html);return
  }
  const rel=p.replace(/^\/+/,'');
  const full=path.resolve(process.cwd(),rel);
  if(!full.startsWith(process.cwd())||!fs.existsSync(full)||fs.statSync(full).isDirectory()){
   res.writeHead(404);res.end('Not found');return
  }
  res.writeHead(200,{'Content-Type':MIME[path.extname(full)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(full).pipe(res);
 });
 return new Promise(resolve=>{
  server.listen(0,'127.0.0.1',()=>{
   const {port}=server.address();
   resolve({server,url:'http://127.0.0.1:'+port+'/',state});
  });
 });
}

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(120);
}

async function run(){
 const srv=await startTestServer();
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[];
  ctx.on('page',pg=>pg.on('pageerror',e=>errors.push(e.message)));
  const p=await ctx.newPage();
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});

  // 1. Check manifest & PWA icons over HTTP
  const manifestRes=await ctx.request.get(srv.url+'manifest.webmanifest');
  assert.equal(manifestRes.status(),200);
  const manifest=await manifestRes.json();
  assert.equal(manifest.name,'Happy Pixel');
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.orientation,'landscape');
  assert(manifest.icons.length>=3);
  for(const ic of manifest.icons){
   const r=await ctx.request.get(srv.url+ic.src);
   assert.equal(r.status(),200,'Missing icon '+ic.src);
  }
  console.log('PASS: PWA manifest and all icons verified');

  // 2. Load game, verify SW registers & activates, check unread surat-1 badge
  await p.goto(srv.url);
  await waitReady(p);
  await p.waitForFunction(async()=>{
   const reg=await navigator.serviceWorker.getRegistration();
   return !!(reg&&reg.active);
  },null,{timeout:8000});
  assert.equal(await p.evaluate(()=>!document.getElementById('dotmail').hidden),true,'surat-1 should show unread dot');

  // Dismiss tutorial by setting up a profitable city (simulating completed tutorial) & reading surat-1
  await p.evaluate(()=>{
   state.tutorial='done';state.named=true;state.mayor='Nara';
   state.cells={
    '0,0':{x:0,y:0,t:'road',l:1},
    '1,0':{x:1,y:0,t:'road',l:1},
    '2,0':{x:2,y:0,t:'road',l:1},
    '0,1':{x:0,y:1,t:'home',l:2},
    '1,1':{x:1,y:1,t:'home',l:2},
    '2,1':{x:2,y:1,t:'shop',l:2},
    '0,-1':{x:0,y:-1,t:'cafe',l:2},
    '1,-1':{x:1,y:-1,t:'power',l:1},
    '2,-1':{x:2,y:-1,t:'water',l:1}
   };
   state.pop=60;state.money=2000;
   closeDialog();changed();
  });
  await p.waitForFunction(()=>savePending===0);
  const netInc=await p.evaluate(()=>city.offlineDaily);
  assert(netInc>0,'Test city should have positive offlineDaily, got '+netInc);

  // Read surat-1 -> unread dot hides
  await tap('mail');
  assert.match(await p.locator('.letter').textContent(),/rumah di sebelahmu/);
  await tap('close');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>document.getElementById('dotmail').hidden),true,'surat-1 should be marked read');

  // 3. Test surat.json auto-update with a new letter
  const lettersList=JSON.parse(srv.state.surat);
  lettersList.push({id:'surat-2',judul:'Surat kedua',tanggal:'Hari ini',isi:'Semangat ya sayang ♡'});
  srv.state.surat=JSON.stringify(lettersList);
  const synced=await p.evaluate(()=>syncLetters(false));
  assert.equal(synced,true,'New letter from surat.json should be detected');
  assert.equal(await p.evaluate(()=>!document.getElementById('dotmail').hidden),true,'Unread badge should appear for surat-2');
  await tap('mail');
  assert.match(await p.locator('.letter').textContent(),/Semangat ya sayang/);
  assert.equal(await p.locator('.letterItem').count(),2);
  await tap('close');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>document.getElementById('dotmail').hidden),true,'All letters read clears badge');
  console.log('PASS: surat.json automatic fetch, unread badge, multi-letter reader');

  // Helper: simulate the app having been closed for `msAgo` milliseconds
  const simulateClosedFor=async msAgo=>{
   await p.evaluate(async ms=>{
    loaded=false; // Prevent pagehide from overwriting the simulated past close time
    const past=Date.now()-ms;
    state.lastPlayedAt=past;
    state.maxTime=past;
    state.offlineDay=null;
    await new Promise((res,rej)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(state,slot);tx.oncomplete=res;tx.onerror=rej});
    try{localStorage.removeItem(recoveryKey)}catch{}
   },msAgo);
  };

  // 4. Test Offline Coins: 10 minutes away -> popup -> 1-time claim -> reload no duplicate
  const expected10=await p.evaluate(()=>Math.floor(netPerMinute(city)*10));
  assert(expected10>0,'Expected >0 coins for 10 min');
  await simulateClosedFor(10*60*1000+15000);
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>panel),'offline','Offline coin popup should show on reopen');
  assert.match(await p.locator('#dialog').textContent(),new RegExp('Selama kamu pergi, kota menghasilkan '+expected10.toLocaleString('id-ID')+' koin'));
  // Backdrop click and Escape must not skip/discard offline popup
  await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>panel),'offline');
  // Reload BEFORE claiming -> still exact same reward (no doubling!)
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>state.offlineReward.coins),expected10);
  // Claim once
  await tap('claimOffline');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>state.money),2000+expected10);
  assert.equal(await p.evaluate(()=>state.offlineReward),null);
  // Reload AFTER claiming -> NO popup, NO second claim!
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>panel),null);
  assert.equal(await p.evaluate(()=>state.money),2000+expected10);
  console.log('PASS: Offline coins 10 min (+'+expected10+'), single-claim enforced across reloads');

  // 5. Test 8-hour cap (24 hours away -> capped at 8 hours)
  const expected8h=await p.evaluate(()=>Math.floor(netPerMinute(city)*480));
  const before8h=await p.evaluate(()=>state.money);
  await simulateClosedFor(24*60*60*1000);
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>state.offlineReward.minutes),480);
  assert.equal(await p.evaluate(()=>state.offlineReward.coins),expected8h);
  await tap('claimOffline');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>state.money),before8h+expected8h);
  console.log('PASS: Offline coins capped strictly at 8 hours (+'+expected8h+')');

  // 5b. Test minimize -> resume via visibilitychange while offline (no punishment!)
  const beforeVis=await p.evaluate(()=>state.money);
  const expected5=await p.evaluate(()=>Math.floor(netPerMinute(city)*5));
  await ctx.setOffline(true);
  await p.evaluate(async()=>{
   serverTimeReady=false;
   const realNow=Date.now;
   const t0=Math.max(realNow(),state.maxTime||0)+1000;
   Date.now=()=>t0;
   Object.defineProperty(document,'hidden',{value:true,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
   await new Promise(r=>setTimeout(r,30));
   Date.now=()=>t0+(5*60*1000+5000);
   Object.defineProperty(document,'hidden',{value:false,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
   await new Promise(r=>setTimeout(r,60));
   Date.now=realNow;
  });
  await ctx.setOffline(false);
  assert.equal(await p.evaluate(()=>panel),'offline','Returning from minimize offline should open offline popup');
  assert.equal(await p.evaluate(()=>state.offlineReward.coins),expected5);
  await tap('claimOffline');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>state.money),beforeVis+expected5);
  console.log('PASS: Offline coins on minimize -> resume (+'+expected5+')');

  // 6. Test non-negative offline coins (negative netIncome -> 0, no popup)
  await p.evaluate(async()=>{
   state.bus=true;state.festival=true;state.tax=4;changed();
   if(city.offlineDaily>0)throw Error('Expected 0 offlineDaily, got '+city.offlineDaily);
  });
  await p.waitForFunction(()=>savePending===0);
  const moneyNeg=await p.evaluate(()=>state.money);
  await simulateClosedFor(2*60*60*1000);
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>panel),null,'Negative netIncome must not open offline popup');
  assert.equal(await p.evaluate(()=>state.money),moneyNeg,'Coins must never decrease offline');
  console.log('PASS: Negative netIncome gives 0 offline coins (never negative)');

  // 7. Test offline playback via Service Worker (network offline!)
  await ctx.setOffline(true);
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>state.money),moneyNeg);
  assert.equal(await p.evaluate(()=>Object.keys(state.cells).length),9);
  await tap('mail');
  assert.match(await p.locator('.letter').textContent(),/Semangat ya sayang/);
  await tap('close');
  await ctx.setOffline(false);
  console.log('PASS: Full offline reload works via Service Worker with saved city and cached letters');

  // 8. Test Service Worker auto-update without losing save!
  const curVer=await p.evaluate(()=>APP_VERSION);
  const nextVer=curVer+'.9';
  srv.state.html=srv.state.html.replaceAll("APP_VERSION='"+curVer+"'","APP_VERSION='"+nextVer+"'");
  srv.state.sw=srv.state.sw.replace('happy-pixel-'+curVer,'happy-pixel-'+nextVer);
  const navPromise=p.waitForNavigation({timeout:10000});
  await p.evaluate(async()=>{
   const reg=await navigator.serviceWorker.getRegistration();
   await reg.update();
  });
  await navPromise;
  await waitReady(p);
  assert.equal(await p.evaluate(()=>APP_VERSION),nextVer,'Auto-update should activate '+nextVer);
  assert.equal(await p.evaluate(()=>state.money),moneyNeg,'Save money must survive SW auto-update');
  assert.equal(await p.evaluate(()=>Object.keys(state.cells).length),9,'Save buildings must survive SW auto-update');
  console.log('PASS: Service Worker auto-update upgraded '+curVer+' -> '+nextVer+' with save 100% intact');

  assert.deepEqual(errors,[]);
 }finally{
  await browser.close();
  srv.server.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
