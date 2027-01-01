// Exhaustive English-default audit for Happy Pixel Public v1:
// Verifies interactive loading screen + ZERO Indonesian leaks across EVERY building review dialog,
// tutorial step, Quests, Mail, Manage, Happiness, Settings, Christmas, New Year, Move, Remove, & Offline Coins!
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {openTestGame}=require('./loopback.cjs');

fs.mkdirSync('work',{recursive:true});

const FORBIDDEN_ID=/\b(PLTB|Klinik|Rumah|Apartemen|Toko roti|Perkantoran|Menara air|Sekolah|Taman|Air mancur|Kantor Wali Kota|Bundaran HI|Pohon Natal|Bangun|Bongkar|Pindah|Batal|Tutup|Saldo|ruas jalan|koin|Seberang|terkunci|Wali Kota|Selamat Natal|Selamat Tahun Baru|Misi|Surat|Kelola|Pengaturan|Menyiram)\b/;

function assertNoID(label,text){
 const m=FORBIDDEN_ID.exec(text||'');
 assert.equal(m,null,'Indonesian word leaked in ['+label+']: '+(m?m[0]:'')+' -> '+String(text).slice(0,220));
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));

  // Keep the 2.4 second intro interactive even under heavy CI load. Advance
  // its actual animation frames and send real clicks before returning to wall time.
  const now=Date.now();
  await p.clock.install({time:new Date(now)});
  await p.clock.pauseAt(new Date(now+30000));
  await openTestGame(p);

  // 1. Verify lively interactive loading screen in English & tap-to-cheer!
  await p.waitForSelector('#hpLoading',{timeout:4000});
  await p.clock.runFor(350);
  const loadTip=await p.locator('#hpLoadTip').textContent();
  const loadHintBefore=await p.locator('#hpLoadHint').textContent();
  assertNoID('loading tip',loadTip);
  assert.match(loadHintBefore,/Tap the house/i);
  await p.locator('#hpLoading canvas').click();
  await p.clock.runFor(120);
  await p.locator('#hpLoading canvas').click();
  await p.clock.runFor(120);
  assert.match(await p.locator('#hpLoadHint').textContent(),/Yay! ×2/);
  await p.screenshot({path:'work/public-loading-v2.png'});

  await p.clock.resume();
  // Wait for loading to complete -> Home Screen appears
  await p.waitForFunction(()=>!document.getElementById('hpLoading'),null,{timeout:7000});
  await p.waitForTimeout(200);
  assertNoID('Home Screen',await p.locator('#homeScreen').textContent());

  // 2. Start Game -> Intro -> Tutorial Step 1 (Road) -> Build 4 road tiles?
  await p.locator('#homePlay').click();
  await p.waitForTimeout(260);
  assertNoID('Intro dialog',await p.locator('#dialog').textContent());
  await p.locator('#introMayor').fill('Alex');
  await p.locator('#introCity').fill('Sunny Bay');
  await p.locator('[data-do="guideIntro"]').click();
  assertNoID('Tutorial step 1',await p.locator('#dialog').textContent());
  await p.locator('[data-do="guideNext"]').click();
  const roadReview=await p.locator('#dialog').textContent();
  assert.match(roadReview,/Build 4 road tiles\?/);
  assertNoID('Road build review',roadReview);
  await p.locator('[data-do="confirmBuild"]').click();

  // Tutorial step 2 (City Hall)
  assertNoID('Tutorial step 2 (City Hall)',await p.locator('#dialog').textContent());
  assert.match(await p.locator('#dialogTitle').textContent(),/City Hall/);
  await p.evaluate(()=>{
   state.tutorial='done';state.money=50000;state.xp=400;state.quest=9;
   state.cells={'0,0':{x:0,y:0,t:'road',l:1,paid:50},'1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50}};
   closeDialog();changed();
  });

  // 3. Test EVERY single building review dialog (specifically power -> Wind Turbine, clinic -> Clinic, etc.)!
  const expectedNames={
   home:'House',flat:'Apartment',shop:'Bakery',cafe:'Cafe',office:'Office',
   power:'Wind Turbine',water:'Water Tower',clinic:'Clinic',school:'School',
   park:'Park',fountain:'Fountain',love:'Heart Park',hall:'City Hall',bundaran_hi:'HI Roundabout'
  };
  for(const [tool,enName] of Object.entries(expectedNames)){
   const txt=await p.evaluate(t=>{
    closeDialog();buildPrompt([[0,1]],t);
    return document.getElementById('dialog').textContent;
   },tool);
   assert.match(txt,new RegExp('Build '+enName+'\\?'),'Wrong English review heading for '+tool+': '+txt);
   assertNoID('Build review '+tool,txt);
  }
  await p.evaluate(()=>closeDialog());
  console.log('PASS: All 14 building Build review dialogs are 100% English (Wind Turbine, Clinic, House, etc.)');

  // 4. Test Move review, Remove review, Inspect, Quests, Mail, Manage, Happiness, Settings, Christmas, New Year, Offline!
  await p.evaluate(()=>{
   state.cells['0,1']={x:0,y:1,t:'power',l:1,paid:920};
   state.cells['1,1']={x:1,y:1,t:'home',l:1,paid:350};
   state.pop=18;changed();
  });

  const checks=[
   ['Move review',()=>{closeDialog();movePrompt(state.cells['0,1'],[2,1]);}],
   ['Remove review',()=>{closeDialog();removePrompt(state.cells['0,1']);}],
   ['Inspect Wind Turbine',()=>{closeDialog();inspect(state.cells['0,1']);}],
   ['Inspect House',()=>{closeDialog();inspect(state.cells['1,1']);}],
   ['Quests',()=>{closeDialog();openMission();}],
   ['Mail',()=>{closeDialog();openMail();}],
   ['Manage',()=>{closeDialog();manage();}],
   ['Happiness',()=>{closeDialog();openHappiness();}],
   ['Settings',()=>{closeDialog();settings();}],
   ['Christmas Event',()=>{closeDialog();seasonDateOverride='2026-12-25T12:00:00';openChristmasEvent();}],
   ['New Year Event',()=>{closeDialog();seasonDateOverride='2027-01-01T12:00:00';openNewYearEvent();}],
   ['Offline Coins',()=>{closeDialog();state.offlineReward={coins:250,minutes:75};openOfflineReward();}]
  ];
  for(const [label,fn] of checks){
   await p.evaluate(fn);
   const txt=await p.locator('#dialog').textContent();
   assertNoID(label,txt);
  }

  // Verify north lock toast is English
  const lockMsg=await p.evaluate(()=>northLockMsg());
  assertNoID('North lock toast',lockMsg);
  assert.match(lockMsg,/Across the river is still locked/);

  assert.deepEqual(errors,[]);
  console.log('PASS: ALL 12 dialogs + all 14 buildings + loading screen + Home Screen have ZERO Indonesian leaks!');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
