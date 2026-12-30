'use strict';
// Loopback only. Each run owns a new temporary browser profile.
const assert=require('node:assert/strict');
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const pkg=require('../package.json'),pub=pkg.name==='happy-pixel-public';
let manifest={version:pkg.version,date:'2026-12-30',notes:['Satu','Dua','Tiga']};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 const file=url.pathname.slice(1)||'index.html';
 res.setHeader('Cache-Control','no-store');
 if(file==='surat.json')return res.end('[]');
 if(file==='version.json')return res.end(JSON.stringify(manifest));
 if(!['index.html','sw.js','manifest.webmanifest'].includes(file)&&!/^icons\/[\w-]+\.png$/.test(file)){
  res.writeHead(404);return res.end();
 }
 res.setHeader('Content-Type',file.endsWith('html')?'text/html; charset=utf-8':file.endsWith('js')?'text/javascript':file.endsWith('png')?'image/png':'application/manifest+json');
 res.end(fs.readFileSync(path.join(root,file)));
});
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true,args:['--mute-audio','--no-first-run']});
 const errors=[];
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  page.on('pageerror',e=>{errors.push(e.message);console.error('pageerror',e.message)});
  page.setDefaultTimeout(8000);
  async function open(){
   await page.goto(url);
   await page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&!document.body.inert);
   await page.evaluate(()=>{
    splash?.remove();
    if(typeof homeOpen!=='undefined'&&homeOpen)startFromHome();
    closeDialog();paused=true;
   });
  }
  await open();
  const before=await page.evaluate(()=>{
   state=fresh();Object.assign(state,{name:'Test City',named:true,tutorial:'done',money:30000});
   for(let x=-10;x<=10;x++){
    setCell(state,x,0,'road');setCell(state,x,1,'home');state.cells[key(x,1)].bank=3;
   }
   setCell(state,-2,-2,'hall');
   camera={x:0,y:0,zoom:1};fit();changed();choose(null);render();
   return {money:state.money,visible:bubbles.filter(b=>b.type==='collect').length};
  });
  assert.ok(before.visible<21);
  assert.equal(await page.locator('#readyCount').textContent(),'21');
  await page.locator('#collectAll').tap();
  const gain=await page.evaluate(money=>{
   collectAll();collectAll();
   return [state.money-money,coinFx.length,$('collectAll').disabled,Object.values(state.cells).some(b=>b.bank)];
  },before.money);
  assert.equal(gain[0],63);assert.ok(gain[1]<=30);assert.deepEqual(gain.slice(2),[true,false]);
  await page.waitForFunction(()=>!savePending&&lastSaved>0);
  await page.reload();await page.waitForFunction(()=>loaded&&!document.body.inert);
  assert.deepEqual(await page.evaluate(()=>[state.money,Object.values(state.cells).some(b=>b.bank)]),[before.money+63,false]);
  await page.evaluate(()=>{
   splash?.remove();if(typeof homeOpen!=='undefined'&&homeOpen)startFromHome();closeDialog();paused=true;
   state.cells['0,1'].bank=2;changed();render();
  });
  const anchor=await page.evaluate(()=>{
   const p=bubbles.find(b=>b.id==='0,1'&&b.type==='collect');
   if(!p)throw Error('missing roof');
   const stale=[p.x,p.y];
   camera.x+=90;camera.zoom=.8;fit();
   const staleRejected=!findCollectBubble(...stale);
   render();
   const next=bubbles.find(b=>b.id==='0,1'&&b.type==='collect');
   const gain=collectBubbleAt(next.x,next.y);
   return [staleRejected,gain,collectBubbleAt(next.x,next.y)];
  });
  assert.deepEqual(anchor,[true,2,0]);
  console.log('PASS touch harvest, off-screen, repeated taps, camera, single tap, reopen');
  await page.waitForFunction(()=>savePending===0);
  const checks=await page.evaluate(async()=>{
   const valid=await readSlot(),prior=await readSlot(previousSlot);
   const v2={...state,version:2};
   const migrated=decodeCity(v2);
   const damaged={...valid,money:valid.money+500};
   let detected=false;
   try{decodeCity(damaged)}catch{detected=true}
   const dbWrite=canWriteIDB;
   const originalSet=Storage.prototype.setItem;
   Storage.prototype.setItem=()=>{throw new DOMException('Test quota','QuotaExceededError')};
   canWriteIDB=false;
   const failed=await save();
   const red=$('saveIndicator').classList.contains('failed');
   Storage.prototype.setItem=originalSet;canWriteIDB=dbWrite;
   return [valid.version,!!valid.checksum,decodeCity(valid).money===state.money,
    decodeCity(prior).money===state.money-2,migrated.version,detected,failed,red];
  });
  assert.deepEqual(checks,[3,true,true,true,3,true,false,true]);
  await page.locator('#saveIndicator').tap();
  await page.waitForFunction(()=>storageOK&&!savePending);
  await page.evaluate(async()=>{
   storageBlocked=true;
   const data=await readSlot();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    tx.oncomplete=resolve;tx.onabort=reject;
    tx.objectStore(STORE).put({...data,money:42},slot);
   });
  });
  await open();
  assert.deepEqual(await page.evaluate(()=>[state.money,recoveredSave,storageOK]),[before.money+65,true,true]);
  console.log('PASS checksum, previous snapshot, v2 migration, quota, retry and recovery');
  await page.waitForFunction(()=>!checkingVersion);
  await page.route('https://notes.invalid/**',route=>route.fulfill({json:{version:pkg.version,notes_special:['Test B']}}));
  await page.evaluate(()=>{
   localStorage.setItem(seenVersionKey,'0.1.0');
   localStorage.setItem('HappyPixel.specialNotesURL','https://notes.invalid/test');
  });
  manifest.notes_special=['channel B only'];
  await page.evaluate(()=>checkVersion());
  const notes=await page.locator('#releaseList').innerText();
  assert.equal(notes.includes('Test B'),!pub);
  assert.equal(notes.includes('channel B only'),!pub);
  await page.locator('#releaseDone').tap();
  await page.evaluate(()=>checkVersion());
  assert.equal(await page.locator('#releaseNotes').isVisible(),false);
  manifest.version='99.0.0';
  await page.evaluate(()=>checkVersion());
  await page.locator('#updateLater').tap();
  await page.evaluate(()=>checkVersion());
  assert.equal(await page.locator('#updateBanner').isVisible(),false);
  manifest.version='99.1.0';
  await page.evaluate(()=>checkVersion());
  const savedBalance=await page.evaluate(()=>state.money);
  await page.evaluate(()=>{canWriteMirror=false;canWriteIDB=false});
  await page.locator('#updateNow').tap();
  await page.waitForFunction(()=>!storageOK&&!reloadingForUpdate);
  await page.evaluate(()=>{canWriteMirror=true;canWriteIDB=true});
  await Promise.all([page.waitForEvent('load'),page.locator('#updateNow').tap()]);
  await page.waitForFunction(()=>loaded&&!document.body.inert&&!checkingVersion);
  assert.equal(await page.evaluate(()=>state.money),savedBalance);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await context.setOffline(true);
  await page.reload();await page.waitForFunction(()=>loaded&&!document.body.inert);
  assert.equal(await page.evaluate(()=>state.money),savedBalance);
  await context.setOffline(false);
  console.log('PASS release notes, Later, failed save prevents reload, safe reload, offline');
  manifest.version=pkg.version;
  await open();
  await page.evaluate(()=>{$('updateBanner').hidden=true});
  const tutorial=await page.evaluate(()=>{
   state=fresh();state.named=true;state.name='Playtest';changed();openGuide();
   const steps=[];
   for(let step=0;guideGoal()&&step<25;step++){
    const goal=guideGoal(),action=nextGuideAction(goal);
    steps.push(action.tool);
    followGuide();
    if(!pending&&action.spot)buildPrompt([action.spot],action.tool);
    if(!pending)throw Error('Tutorial stalled at '+action.tool);
    handle('confirmBuild');
   }
   closeDialog();choose(null);
   return [steps,state.money,hasClaimed('tutorial-bonus'),guideGoal()===null];
  });
  assert.ok(tutorial[0].includes('pump')&&tutorial[0].includes('stall'));
  assert.deepEqual(tutorial.slice(2),[true,true]);assert.ok(tutorial[1]>=1000);
  console.log('PASS tutorial and award, remaining balance',tutorial[1]);
  const checked=await page.evaluate(()=>{
   state=fresh();Object.assign(state,{named:true,name:'QA',tutorial:'done',xp:1000,money:999999});
   setCell(state,0,0,'road');setCell(state,1,0,'road');setCell(state,2,0,'road');
   changed();
   const done=[],locks=new Set();
   for(const group of Object.keys(groups)){
    handle('group-'+group);
    for(const card of document.querySelectorAll('.item.locked')){
     const id=card.dataset.do.slice(5);
     if(lockedTeasers[id])locks.add(id);
    }
    choose(null);
   }
   for(const b of buildings){
    const id=b.id;
    if(b.wave>ACTIVE_WAVE){
     if(!reason(state,city,0,1,id)||footprintPreview(state,city,0,1,id).some(p=>p.ok))throw Error('Lock '+id);
     setCell(state,0,1,id);
     if(state.cells['0,1'])throw Error('Placed '+id);
    }
    if(b.wave!==1&&b.wave!==2)continue;
    if(b.level>1&&!reason({...state,xp:0},{...city,level:1},0,1,id))throw Error('Level gate '+id);
    if(id==='future_bridge'){
     if(!reason(state,city,0,1,id))throw Error('Bridge allowed on land');
     setCell(state,0,-1,'road');setCell(state,0,-2,'road');setCell(state,0,-3,'road');changed();
     if(!footprintPreview(state,city,0,-4,id).every(p=>p.ok))throw Error('Bridge invalid on river');
     handle('tool-'+id);buildPrompt([[0,-4]],id);handle('confirmBuild');choose(null);
     const cell=state.cells['0,-4'];
     if(cell?.t!==id||!tile(0,-4).floor)throw Error('Build '+id);
     if(canMoveBuilding(city,cell))throw Error('Bridge movable');
     inspect(cell);closeDialog();done.push(id);
     if(reason(state,city,0,-4,'clear'))throw Error('Bridge not removable');
     delete state.cells['0,-4'];delete state.cells['0,-3'];delete state.cells['0,-2'];delete state.cells['0,-1'];changed();
     continue;
    }
    if(!footprintPreview(state,city,0,1,id).every(p=>p.ok))throw Error('Invalid preview '+id);
    if(footprintPreview(state,city,0,0,id).every(p=>p.ok))throw Error('Occupied '+id);
    handle('tool-'+id);buildPrompt([[0,1]],id);handle('confirmBuild');choose(null);
    const cell=state.cells['0,1'];
    if(cell?.t!==id||cellSize(cell)!==b.size)throw Error('Build '+id);
    for(let l=1;l<=b.max;l++){
     cell.l=l;
     const info=tile(0,1);
     if(isDragRoad(id)){
      if(!info.floor)throw Error('Missing floor '+id);
      if(id==='future_traffic_light'&&(!info.pic||info.pic.start>=info.pic.H||!info.pic.mask.some(Boolean)))throw Error('Missing sprite '+id);
      if(canMoveBuilding(city,cell))throw Error('Road movable '+id);
     }else{
      const pic=info.pic;
      if(!pic||pic.start>=pic.H||!pic.mask.some(Boolean))throw Error('Missing sprite '+id);
      if(b.tap&&tapUnit(cell)!==b.tap[l-1])throw Error('Tap rates '+id);
      const fee=b.kind==='D'?0:Math.round(b.price*[0,.1,.15,.2][l]);
      if(moveCost(cell)!==fee)throw Error('Fee '+id);
     }
    }
    inspect(cell);closeDialog();done.push(id);
    delete state.cells['0,1'];changed();
   }
   // North bank lock at Lv 1-2, unlock at Lv 3 with bridge crossing
   if(!lockedLand(0,-6,{...fresh(),xp:0})||!lockedLand(0,-6,{...fresh(),xp:199}))throw Error('North bank unlocked too early');
   if(lockedLand(0,-6,{...fresh(),xp:200}))throw Error('North bank still locked at Lv 3');
   setCell(state,0,-1,'road');setCell(state,0,-2,'road');setCell(state,0,-3,'road');
   setCell(state,0,-4,'future_bridge');setCell(state,0,-5,'future_bridge');
   setCell(state,0,-6,'road');setCell(state,1,-6,'home');setCell(state,1,1,'pump');setCell(state,2,1,'power');changed();
   if(city.inactive.size||!city.net.has('0,-6'))throw Error('Bridge did not carry services across river');
   delete state.cells['0,-1'];delete state.cells['0,-2'];delete state.cells['0,-3'];
   delete state.cells['0,-4'];delete state.cells['0,-5'];delete state.cells['0,-6'];
   delete state.cells['1,-6'];delete state.cells['1,1'];delete state.cells['2,1'];changed();
   setCell(state,0,1,'home');setCell(state,1,1,'pump');changed();
   advance(state,60);
   if(!city.inactive.size||state.cells['0,1'].bank)throw Error('Missing power');
   setCell(state,2,1,'power');changed();advance(state,240);
   const home=state.cells['0,1'];
   if(city.inactive.size||home.bank!==3)throw Error('Capacity');
   delete state.cells['1,0'];changed();render();
   if(!city.inactive.size||readyToCollect(home))throw Error('Disconnected road');
   const old={...fresh(),version:2,cells:{'0,1':{x:0,y:1,t:'cafe',l:2}}};
   return [done.length,locks.size,Object.keys(lockedTeasers).length,missions.length,cellSize(decodeCity(old).cells['0,1']),newSize('cafe')];
  });
  assert.deepEqual(checked,[51,16,55,15,1,2]);
  console.log('PASS 51 buildings, upgrades, costs, 16 visible / 55 total locks, bridge & north bank Lv.3, 15 missions, services, legacy footprint');
  await page.waitForFunction(()=>!savePending);
  const backupMoney=await page.evaluate(async()=>{
   state.money=7890;await save();state.money=8001;await save();
   storageBlocked=true;
   const bad={...await readSlot(),money:13};
   localStorage.setItem(recoveryKey,JSON.stringify(bad));
   await new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');tx.oncomplete=resolve;tx.onabort=reject;
    tx.objectStore(STORE).put(bad,slot);
   });
   return decodeCity(await readSlot(previousSlot)).money;
  });
  assert.equal(backupMoney,7890);
  await open();
  assert.deepEqual(await page.evaluate(async()=>[state.money,recoveredSave,storageOK,decodeCity(await readSlot()).money]),[7890,true,true,7890]);
  await page.evaluate(()=>settings());
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator('[data-do="download"]').tap()]);
  const exported=fs.readFileSync(await download.path());
  await page.evaluate(()=>{state.money=77;changed()});
  await page.locator('#import').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:exported});
  await page.locator('#confirmImport').tap();
  await page.waitForFunction(()=>!savePending&&state.money===7890);
  const codeOk=await page.evaluate(()=>{
   const sample={...state,name:'Kota Café ♡',money:7890};
   const code=encodeSaveCode(sample);
   if(!code.startsWith('HP3:'))return false;
   const back=decodeSaveCode(code);
   if(back.name!=='Kota Café ♡'||back.money!==7890||Object.keys(back.cells).length!==Object.keys(sample.cells).length)return false;
   let badThrew=false;
   try{decodeSaveCode(code.slice(0,-3)+'AAA')}catch{badThrew=true}
   let emptyThrew=false;
   try{decodeSaveCode('   ')}catch{emptyThrew=true}
   return badThrew&&emptyThrew;
  });
  assert.equal(codeOk,true);
  console.log('PASS previous recovery when both latest copies corrupt, Settings export/import, HP3 save code');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
