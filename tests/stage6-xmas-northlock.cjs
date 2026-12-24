// Verification for Happy Pixel v6.2:
// 1. Pohon Natal removed from normal Taman build menu (strictly annual event/letter gift, never buyable)
// 2. Claimed per year in state.christmasTree[YYYY], 1x per year, anti clock-cheat (no duplicate / no backdate re-claim)
// 3. Old save containing an existing xmas_tree auto-migrates to year 2026 + christmasTree['2026'] = true
// 4. Free move (0 coins), 0 upkeep, 0 coins produced, mandatory checkbox confirmation before demolish
// 5. Year 2027 awards a 2nd tree with its own year plaque while 2026 tree stays intact
// 6. Across-the-river land (y <= -6) locked for normal cities (blocks build/road/move, red preview, toast), V1 unaffected
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

fs.mkdirSync('work',{recursive:true});

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(150);
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});
  const tapTile=async(i,j)=>{
   const pt=await p.evaluate(([i,j])=>{
    const [x,y]=project(i,j);
    return [Math.round(x*innerWidth/screen.width),Math.round(y*innerHeight/screen.height)];
   },[i,j]);
   await p.touchscreen.tap(...pt);
  };

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // 1. Seed a city on Dec 25, 2026 with NO christmasTree yet, plus an old-save migration check
  const mig=await p.evaluate(()=>{
   const oldSave={
    ...fresh({name:'Kota Lama',mayor:'Salsa'}),
    tutorial:'done',named:true,
    cells:{
     '0,0':{x:0,y:0,t:'road',l:1,paid:50},
     '1,0':{x:1,y:0,t:'xmas_tree',l:1,paid:0} // legacy tree with NO year & NO christmasTree map!
    }
   };
   const v=validate(oldSave);
   let dupYearRejected=false;
   try{validate({...v,cells:{...v.cells,'2,0':{x:2,y:0,t:'xmas_tree',l:1,year:2026}}})}catch{dupYearRejected=true}
   return {
    inMenu:groups.Taman.includes('xmas_tree'),
    migratedYear:v.cells['1,0'].year,
    migratedClaim:v.christmasTree['2026'],
    migratedLedger:v.claimed.includes('natal-2026'),
    dupYearRejected
   };
  });
  assert.deepEqual(mig,{inMenu:false,migratedYear:2026,migratedClaim:true,migratedLedger:true,dupYearRejected:true});
  console.log('PASS: xmas_tree excluded from Taman menu; old save auto-migrates tree -> year 2026 + claimed');

  // Set up clean city on Dec 25, 2026 to claim from surat-natal-2026!
  await p.evaluate(()=>{
   seasonDateOverride='2026-12-25T10:00:00';
   state.tutorial='done';state.named=true;state.mayor='Salsa';state.name='Kota Kenangan';
   state.claimed=[];state.christmasTree={};
   state.cells={
    '-2,0':{x:-2,y:0,t:'road',l:1,paid:50},'-1,0':{x:-1,y:0,t:'road',l:1,paid:50},
    '0,0':{x:0,y:0,t:'road',l:1,paid:50},'1,0':{x:1,y:0,t:'road',l:1,paid:50},
    '2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '-1,1':{x:-1,y:1,t:'home',l:1,paid:350},'0,1':{x:0,y:1,t:'home',l:1,paid:350},
    '-2,-2':{x:-2,y:-2,t:'hall',l:1,w:2,paid:0}
   };
   state.pop=36;state.money=2000;state.minute=600;
   closeDialog();paused=true;changed();[camera.x,camera.y]=coords(0,-2);render();
  });

  // Verify Taman menu UI truly has no xmas_tree button
  await tap('group-Taman');
  assert.equal(await p.locator('[data-do="tool-xmas_tree"]').count(),0,'xmas_tree must never appear in Taman menu');
  await tap('cancel');

  // 2. Claim 2026 Christmas Tree from the Surat Natal letter!
  await tap('mail');
  await p.locator('[data-do="letter-surat-natal-2026"]').tap();
  assert.match(await p.locator('#dialog').textContent(),/Ambil hadiah & Pohon Natal 2026/);
  await tap('claimNatal');
  await p.waitForFunction(()=>savePending===0);

  const afterClaim26=await p.evaluate(()=>({
   money:state.money,
   ct:state.christmasTree,
   pending:pendingTreeYear(state),
   hasTapRate:!!tapRates.xmas_tree,
   moveFee:moveCost({t:'xmas_tree',l:1,year:2026})
  }));
  assert.equal(afterClaim26.money,2500);
  assert.equal(afterClaim26.ct['2026'],true);
  assert.equal(afterClaim26.pending,2026);
  assert.equal(afterClaim26.hasTapRate,false,'xmas_tree must not generate tap coins');
  assert.equal(afterClaim26.moveFee,0,'xmas_tree must move for free');

  // Attempting to forge/re-claim 2026 or future 2027 in 2026 does nothing
  await p.evaluate(()=>{claimChristmasGift(2026);claimChristmasGift(2027)});
  assert.equal(await p.evaluate(()=>state.money),2500,'Duplicate/forged claim blocked');

  // Place 2026 tree at (0, -1)
  await tap('placeXmasTree');
  await tapTile(0,-1);
  await tap('confirmBuild');
  assert.equal(await p.evaluate(()=>state.cells['0,-1']?.year),2026);
  assert.equal(await p.evaluate(()=>state.money),2500);
  assert.equal(await p.evaluate(()=>pendingTreeYear(state)),null);
  assert.equal(await p.evaluate(()=>reason(state,city,1,-1,'xmas_tree')),'Pohon Natal hanya didapat 1× per tahun dari event atau surat Natal');
  console.log('PASS: 2026 tree claimed via surat-natal-2026, anti-duplicate, 0 upkeep/coins, free move, year plaque 2026');

  // 3. Verify keepsake demolish guard: button disabled until #confirmKeepsake checked!
  await tapTile(0,-1);
  assert.match(await p.locator('#dialog').textContent(),/KENANGAN NATAL 2026/);
  await tap('remove');
  const guardBefore=await p.evaluate(()=>{
   const rb=document.querySelector('[data-do="confirmRemove"]');
   return {disabled:rb.disabled,hasCheck:!!document.getElementById('confirmKeepsake')};
  });
  assert.deepEqual(guardBefore,{disabled:true,hasCheck:true},'Demolish button must start disabled for xmas_tree');
  // Even calling confirmWork directly must refuse without checked box!
  await p.evaluate(()=>confirmWork('confirmRemove'));
  assert.equal(await p.evaluate(()=>state.cells['0,-1']?.t),'xmas_tree','Unchecked confirmWork must refuse deletion');
  // Check checkbox -> button enables, then Cancel to keep the tree!
  await p.locator('#confirmKeepsake').check();
  assert.equal(await p.evaluate(()=>document.querySelector('[data-do="confirmRemove"]').disabled),false);
  await tap('close');
  assert.equal(await p.evaluate(()=>state.cells['0,-1']?.t),'xmas_tree');
  console.log('PASS: Keepsake demolish guard disables button until checkbox is checked');

  // 4. Advance to Dec 25, 2027 -> award a SECOND tree (year 2027) while keeping 2026 tree!
  await p.evaluate(()=>{seasonDateOverride='2027-12-25T10:00:00';hud();render()});
  assert.equal(await p.evaluate(()=>activeEvent()?.year),2027);
  await tap('natal');
  await tap('claimNatal');
  await tap('placeXmasTree');
  await tapTile(1,-1);
  await tap('confirmBuild');
  const bothTrees=await p.evaluate(()=>({
   y26:state.cells['0,-1']?.year,
   y27:state.cells['1,-1']?.year,
   ct:state.christmasTree,
   money:state.money
  }));
  assert.deepEqual(bothTrees,{y26:2026,y27:2027,ct:{'2026':true,'2027':true},money:3000});

  // Backdate phone clock to Dec 25, 2026 -> still blocked because christmasTree['2026'] is true!
  await p.evaluate(()=>{seasonDateOverride='2026-12-25T10:00:00';claimChristmasGift();closeDialog()});
  assert.equal(await p.evaluate(()=>state.money),3000,'Backdating clock must not re-claim 2026 gift');
  console.log('PASS: 2027 awards 2nd tree with its own plaque; 2026 stays intact & cannot be re-claimed');

  // 5. Verify across-the-river land (y <= -6) is locked for normal cities, unlocked for V1 saves!
  const northCheck=await p.evaluate(()=>{
   const rRoad=reason(state,city,0,-6,'road');
   const rHome=reason(state,city,0,-6,'home');
   const rMove=moveReason(state,city,state.cells['-1,1'],0,-6);
   const pv=footprintPreview(state,city,0,-6,'hall');
   // V1 save must stay unlocked!
   const v1={...fresh(),cells:{'0,0':{x:0,y:0,t:'hall',l:1},'0,-6':{x:0,y:-6,t:'road',l:1}}};
   const v1Locked=lockedLand(0,-6,v1);
   return {rRoad,rHome,rMove,allRed:pv.every(c=>!c.ok),v1Locked};
  });
  assert.match(northCheck.rRoad,/terkunci/i);
  assert.match(northCheck.rHome,/terkunci/i);
  assert.match(northCheck.rMove,/terkunci/i);
  assert.equal(northCheck.allRed,true,'North bank preview must be all red');
  assert.equal(northCheck.v1Locked,false,'V1 saves must keep north bank unlocked');

  // Tap locked north bank tile (with no tool active) -> friendly locked toast!
  await p.evaluate(()=>{choose(null);[camera.x,camera.y]=coords(0,-7);render()});
  await p.waitForTimeout(140);
  await tapTile(0,-7);
  assert.match(await p.textContent('#toast'),/terkunci.*update berikutnya/i);
  await p.evaluate(()=>{[camera.x,camera.y]=coords(0,-4);render()});
  await p.waitForTimeout(150);
  await p.screenshot({path:'work/v62-trees-and-lock.png'});

  assert.deepEqual(errors,[]);
  console.log('PASS: North bank (y <= -6) locked with signboard, red preview, toast; V1 unaffected');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
