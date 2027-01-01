'use strict';
// Exercise a large synthetic city with a disposable OS profile and a loopback origin.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {openTestGame}=require('./loopback.cjs');

async function ready(page){
 await page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&!document.body.inert&&!loadingOpen());
 await page.evaluate(()=>{
  if(typeof homeOpen!=='undefined'&&homeOpen)startFromHome();
  closeDialog();choose(null);paused=true;
 });
 await page.waitForFunction(()=>!savePending);
}
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_BIN,args:['--mute-audio','--no-first-run']});
 try{
  const errors=[];
  const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const page=await context.newPage();
  await openTestGame(page);await ready(page);
  const stats=await page.evaluate(async()=>{
   state={...fresh(),name:'Stress QA',named:true,tutorial:'done',money:5000000,pop:2400,xp:950,minute:720};
   const add=(x,y,t,l=1)=>{state.cells[key(x,y)]={x,y,t,l}};
   const ys=[-14,-11,-8,-3,0,3,6,9,12,15];
   for(let y=-15;y<=15;y++)add(0,y,river(0,y)?'future_bridge':'road');
   let n=0;
   for(const y of ys)for(let x=-15;x<=15;x++){
    if(!x)continue;
    add(x,y,'road');
    for(const j of [y-1,y+1]){
     if(!inside(x,j)||river(x,j))continue;
     const i=n++%21;
     if(i===0)continue;
     const t=['','solar','water','police','bus_stop','future_post_office','park','shop','stall','future_bookstore','shop','home','family','home','family','home','home','home','home','stall','home'][i];
     add(x,j,t,i<3?3:1);
    }
   }
   city=calculate(state);hud();camera={x:0,y:-32,zoom:.65};fit();render();
   const measure=(fn,n)=>{
    const times=[];fn();
    for(let i=0;i<n;i++){const start=performance.now();fn();times.push(performance.now()-start)}
    times.sort((a,b)=>a-b);
    return [times[Math.floor(n*.5)],times[Math.floor(n*.95)]].map(v=>+v.toFixed(2));
   };
   const model=measure(()=>calculate(state),32);
   const draw=measure(()=>render(),18);
   choose('home');cursor=[-2,1];
   const build=measure(()=>render(),18);
   choose(null);state.minute=1260;
   const night=measure(()=>render(),18);
   const code=encodeSaveCode(state),back=decodeSaveCode(code);
   const before=performance.now();
   await save();const saveMs=Math.round(performance.now()-before);
   return {tiles:Object.keys(state.cells).length,houses:city.areas.lots.size,inactive:city.inactive.size,
    providers:city.areas.providers.size,model,draw,build,night,saveMs,hp3:code.length,restored:Object.keys(back.cells).length};
  });
  console.log('STRESS median/p95 ms',JSON.stringify(stats));
  assert.ok(stats.tiles>780&&stats.houses>300&&stats.providers>60);
  assert.equal(stats.inactive,0);assert.equal(stats.tiles,stats.restored);
  await page.reload();await ready(page);
  assert.deepEqual(await page.evaluate(()=>[state.money,Object.keys(state.cells).length]),[5000000,stats.tiles]);
  await page.setViewportSize({width:360,height:740});
  const motion=await page.evaluate(async()=>{
   const start=state.minute,code=encodeSaveCode(state);
   const prev=structuredClone(state);
   paused=false;speed=3;
   const stamps=[];
   for(let i=0;i<72;i++){
    const now=await new Promise(requestAnimationFrame);
    stamps.push(now);
    camera.x=Math.round(300*Math.sin(i/10));camera.y=Math.round(80*Math.cos(i/12));
    if(i%18===0){camera.zoom=[.68,.94,1.22,.86][i/18];fit()}
   }
   paused=true;speed=1;
   const elapsed=state.minute-start;
   const gaps=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b);
   const result={minutes:elapsed,medianMs:Math.round(gaps[35]),p95Ms:Math.round(gaps[67]),sprites:objCache.size};
   state=prev;city=calculate(state);
   camera={x:0,y:-32,zoom:.65};fit();render();
   const b=Object.values(state.cells).find(c=>c.t==='home');
   const first=tile(b.x,b.y).pic;
   b.l=2;city=calculate(state);render();
   if(first===tile(b.x,b.y).pic)throw Error('Upgrade retained old sprite');
   state=decodeSaveCode(code);city=calculate(state);render();
   return result;
  });
  assert.ok(motion.minutes>0&&motion.sprites<=stats.tiles+72);
  console.log('PASS pan and zoom at 3x, upgraded sprites',JSON.stringify(motion));
  await page.screenshot({path:'work/priority45/dense.png'});
  const results=await page.evaluate(async()=>{
   const writes=[];
   for(let n=0;n<10;n++){state.money+=1;writes.push(save())}
   const ok=await Promise.all(writes);
   return [ok.every(Boolean),savePending,decodeCity(await readSlot()).money,decodeCity(JSON.parse(localStorage.getItem(recoveryKey))).money];
  });
  assert.deepEqual(results,[true,0,5000010,5000010]);
  console.log('PASS dense city, HP3, reload and burst saves');
  const peer=await context.newPage();
  await peer.goto(page.url());await ready(peer);
  await peer.evaluate(async()=>{state.money=6000000;await save()});
  const stale=await page.evaluate(async()=>{
   state.money=17;
   const ok=await save();
   return [ok,decodeCity(await readSlot()).money,decodeCity(JSON.parse(localStorage.getItem(recoveryKey))).money];
  });
  console.log('Stale tab write / IDB / mirror',JSON.stringify(stale));
  assert.deepEqual(stale,[false,6000000,6000000]);
  // Reload only after offering the stale player a downloadable copy.
  await peer.close();
  await page.locator('#saveIndicator').tap({timeout:6000});
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#dialog [data-do="download"]').tap()]);
  const exported=JSON.parse(require('node:fs').readFileSync(await download.path(),'utf8'));
  assert.equal(exported.money,17);
  await Promise.all([page.waitForEvent('load'),page.locator('#dialog [data-do="loadLatest"]').tap()]);
  await ready(page);
  assert.equal(await page.evaluate(()=>state.money),6000000);
  console.log('PASS stale-tab export and explicit reload');

  // Simulate another window with only IDB available. Even a last-moment
  // pagehide must not replace the newer primary with this window's balance.
  const conflict=await page.evaluate(async()=>{
   const newer={...state,money:6100000,lastPlayedAt:state.lastPlayedAt+1};
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    tx.oncomplete=resolve;tx.onabort=reject;
    tx.objectStore(STORE).put(JSON.parse(encodeCity(newer)),slot);
   });
   state.money=12;
   return [await save(true),saveConflict,decodeCity(await readSlot()).money,decodeCity(JSON.parse(localStorage.getItem(recoveryKey))).money];
  });
  assert.deepEqual(conflict,[false,true,6100000,6000000]);
  await page.reload();await ready(page);
  assert.equal(await page.evaluate(()=>state.money),6100000);
  // Abrupt shutdown after the synchronous journal but before the IDB write.
  await page.evaluate(()=>{
   const next={...state,money:6200000,lastPlayedAt:state.lastPlayedAt+50};
   journalExit(encodeCity(next));storageBlocked=true;
  });
  await page.reload();await ready(page);
  assert.deepEqual(await page.evaluate(async()=>[state.money,decodeCity(await readSlot()).money]),[6200000,6200000]);
  console.log('PASS IDB-only conflict, interrupted mobile exit, verified journal recovery');

  const offline=await page.evaluate(()=>{
   const s=structuredClone(state),start=trustedNow(),hour=3600000;
   state.offlineDay=null;state.offlineReward=null;state.maxTime=start;
   const first=applyOfflineEarnings(start,start+3*hour);
   const repeat=applyOfflineEarnings(start,start+3*hour);
   const back=applyOfflineEarnings(start,start-hour);
   const firstMins=state.offlineReward.minutes;
   state.offlineReward=null;
   applyOfflineEarnings(start,start+11*hour);
   const secondMins=state.offlineReward.minutes;
   state.offlineReward=null;
   applyOfflineEarnings(start,start+19*hour);
   const remaining=state.offlineReward.minutes;
   state.offlineReward=null;
   const extra=applyOfflineEarnings(start,start+23*hour);
   const cap=state.offlineDay.minutes;
   state=s;city=calculate(s);
   return [first,repeat,back,firstMins,secondMins,remaining,extra,cap];
  });
  assert.deepEqual(offline,[true,false,false,180,480,300,false,960]);
  console.log('PASS duplicate offline interval, rollback, 8h/session and 16h/day');
  await page.evaluate(async()=>{
   state.money=6300000;canWriteIDB=false;await save();
   storageBlocked=true;
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    tx.oncomplete=resolve;tx.onabort=reject;
    tx.objectStore(STORE).put({version:999,marker:'protected'},slot);
   });
  });
  await page.reload();await ready(page);
  assert.deepEqual(await page.evaluate(async()=>[state.money,canWriteIDB,(await readSlot()).marker]),[6300000,false,'protected']);
  console.log('PASS unknown future save stays intact while mirror remains usable');
  assert.deepEqual(errors,[]);
  console.log('PASS stale tab cannot overwrite the latest city');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
