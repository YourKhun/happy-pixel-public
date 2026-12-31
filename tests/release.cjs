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
  const report=await page.evaluate(pub=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   check(SAVE_VERSION===3&&DB_SCHEMA===1&&slot==='original'&&DB_NAME===(pub?'HappyPixelPublic':'HappyPixel'),'Storage identity');
   for(const version of [1,2]){
    const raw={...fresh(),version,named:true,claimed:['quest-0','natal-2026'],christmasTree:{2025:true},
     cells:{'0,0':{t:'hall',x:0,y:0,l:1},'1,0':{t:'cafe',x:1,y:0,l:2}}};
    const migrated=decodeCity(raw),v3=JSON.parse(encodeCity(migrated));
    check(v3.checksum&&v3.claimed.ids.includes('quest-0')&&v3.claimed.christmasTree[2025],'v3 envelope');
    for(const s of [migrated,decodeCity(v3),decodeSaveCode(encodeSaveCode(migrated))]){
     check(s.version===3&&calculate(s).v1&&cellSize(s.cells['1,0'])===1&&s.cells['1,0'].l===2,'v'+version+' footprint');
     check(s.christmasTree[2025]&&s.christmasTree[2026]&&s.claimed.includes('quest-0')&&s.claimed.includes('natal-2026'),'v'+version+' claims');
    }
   }
   const make=()=>{
    const s={...fresh(),name:'QA',named:true,tutorial:'done',money:100000,xp:600,pop:16};
    for(let x=-13;x<=14;x++)setCell(s,x,0,'road');
    setCell(s,-12,1,'solar');setCell(s,-11,1,'water');
    s.cells['-12,1'].l=s.cells['-11,1'].l=3;
    return s;
   };
   const radii={police:5,fire:6,bus_stop:4,future_parking_lot:4,future_post_office:5,kinder:4,school:7,library:9};
   const seats={kinder:120,school:250,library:320};
   for(const [t,r] of Object.entries(radii)){
    const s=make();
    for(const [x,y,id] of [[0,1,'road'],[0,2,'road'],[-1,1,'home'],[1,1,'stall'],[14,1,'home'],[13,1,'stall'],[-1,3,'home'],[0,3,t]])setCell(s,x,y,id);
    const m=calculate(s),a=m.areas,src=a.providers.get('0,3');
    check(src.active&&src.homes===1&&src.businesses===(seats[t]?0:1),t+' nearby lots');
    check(!a.lots.has('-1,3')&&!a.lots.get('14,1').services.length&&!a.lots.get('13,1').services.length,t+' remote or inactive');
    for(const l of [1,2,3])check(utilityRange(t,l)===r+l-1,t+' radius L'+l);
    if(seats[t]){
     check(src.capacity===seats[t]&&src.seats===18&&m.edu===18&&a.libraryXP===Number(t==='library'),t+' education');
    }else{
     const police=t==='police'||t==='fire',post=t==='future_post_office';
     check(a.mood===(police||post?1:0)&&a.revenue===(police||post?2:0),t+' mood and income');
     check(a.jobs===(police||post?0:3),t+' jobs');
     check(a.lots.get('-1,1').jobs===(t==='bus_stop'?2:t==='future_parking_lot'?1:0),t+' jobs share');
     check(a.lots.get('-1,1').revenue===Number(police),t+' income share');
    }
    for(const cut of ['0,2','-12,1','-11,1']){
     const off=structuredClone(s);delete off.cells[cut];
     const lost=calculate(off),z=lost.areas;
     check(lost.inactive.has('0,3')&&!z.providers.get('0,3').active&&!z.mood&&!z.revenue&&!z.jobs&&!z.libraryXP&&!z.seats&&!lost.edu,t+' disconnected '+cut);
    }
    const far=structuredClone(s);delete far.cells['0,3'];setCell(far,-13,-newSize(t),t);
    const away=calculate(far);
    check(m.earn-away.earn===a.revenue&&m.jobs-away.jobs===a.jobs&&m.happy-away.happy===a.mood+(seats[t]?10:0),t+' measured impact');
    setCell(s,-3,1,t);
    const overlap=calculate(s).areas;
    check(overlap.mood===a.mood&&overlap.jobs===a.jobs&&overlap.revenue===a.revenue&&overlap.seats===a.seats,t+' duplicate');
    const xp=s.xp;advance(s,1440-s.minute);
    check(s.xp-xp===(t==='library'?6:5),t+' daily XP cap');
   }
   const growth=make();
   setCell(growth,0,1,'police');setCell(growth,6,1,'home');setCell(growth,7,1,'stall');
   for(const l of [1,2,3]){
    growth.cells['0,1'].l=l;
    check(calculate(growth).areas.revenue===l-1,'Police L'+l+' effect');
   }
   const campus=make();
   for(const [x,t] of [[-2,'kinder'],[0,'school'],[2,'library']])setCell(campus,x,1,t);
   for(const x of [-2,0,2]){
    setCell(campus,x,-2,'flat');campus.cells[key(x,-2)].l=2;
   }
   const education=calculate(campus).areas;
   check(education.seats===420&&education.capacity===690&&['-2,1','0,1','2,1'].every((k,i)=>education.providers.get(k).seats===[120,250,50][i]),'School allocation order and caps');
   const town=make();
   for(const [x,t] of [[-6,'kinder'],[-4,'future_parking_lot'],[-2,'future_post_office'],[-1,'bus_stop'],[0,'police'],[1,'fire'],[3,'school'],[5,'library']])setCell(town,x,1,t);
   for(const [x,t] of [[-5,'office'],[-3,'flat'],[-1,'stall'],[0,'home'],[1,'flat'],[3,'office']])setCell(town,x,-newSize(t),t);
   town.pop=130;town.money=10000;town.minute=0;
   // Eight services with excessive utility capacity still require a tax base.
   const lean=calculate(town);
   check(lean.netIncome<0&&lean.areas.revenue<lean.spend*.1,'Services cannot erase overspending');
   town.cells['-12,1'].l=2;
   town.cells['3,-2'].l=2;
   const sim=structuredClone(town),initial=calculate(sim),xp=sim.xp,days=[];
   check(initial.support===1&&!initial.inactive.size&&initial.areas.mood===6,'Full service neighborhood');
   check(initial.areas.revenue>0&&initial.areas.revenue<=initial.earn*.1&&initial.netIncome>0,'Area income must stay modest');
   for(let day=1;day<=60;day++){
    for(let h=0;h<24;h++)advance(sim,60);
    const m=calculate(sim);
    check(sim.money>0&&m.netIncome>0&&m.areas.revenue<=m.earn*.1&&sim.xp-xp===day*6,'60-day economy day '+day);
    if([1,7,30,60].includes(day))days.push([day,sim.money,sim.pop,m.happy,m.netIncome]);
   }
   const a=initial.areas;
   const back=decodeSaveCode(encodeSaveCode(town)),restored=calculate(back);
   check(restored.earn===initial.earn&&restored.edu===initial.edu&&restored.jobs===initial.jobs&&restored.happy===initial.happy,'Restore area bonuses from v3');
   closeDialog();choose(null);paused=true;state=back;state.minute=720;changed();
   for(const lang of pub?['id','en']:['id']){
    if(pub)setLang(lang);
    const en=lang==='en',read=()=>{
     const text=$('dialog').innerText;
     if(en)check(!/\b(hunian|terjangkau|koin|hari|petak|lowongan|tempat|kepuasan|aktif|pendidikan|jangkauan|listrik|perpustakaan|bisnis|warga|polisi|kebakaran|pekerjaan|layanan|penghasilan|terisi|kapasitas|jalan|anggaran|sekolah)\b/i.test(text),'EN leak in '+panel);
     check($('dialog').scrollWidth<=$('dialog').clientWidth+1&&$('dialog').querySelector('.body').scrollWidth<=$('dialog').querySelector('.body').clientWidth+1,'Dialog overflow '+panel);
     return text;
    };
    for(const {b,range} of city.areas.providers.values()){
     const prior=JSON.stringify(camera);
     inspect(b);
     const text=read();
     check(text.includes(range+(en?' tiles':' petak'))&&text.includes(en?'Homes in range':'Hunian terjangkau'),b.t+' radius');
     closeDialog();check(JSON.stringify(camera)===prior,'Restore camera');
    }
    for(const k of ['0,-1','-1,-1']){
     inspect(state.cells[k]);const text=read();
     check(text.includes(en?'Local services':'Layanan sekitar')&&text.includes(en?'coins/day':'koin/hari')&&text.includes(en?' jobs':' lowongan'),'Lot details '+k);
     closeDialog();
    }
    openHappiness();check(read().includes(en?'Local transport':'Transportasi lokal'),'Happiness');closeDialog();
    manage();$('tax').value='10';preview();
    check(read().includes(en?'Area happiness':'Kepuasan area')&&$('finance').innerText.includes('+'+a.revenue)&&$('preview').innerText.includes('+'+a.jobs),'Manage preview');
    closeDialog();
   }
   return {lean:[lean.earn,lean.spend,lean.netIncome],days,area:[a.mood,a.jobs,a.revenue,initial.earn,a.seats]};
  },pub);
  console.log('PASS migration v1/v2/v3 + HP3, 8 services, power/water/road cuts, overlap, education, XP and UI',JSON.stringify(report));
  const snap=async(name,action)=>{
   await page.evaluate(action);
   await page.waitForTimeout(220);
   await page.screenshot({path:path.join(root,'work','priority3',name+'.png')});
  };
  const point=await page.evaluate(()=>{
   camera={x:0,y:0,zoom:1};fit();render();
   const rect=screen.getBoundingClientRect(),[x,y]=project(0,1);
   return [rect.left+x*rect.width/screen.width,rect.top+(y-12)*rect.height/screen.height];
  });
  await page.touchscreen.tap(...point);
  await page.waitForSelector('#shade.areaView .areaProvider');
  assert.equal(await page.evaluate(()=>selected?.t),'police');
  await snap('inspect-mobile',()=>{});
  await page.locator('#dialog [data-do="close"]').first().tap();
  await page.waitForSelector('#shade.areaView',{state:'detached'});
  await snap('manage',()=>{manage();$('preview').scrollIntoView({block:'center'})});
  await snap('happiness',()=>{closeDialog();openHappiness()});
  await snap('home',()=>{closeDialog();inspect(state.cells['0,-1'])});
  await page.evaluate(()=>closeDialog());
  await page.setViewportSize({width:844,height:390});
  await snap('inspect-landscape',()=>{inspect(state.cells['5,1']);render()});
  await page.evaluate(()=>closeDialog());
  for(const [width,height] of [[320,568],[568,320]]){
   await page.setViewportSize({width,height});
   await snap('compact-'+width,()=>{inspect(state.cells['1,1'])});
   assert.equal(await page.evaluate(()=>{
    const rect=$('dialog').getBoundingClientRect(),body=$('dialog').querySelector('.body');
    const ok=rect.top>=0&&rect.bottom<=innerHeight+1&&body.scrollWidth<=body.clientWidth+1;
    closeDialog();return ok;
   }),true,'Compact inspector '+width);
  }
  await page.setViewportSize({width:1280,height:720});
  await snap('inspect-desktop',()=>{inspect(state.cells['1,1']);render()});
  await snap('place',()=>{closeDialog();camera={x:0,y:0,zoom:.65};fit();choose('bus_stop');cursor=[-6,-1];render()});
  await snap('move',()=>{choose(null);inspect(state.cells['0,1']);handle('startMove');cursor=[-7,1];render()});
  await page.evaluate(()=>{choose(null);closeDialog()});
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
