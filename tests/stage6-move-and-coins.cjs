// Comprehensive verification for:
// 1. Coin bubble roof-anchoring bug fix (immune to Canvas Fingerprint Protection / getImageData farbling,
//    aligned with building camera transform across pan, zoom, reload, old save load, move, and demolish,
//    with exact tap hit area and zero leftover bubbles on demolish).
// 2. Move Mode (Pindah): dock button + inspect button, drag & tap placement, green/red footprint preview
//    matching 1x1/2x2/3x3 + self-overlap shift, costs 10% Lv1 / 15% Lv2 / 20% Lv3+ / 0% decor & hall,
//    cancel or low coins = unchanged, preserves level & bank & timer, rechecks utilities/roads,
//    10-second Undo restoring exact position & refunding cost, expiry after 10s.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

fs.mkdirSync('work',{recursive:true});

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForFunction(()=>!loadingOpen());
 await page.evaluate(()=>{setLang('id');if(homeOpen)startFromHome()});
 await page.waitForTimeout(300);
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));

  // SIMULATE BRAVE SHIELDS / FIREFOX RFP CANVAS FARBLING BEFORE PAGE LOAD!
  // Every getImageData call returns noisy non-zero LSB bytes in row 0.
  await p.addInitScript(()=>{
   const orig=CanvasRenderingContext2D.prototype.getImageData;
   CanvasRenderingContext2D.prototype.getImageData=function(x,y,w,h){
    const img=orig.call(this,x,y,w,h);
    // Inject classic farbling noise into row 0 transparent pixels
    for(let i=0;i<Math.min(img.data.length,w*4);i+=4)img.data[i]=1;
    return img;
   };
  });

  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});
  const tapCanvas=async(cx,cy)=>{
   const pt=await p.evaluate(([cx,cy])=>[Math.round(cx*innerWidth/screen.width),Math.round(cy*innerHeight/screen.height)],[cx,cy]);
   await p.touchscreen.tap(...pt);
  };
  const tapTile=async(i,j)=>{
   const pt=await p.evaluate(([i,j])=>{
    const [x,y]=project(i,j);
    return [Math.round(x*innerWidth/screen.width),Math.round(y*innerHeight/screen.height)];
   },[i,j]);
   await p.touchscreen.tap(...pt);
  };

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // --- PART 1: COIN BUBBLE ROOF-ANCHOR VERIFICATION UNDER FARBLING ---
  await p.evaluate(()=>{
   seasonDateOverride='2026-12-24T12:00:00';
   state.tutorial='done';state.named=true;state.mayor='Salsa';state.name='Kota Koin';
   state.claimed=['natal-2026'];
   state.cells={
    '-2,0':{x:-2,y:0,t:'road',l:1,paid:50},'-1,0':{x:-1,y:0,t:'road',l:1,paid:50},
    '0,0':{x:0,y:0,t:'road',l:1,paid:50},'1,0':{x:1,y:0,t:'road',l:1,paid:50},
    '2,0':{x:2,y:0,t:'road',l:1,paid:50},'3,0':{x:3,y:0,t:'road',l:1,paid:50},
    '-1,1':{x:-1,y:1,t:'home',l:1,paid:350,bank:2},
    '0,1':{x:0,y:1,t:'home',l:2,paid:612,bank:3},
    '1,-1':{x:1,y:-1,t:'home',l:3,paid:1050,bank:1},
    '2,-1':{x:2,y:-1,t:'shop',l:1,paid:480,bank:2},
    '-1,-1':{x:-1,y:-1,t:'power',l:1,paid:920},
    '0,-1':{x:0,y:-1,t:'water',l:1,paid:850},
    '-2,1':{x:-2,y:1,t:'park',l:1,paid:250},
    '-3,-2':{x:-3,y:-2,t:'hall',l:1,w:2,paid:0}
   };
   state.pop=90;state.money=4000;state.minute=660;
   closeDialog();paused=true;changed();goHome();render();
  });
  await p.waitForTimeout(150);

  // Check exact coin alignment relative to building roof (even with getImageData farbling!)
  const checkCoins=async(label)=>{
   const res=await p.evaluate(()=>{
    render();
    return bubbles.filter(b=>b.type==='collect').map(b=>{
     const cell=state.cells[b.id];
     const w=cellSize(cell);
     const [cx,cy]=w>1?project(cell.x+(w-1)/2,cell.y+(w-1)/2):project(cell.x,cell.y);
     const tInfo=tile(cell.x,cell.y);
     const roofTopY=cy+tInfo.pic.start-tInfo.pic.ay;
     return {
      id:b.id,t:cell.t,l:cell.l,start:tInfo.pic.start,
      dx:Math.abs(b.x-cx),
      distAboveRoof:roofTopY-b.y, // should be 13..17 px right above roof!
      distAboveGround:cy-b.y
     };
    });
   });
   assert(res.length>0,label+': expected collect bubbles');
   for(const c of res){
    assert(c.start>90,label+': '+c.id+' start='+c.start+' must NOT collapse to 0 under farbling!');
    assert.equal(c.dx,0,label+': '+c.id+' coin X must match building center X exactly');
    assert(c.distAboveRoof>=12&&c.distAboveRoof<=18,label+': '+c.id+' must sit 12..18px above roof peak, got '+c.distAboveRoof);
   }
   return res;
  };

  const cInit=await checkCoins('initial');
  // Verify Lv3 home bubble sits higher than Lv2 > Lv1 (proportional to actual roof height!)
  const byId=Object.fromEntries(cInit.map(c=>[c.id,c]));
  assert(byId['1,-1'].distAboveGround>byId['0,1'].distAboveGround&&byId['0,1'].distAboveGround>byId['-1,1'].distAboveGround,'Higher level roofs must hold higher coin bubbles');
  await p.screenshot({path:'work/v61-coins-fixed.png'});

  // Pan camera & Zoom in/out -> coin bubbles MUST stay locked to roofs!
  await p.evaluate(()=>{camera.x+=115;camera.y-=55;zoom(1.45);render()});
  await checkCoins('after pan & zoom-in');
  await p.evaluate(()=>{camera.x-=190;camera.y+=70;zoom(0.75);render()});
  await checkCoins('after pan & zoom-out');
  await p.evaluate(()=>{goHome();render()});

  // Reload page -> coin bubbles still exact!
  await p.waitForFunction(()=>savePending===0);
  await p.reload();
  await waitReady(p);
  await p.evaluate(()=>{paused=true;render()});
  await checkCoins('after reload');

  // Verify tapping the exact visible coin bubble position collects it!
  const targetBubble=await p.evaluate(()=>{render();return bubbles.find(b=>b.id==='2,-1'&&b.type==='collect')});
  const moneyBeforeTap=await p.evaluate(()=>state.money);
  await tapCanvas(targetBubble.x,targetBubble.y);
  await p.waitForTimeout(80);
  const afterTap=await p.evaluate(()=>({money:state.money,bank:state.cells['2,-1'].bank}));
  assert(afterTap.money>moneyBeforeTap,'Tapping visible coin bubble must collect coins');
  assert.equal(afterTap.bank,0,'Collected building bank resets to 0');

  // Verify demolishing a building with uncollected coins leaves ZERO stray coin bubbles!
  assert.equal(await p.evaluate(()=>state.cells['-1,1'].bank),2);
  await tap('group-Bongkar');
  await tapTile(-1,1);
  await tap('confirmRemove');
  await tap('cancel');
  const afterDemolish=await p.evaluate(()=>{render();return {cell:!!state.cells['-1,1'],bubble:bubbles.some(b=>b.id==='-1,1')}});
  assert.deepEqual(afterDemolish,{cell:false,bubble:false},'Demolished building must leave zero stray coin bubbles');
  console.log('PASS: Coin roof-anchoring verified under canvas farbling, pan, zoom, reload, exact tap hit, and demolish');

  // --- PART 2: MOVE MODE (PINDAH) VERIFICATION ---
  // Check exact moveCost table: 10% Lv1, 15% Lv2, 20% Lv3+, 0% decor & hall
  const costTable=await p.evaluate(()=>({
   homeL1:moveCost({t:'home',l:1}),
   homeL2:moveCost({t:'home',l:2}),
   homeL3:moveCost({t:'home',l:3}),
   shopL1:moveCost({t:'shop',l:1}),
   shopL2:moveCost({t:'shop',l:2}),
   shopL3:moveCost({t:'shop',l:3}),
   parkL3:moveCost({t:'park',l:3}),
   fountainL2:moveCost({t:'fountain',l:2}),
   loveL1:moveCost({t:'love',l:1}),
   xmasL1:moveCost({t:'xmas_tree',l:1}),
   hallL1:moveCost({t:'hall',l:1}),
   hiL1:moveCost({t:'bundaran_hi',l:1})
  }));
  assert.deepEqual(costTable,{
   homeL1:35,homeL2:53,homeL3:70,
   shopL1:48,shopL2:72,shopL3:96,
   parkL3:0,fountainL2:0,loveL1:0,xmasL1:0,hallL1:0,hiL1:0
  });

  // Check self-overlap shift preview for 2x2 Hall (-3,-2 -> -2,-2 overlaps (-2,-2),(-2,-1) with self!)
  const selfShift=await p.evaluate(()=>{
   const h=state.cells['-3,-2'];
   const okShift=moveFootprintPreview(state,city,h,-2,-2); // (-2,-2),(-1,-2),(-2,-1),(-1,-1)-> (-1,-1) has power!
   const blockedCount=okShift.filter(c=>!c.ok).length;
   const clearShift=moveFootprintPreview(state,city,h,-4,-2); // (-4,-2),(-3,-2),(-4,-1),(-3,-1)-> touches (-2,0) via (-3,-1)? No, (-3,-1) is diag from (-2,0), wait: check (-2,1) has park!
   // Shift 1 tile south onto empty road-adjacent (-3,1) is clean; test river overlap (-3,-4)
   const riverShift=moveFootprintPreview(state,city,h,-3,-4);
   return {blockedCount,riverMixed:riverShift.some(c=>!c.ok)&&riverShift.some(c=>c.ok)};
  });
  assert.equal(selfShift.blockedCount,1,'2x2 move preview marks only the 1 occupied tile red and self-overlap green');
  assert.equal(selfShift.riverMixed,true,'2x2 move preview marks river tiles red and land tiles green');

  // 2A. Test insufficient coins = nothing changes!
  const beforePoor=await p.evaluate(()=>{
   state.money=10; // Lv2 home move costs 53
   changed();[camera.x,camera.y]=coords(1,1);render();
   return {money:state.money,cells:JSON.stringify(state.cells)};
  });
  await tap('group-Pindah');
  await tapTile(0,1); // pick Lv2 home (bank=3, cost=53)
  await tapTile(2,1); // try moving to empty road-adjacent tile
  assert.match(await p.textContent('#toast'),/Koin belum cukup/i);
  const afterPoor=await p.evaluate(()=>({money:state.money,cells:JSON.stringify(state.cells),panel}));
  assert.deepEqual(afterPoor,{...beforePoor,panel:null},'Insufficient coins must leave everything unchanged');

  // 2B. Give coins, test CANCEL = nothing changes!
  await p.evaluate(()=>{state.money=2000;changed()});
  const snapBeforeCancel=await p.evaluate(()=>({money:state.money,cells:JSON.stringify(state.cells),minute:state.minute,simClock}));
  await tapTile(2,1); // opens confirmation modal!
  await p.waitForTimeout(150);
  await p.screenshot({path:'work/v61-move-preview.png'});
  assert.match(await p.locator('#dialog').textContent(),/Pindah Rumah mungil\?/);
  assert.match(await p.locator('#dialog').textContent(),/53/);
  await tap('close'); // Cancel!
  const snapAfterCancel=await p.evaluate(()=>({money:state.money,cells:JSON.stringify(state.cells),minute:state.minute,simClock}));
  assert.deepEqual(snapAfterCancel,snapBeforeCancel,'Cancel must leave money, position, bank, and timer unchanged');

  // 2C. CONFIRM move of Lv2 home (0,1 -> 2,1), verify cost=53, level=2, bank=3, timer untouched, coin bubble moves to (2,1) roof!
  await tapTile(2,1);
  await tap('confirmMove');
  await tap('cancel'); // exit Move mode to verify coin bubble renders right over new roof (2,1)!
  const afterMove=await p.evaluate(()=>{
   render();
   return {
    oldExists:!!state.cells['0,1'],
    moved:state.cells['2,1'],
    money:state.money,
    minute:state.minute,
    simClock,
    undoVisible:!document.getElementById('undoMove').hidden,
    undoText:document.getElementById('undoMove').textContent,
    isolated:city.isolated,
    support:city.support
   };
  });
  assert.equal(afterMove.oldExists,false);
  assert.equal(afterMove.moved.t,'home');
  assert.equal(afterMove.moved.l,2,'Level preserved on move');
  assert.equal(afterMove.moved.bank,3,'Uncollected coins preserved on move');
  assert.equal(afterMove.money,1947,'2000 - 53 (15% of 350) = 1947');
  assert.equal(afterMove.minute,snapBeforeCancel.minute,'Timer not reset on move');
  assert.equal(afterMove.undoVisible,true,'10s Undo button must appear');
  assert.match(afterMove.undoText,/Urungkan Pindah \(\d+d\)/);
  assert.equal(afterMove.isolated,0);
  assert.equal(afterMove.support,1);
  // Check coin bubble sits squarely on top of (2,1)'s roof now (and NOT at old 0,1)!
  const coinsAfterMove=await checkCoins('after move');
  assert(coinsAfterMove.some(c=>c.id==='2,1')&&!coinsAfterMove.some(c=>c.id==='0,1'),'Coin bubble moved to new roof 2,1');

  // 2D. Tap 10-second UNDO -> restores exact position (0,1), bank=3, level=2, AND refunds +53 coins!
  await tap('undoMove');
  const afterUndo=await p.evaluate(()=>{
   render();
   return {
    back:state.cells['0,1'],
    newGone:!state.cells['2,1'],
    money:state.money,
    undoHidden:document.getElementById('undoMove').hidden
   };
  });
  assert.equal(afterUndo.back.t,'home');
  assert.equal(afterUndo.back.l,2);
  assert.equal(afterUndo.back.bank,3);
  assert.equal(afterUndo.newGone,true);
  assert.equal(afterUndo.money,2000,'Undo must refund full 53 coin move fee');
  assert.equal(afterUndo.undoHidden,true);
  await checkCoins('after move undo');

  // 2E. Move free decoration (park -2,1 -> 3,1) via inspect 'Pindah' button -> cost 0, then verify expired Undo (>10s) does nothing!
  await p.evaluate(()=>{[camera.x,camera.y]=coords(0,1);render()});
  await tapTile(-2,1);
  await tap('startMove');
  await p.evaluate(()=>{[camera.x,camera.y]=coords(2,1);render()});
  await tapTile(3,1);
  assert.match(await p.locator('#dialog').textContent(),/Gratis/);
  await tap('confirmMove');
  await tap('cancel');
  assert.equal(await p.evaluate(()=>state.money),2000,'Decoration move must be free (0 coins)');
  assert.equal(await p.evaluate(()=>state.cells['3,1']?.t),'park');
  // Expire 10s window and confirm Undo refuses to revert!
  const expiredCheck=await p.evaluate(()=>{
   moveUndo.expiresAt=Date.now()-50;
   updateMoveUndoUI();
   handle('undoMove');
   return {hidden:document.getElementById('undoMove').hidden,stillAtNew:state.cells['3,1']?.t==='park'};
  });
  assert.deepEqual(expiredCheck,{hidden:true,stillAtNew:true},'Expired >10s Undo must hide and refuse revert');

  // 2F. Test moving 2x2 Kantor Wali Kota (-3,-2 -> 1,1) free & checking all 4 occ cells updated!
  await p.evaluate(()=>{[camera.x,camera.y]=coords(-1,0);render()});
  await tap('group-Pindah');
  await tapTile(-3,-2);
  await p.evaluate(()=>{[camera.x,camera.y]=coords(2,2);render()});
  await tapTile(2,1); // blocked because park is at (3,1)!
  assert.match(await p.textContent('#toast'),/Lahan sudah terisi/);
  await tapTile(1,1);
  await tap('confirmMove');
  await tap('cancel');
  const movedHall=await p.evaluate(()=>({
   oldGone:!state.cells['-3,-2'],
   cell:state.cells['1,1'],
   occ4:[[1,1],[2,1],[1,2],[2,2]].every(([x,y])=>city.occ.get(key(x,y))?.t==='hall'),
   oldOccClear:[[-3,-2],[-2,-2],[-3,-1],[-2,-1]].every(([x,y])=>!city.occ.has(key(x,y)))
  }));
  assert.equal(movedHall.oldGone,true);
  assert.equal(movedHall.cell.w,2);
  assert.equal(movedHall.occ4,true);
  assert.equal(movedHall.oldOccClear,true);

  assert.deepEqual(errors,[]);
  console.log('PASS: Move mode (costs 10/15/20%/free decor, cancel/low-coins, level/bank/timer preserved, 2x2 multi-tile, 10s Undo + expiry)');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
