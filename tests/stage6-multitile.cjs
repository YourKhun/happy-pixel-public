// Verification for Happy Pixel v6.1:
// 1. Multi-tile building footprints (1x1, 2x2, 3x3, 4x4) with green/red preview
// 2. Existing save preservation (legacy buildings stay 1x1 forever, zero deletions) + free Kantor Wali Kota offered
// 3. Kantor Wali Kota (2x2, free, protected, 4 visual tiers by city level)
// 4. Bundaran HI (3x3, Lv 3 unlock, 4500 coins, unique max 1, +8% bizRev, +120 green, multi-tile hit/inspect/reload)
// 5. Locked post-Christmas teasers (Pabrik, PLTN, Monas, Istana Presiden) visible with padlocks and unbuildable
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

  // 1. Seed a legacy v5/v6 save (tutorial done, NO hall, legacy 1x1 flat/office/clinic/school packed side-by-side!)
  await p.evaluate(()=>{
   seasonDateOverride='2026-12-24T12:00:00';
   state.tutorial='done';state.named=true;state.mayor='Salsa';state.name='Kota Pusaka';
   state.claimed=['natal-2026']; // Hide Natal gift so free Kantor Wali Kota badge is prominent
   state.cells={
    '-3,0':{x:-3,y:0,t:'road',l:1,paid:50},'-2,0':{x:-2,y:0,t:'road',l:1,paid:50},
    '-1,0':{x:-1,y:0,t:'road',l:1,paid:50},'0,0':{x:0,y:0,t:'road',l:1,paid:50},
    '1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '3,0':{x:3,y:0,t:'road',l:1,paid:50},'4,0':{x:4,y:0,t:'road',l:1,paid:50},
    // Legacy 1x1 buildings without `w` property (must stay 1x1 forever!)
    '0,1':{x:0,y:1,t:'flat',l:1,paid:1200},
    '1,1':{x:1,y:1,t:'office',l:1,paid:1500},
    '2,1':{x:2,y:1,t:'clinic',l:1,paid:1100},
    '3,1':{x:3,y:1,t:'school',l:1,paid:1250},
    '-1,1':{x:-1,y:1,t:'shop',l:2,paid:840},
    '-2,1':{x:-2,y:1,t:'cafe',l:2,paid:1190},
    '0,-1':{x:0,y:-1,t:'power',l:2,paid:1610},
    '1,-1':{x:1,y:-1,t:'water',l:2,paid:1487},
    '-1,-1':{x:-1,y:-1,t:'xmas_tree',l:1,paid:0}
   };
   state.pop=120;state.money=9000;state.xp=150; // Level 2 (Bundaran HI still locked!)
   state.minute=660;
   closeDialog();paused=true;changed();goHome();
  });
  await p.waitForFunction(()=>savePending===0);

  // Reload to verify validate() accepts legacy packed 1x1 buildings with ZERO deletions!
  await p.reload();
  await waitReady(p);
  const legacyCheck=await p.evaluate(()=>{
   return {
    count:Object.keys(state.cells).length,
    flatW:cellSize(state.cells['0,1']),
    officeW:cellSize(state.cells['1,1']),
    clinicW:cellSize(state.cells['2,1']),
    schoolW:cellSize(state.cells['3,1']),
    newFlatW:newSize('flat'),
    newHiW:newSize('bundaran_hi'),
    newIstanaW:newSize('istana_presiden'),
    v1:city.v1,
    hall:city.hall,
    eventLabel:document.getElementById('eventBtn').textContent,
    eventDo:document.getElementById('eventBtn').dataset.do
   };
  });
  assert.deepEqual(legacyCheck,{
   count:17,flatW:1,officeW:1,clinicW:1,schoolW:1,
   newFlatW:2,newHiW:3,newIstanaW:4,v1:false,hall:false,
   eventLabel:'Kantor Wali Kota · Gratis!',eventDo:'placeHall'
  });
  console.log('PASS: Old save preserved 100% (1x1 sizes untouched, zero deletions) + free Kantor Wali Kota badge shown');

  // 2. Check footprintPreview green/red logic (all green, partial red over river, partial red over existing building)
  const previewCheck=await p.evaluate(()=>{
   const okHall=footprintPreview(state,city,-3,-2,'hall'); // covers (-3,-2),(-2,-2),(-3,-1),(-2,-1) - all empty & touches road!
   const partialHall=footprintPreview(state,city,-2,-2,'hall'); // (-1,-1) has xmas_tree!
   const riverHall=footprintPreview(state,city,-3,-4,'hall'); // y=-4 is river!
   const lockedHi=footprintPreview(state,city,-3,1,'bundaran_hi'); // Lv 2 < 3 -> all false
   return {
    okAllTrue:okHall.length===4&&okHall.every(c=>c.ok),
    partialMixed:partialHall.length===4&&partialHall.filter(c=>c.ok).length===3&&partialHall.filter(c=>!c.ok).length===1,
    riverMixed:riverHall.length===4&&riverHall.some(c=>!c.ok)&&riverHall.some(c=>c.ok),
    lockedAllFalse:lockedHi.length===9&&lockedHi.every(c=>!c.ok)
   };
  });
  assert.deepEqual(previewCheck,{okAllTrue:true,partialMixed:true,riverMixed:true,lockedAllFalse:true});

  // Trigger free Kantor Wali Kota via #eventBtn, preview partial red/green on (-2,-2), screenshot, then place at (-3,-2)!
  await tap('placeHall');
  await p.evaluate(()=>{cursor=[-2,-2];render()});
  await p.waitForTimeout(160);
  await p.screenshot({path:'work/v61-hall-preview.png'});
  await p.evaluate(()=>{cursor=null});
  await tapTile(-3,-2);
  await tap('confirmBuild');
  await p.waitForFunction(()=>savePending===0);

  const hallPlaced=await p.evaluate(()=>({
   cell:state.cells['-3,-2'],
   money:state.money,
   occCount:[[-3,-2],[-2,-2],[-3,-1],[-2,-1]].filter(([x,y])=>city.occ.get(key(x,y))?.t==='hall').length,
   demolishMsg:reason(state,city,-2,-1,'clear'),
   v1:city.v1,
   eventHidden:document.getElementById('eventBtn').hidden
  }));
  assert.equal(hallPlaced.cell.t,'hall');
  assert.equal(hallPlaced.cell.w,2);
  assert.equal(hallPlaced.money,9000,'Kantor Wali Kota must be free (0 coins)');
  assert.equal(hallPlaced.occCount,4,'2x2 hall must occupy 4 cells in occ');
  assert.equal(hallPlaced.demolishMsg,'Kantor Wali Kota dilindungi');
  assert.equal(hallPlaced.v1,false,'Placing new 2x2 hall must NOT trigger V1 dense forest mode');
  assert.equal(hallPlaced.eventHidden,true,'Free Hall badge hides after placement');

  // Inspect Kantor Wali Kota by tapping a non-anchor cell (-2,-1)!
  await tapTile(-2,-1);
  await p.waitForTimeout(120);
  assert.match(await p.locator('#dialog').textContent(),/TINGKAT BALAI 1 \/ 4 · UKURAN 2×2/);
  await tap('close');

  // Place a NEW clinic (must be 2x2 while old clinic at 2,1 stays 1x1!)
  await tap('group-Layanan');
  // Verify locked PLTN is shown in Layanan tray with padlock, while hall is hidden now
  const layananItems=await p.evaluate(()=>[...document.querySelectorAll('#build .item')].map(el=>({do:el.dataset.do,locked:el.classList.contains('locked'),text:el.textContent})));
  assert(!layananItems.some(i=>i.do==='tool-hall'),'Hall hides from Layanan once placed');
  assert(layananItems.some(i=>i.do==='tool-pltn'&&i.locked),'PLTN must appear locked in Layanan');
  await tap('tool-clinic');
  await tapTile(2,-2); // covers (2,-2),(3,-2),(2,-1),(3,-1) -> touches road (2,0)&(3,0)
  await tap('confirmBuild');
  await tap('cancel');
  const clinics=await p.evaluate(()=>({oldW:cellSize(state.cells['2,1']),newW:cellSize(state.cells['2,-2'])}));
  assert.deepEqual(clinics,{oldW:1,newW:2},'Old clinic stays 1x1 while new clinic is 2x2');
  console.log('PASS: 2x2 Kantor Wali Kota free/protected + new 2x2 clinic coexists with legacy 1x1 clinic');

  // 3. Verify Bundaran HI locked at Lv 2, then unlock at Lv 3, verify +8% bizRev & +120 green & 3x3 multi-tile hit/reload!
  await tap('group-Taman');
  const tamanLv2=await p.evaluate(()=>[...document.querySelectorAll('#build .item')].map(el=>({do:el.dataset.do,locked:el.classList.contains('locked'),text:el.textContent})));
  assert(tamanLv2.some(i=>i.do==='tool-bundaran_hi'&&i.locked),'Bundaran HI locked at Lv 2');
  assert(tamanLv2.some(i=>i.do==='tool-monas'&&i.locked),'Monas locked teaser visible');
  assert(tamanLv2.some(i=>i.do==='tool-istana_presiden'&&i.locked),'Istana Presiden locked teaser visible');
  await p.screenshot({path:'work/v61-locked-menu.png'});
  // Tap locked Monas -> friendly toast, does not enter build mode for monas
  await tap('tool-monas');
  assert.match(await p.textContent('#toast'),/segera hadir/i);
  await tap('cancel');

  // Also verify Bisnis tray shows locked Pabrik (factory_s)
  await tap('group-Bisnis');
  const bisnisItems=await p.evaluate(()=>[...document.querySelectorAll('#build .item')].map(el=>({do:el.dataset.do,locked:el.classList.contains('locked')})));
  assert(bisnisItems.some(i=>i.do==='tool-factory_s'&&i.locked),'Pabrik locked teaser visible in Bisnis');
  await tap('cancel');

  // Level up to Level 3 (xp=210) -> Bundaran HI unlocks!
  const beforeHi=await p.evaluate(()=>{
   state.xp=210;changed();
   return {level:city.level,bizRev:city.bizRev,green:city.green,hiBonus:city.hiBonus,hallTier:hallTier(city.level)};
  });
  assert.equal(beforeHi.level,3);
  assert.equal(beforeHi.hallTier,2,'Hall visual tier evolves to 2 at Level 3');
  assert.equal(beforeHi.hiBonus,false);

  // Place Bundaran HI (3x3) at (-5, 1): covers x=-5..-3, y=1..3; (-3,1) touches road (-3,0)!
  await tap('group-Taman');
  await tap('tool-bundaran_hi');
  await p.evaluate(()=>{[camera.x,camera.y]=coords(-4,2);render()});
  await p.waitForTimeout(100);
  await tapTile(-5,1);
  await tap('confirmBuild');
  await tap('cancel');
  await p.waitForFunction(()=>savePending===0);

  const afterHi=await p.evaluate(()=>({
   cell:state.cells['-5,1'],
   money:state.money,
   green:city.green,
   bizRev:city.bizRev,
   hiBonus:city.hiBonus,
   occ9:[-5,-4,-3].flatMap(x=>[1,2,3].map(y=>city.occ.get(key(x,y))?.t==='bundaran_hi')).every(Boolean),
   dupMsg:reason(state,city,5,1,'bundaran_hi')
  }));
  assert.equal(afterHi.cell.t,'bundaran_hi');
  assert.equal(afterHi.cell.w,3);
  assert.equal(afterHi.green,beforeHi.green+120,'Bundaran HI must add +120 green');
  assert.equal(afterHi.hiBonus,true);
  assert(afterHi.bizRev>beforeHi.bizRev,'Bundaran HI must boost bizRev by +8%');
  assert.equal(afterHi.occ9,true,'Bundaran HI occupies all 9 cells in occ');
  assert.equal(afterHi.dupMsg,'Bundaran HI hanya bisa dipasang satu di kota');

  // Check Kelola APBD mentions HI +8%
  await tap('manage');
  assert.match(await p.locator('#dialog').textContent(),/HI \+8%/);
  await tap('close');

  // Tap bottom-right non-anchor tile (-3, 3) of Bundaran HI -> opens Bundaran HI inspect dialog!
  await tapTile(-3,3);
  await p.waitForTimeout(120);
  assert.match(await p.locator('#dialog').textContent(),/Bundaran HI/);
  assert.match(await p.locator('#dialog').textContent(),/UKURAN 3×3/);
  await tap('close');

  // Verify Kantor Wali Kota evolves all 4 tiers (Lv 1, 3, 6, 10) & screenshot Tier 4 + Bundaran HI!
  const tiers=await p.evaluate(()=>{
   const out=[hallTier(1),hallTier(3),hallTier(6),hallTier(10)];
   state.xp=950;changed(); // Level 10 -> Tier 4 golden palace hall!
   [camera.x,camera.y]=coords(-2,0);camera.zoom=.82;fit();render();
   return {out,lv:city.level,tier:hallTier(city.level)};
  });
  assert.deepEqual(tiers,{out:[1,2,3,4],lv:10,tier:4});
  await p.waitForTimeout(180);
  await p.screenshot({path:'work/v61-bundaran-hi.png'});

  // Reload to verify multi-tile w=2 and w=3 persist cleanly through validate()!
  await p.reload();
  await waitReady(p);
  const reloaded=await p.evaluate(()=>({
   hallW:state.cells['-3,-2']?.w,
   clinicNewW:state.cells['2,-2']?.w,
   clinicOldW:cellSize(state.cells['2,1']),
   hiW:state.cells['-5,1']?.w,
   hiBonus:city.hiBonus
  }));
  assert.deepEqual(reloaded,{hallW:2,clinicNewW:2,clinicOldW:1,hiW:3,hiBonus:true});

  // Security check: validate() rejects locked teasers & overlapping multi-tile footprints
  const sec=await p.evaluate(()=>{
   let rejectedLocked=false,rejectedOverlap=false;
   try{validate({...state,cells:{'0,0':{x:0,y:0,t:'monas',l:1,w:3}}})}catch{rejectedLocked=true}
   try{validate({...state,cells:{'0,0':{x:0,y:0,t:'hall',l:1,w:2},'1,1':{x:1,y:1,t:'home',l:1}}})}catch{rejectedOverlap=true}
   return {rejectedLocked,rejectedOverlap};
  });
  assert.deepEqual(sec,{rejectedLocked:true,rejectedOverlap:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: Bundaran HI (3x3, Lv3, +8% biz, +120 green), 4-tier Hall, locked teasers, reload, & validation');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
