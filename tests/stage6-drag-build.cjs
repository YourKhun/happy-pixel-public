// Verification for Happy Pixel v6.3:
// 1. iOS Safari lostpointercapture resilience (pointerdown -> lostpointercapture -> pointerup still taps & builds!)
// 2. Drag directly from #build .item card onto the map (touch gesture) -> live cursor & review -> builds!
// 3. Hold (260ms) & drag on the map while a building tool is selected -> review at destination!
// 4. Drag live pending preview building to reposition; toggles Bangun disabled/enabled over river vs valid land!
// 5. Red preview when coins are insufficient: opens 'Pratinjau' bar, red tiles, translucent sprite VISIBLE,
//    Bangun button disabled, draggable across map to imagine placement!
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

fs.mkdirSync('work',{recursive:true});

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(140);
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const cdp=await ctx.newCDPSession(p);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});
  const tileCss=async(i,j)=>p.evaluate(([i,j])=>{
   const [x,y]=project(i,j);
   return [Math.round(x*innerWidth/screen.width),Math.round(y*innerHeight/screen.height)];
  },[i,j]);
  const touch=(type,x,y,id=1)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:[{id,x,y}]});

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  await p.evaluate(()=>{
   seasonDateOverride='2026-12-24T12:00:00';
   state.tutorial='done';state.named=true;state.mayor='Salsa';state.name='Kota Geser';
   state.claimed=['natal-2026'];
   state.cells={
    '-3,0':{x:-3,y:0,t:'road',l:1,paid:50},'-2,0':{x:-2,y:0,t:'road',l:1,paid:50},
    '-1,0':{x:-1,y:0,t:'road',l:1,paid:50},'0,0':{x:0,y:0,t:'road',l:1,paid:50},
    '1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '3,0':{x:3,y:0,t:'road',l:1,paid:50},
    '-3,-2':{x:-3,y:-2,t:'hall',l:1,w:2,paid:0}
   };
   state.xp=250; // Level 3 (Bundaran HI unlocked!)
   state.money=4000;state.minute=660;
   closeDialog();paused=true;changed();[camera.x,camera.y]=coords(0,0);render();
  });

  // 1. iOS Safari lostpointercapture resilience: pointerdown -> lostpointercapture -> pointerup MUST still open review!
  await tap('group-Hunian');
  const [hx,hy]=await tileCss(0,-1);
  await p.evaluate(([x,y])=>{
   const el=document.getElementById('view');
   const base={pointerId:7,pointerType:'touch',button:0,clientX:x,clientY:y,bubbles:true};
   el.dispatchEvent(new PointerEvent('pointerdown',base));
   el.dispatchEvent(new PointerEvent('lostpointercapture',base));
   el.dispatchEvent(new PointerEvent('pointerup',base));
  },[hx,hy]);
  await p.waitForTimeout(100);
  const iosRes=await p.evaluate(()=>({panel,pt:pending?.points[0],t:pending?.t}));
  assert.deepEqual(iosRes,{panel:'review',pt:[0,-1],t:'home'},'iOS lostpointercapture must NOT swallow tap-to-build');
  await tap('confirmBuild');
  assert.equal(await p.evaluate(()=>state.cells['0,-1']?.t),'home');
  console.log('PASS: iOS Safari lostpointercapture resilience verified');

  // 2. Drag directly from #build .item card (Rumah) upward onto the map tile (1, -1)!
  await p.evaluate(()=>{[camera.x,camera.y]=coords(0,0);render()});
  const cardBox=await p.locator('#build .item[data-do="tool-home"]').boundingBox();
  const cx=Math.round(cardBox.x+cardBox.width/2),cy=Math.round(cardBox.y+cardBox.height/2);
  const [tx,ty]=await tileCss(1,-1);
  const dropY=ty+34; // compensate -34px touch finger-offset so cursor lands cleanly on (1,-1)!
  await touch('Start',cx,cy);
  for(let s=1;s<=6;s++)await touch('Move',Math.round(cx+(tx-cx)*s/6),Math.round(cy+(dropY-cy)*s/6));
  await p.waitForTimeout(60);
  assert.equal(await p.evaluate(()=>document.getElementById('hud').classList.contains('draggingBuild')),true,'draggingBuild class must activate when dragging from tray');
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForTimeout(100);
  const trayDrop=await p.evaluate(()=>({panel,t:pending?.t,pt:pending?.points[0],dragging:document.getElementById('hud').classList.contains('draggingBuild')}));
  assert.equal(trayDrop.panel,'review','Dropping tray drag on map must open review');
  assert.equal(trayDrop.t,'home');
  assert.equal(trayDrop.dragging,false);
  await tap('confirmBuild');
  assert.equal(await p.evaluate(pt=>!!state.cells[key(pt[0],pt[1])],trayDrop.pt),true);
  console.log('PASS: Direct drag from #build item card onto map verified');

  // 3. Hold (260ms) & drag on the map while building tool is active!
  await p.evaluate(()=>{[camera.x,camera.y]=coords(0,0);render()});
  const [sx,sy]=await tileCss(2,-1);
  const [dx,dy]=await tileCss(1,1);
  await touch('Start',sx,sy);
  await p.waitForTimeout(260);
  for(let s=1;s<=5;s++)await touch('Move',Math.round(sx+(dx-sx)*s/5),Math.round(sy+(dy+30-sy)*s/5));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForTimeout(100);
  const holdRes=await p.evaluate(()=>({panel,t:pending?.t,pt:pending?.points[0]}));
  assert.equal(holdRes.panel,'review','Hold-and-drag on map must open review');
  assert.equal(holdRes.t,'home');

  // 4. Drag live pending preview building across tiles (valid -> river disabled -> valid re-enabled)!
  const [px0,py0]=await tileCss(...holdRes.pt);
  const [rx,ry]=await tileCss(0,-4); // river!
  await touch('Start',px0,py0);
  for(let s=1;s<=5;s++)await touch('Move',Math.round(px0+(rx-px0)*s/5),Math.round(py0+(ry+20-py0)*s/5));
  await p.waitForTimeout(80);
  const overRiver=await p.evaluate(()=>({
   disabled:document.querySelector('[data-do="confirmBuild"]').disabled,
   previewOnly:pending?.previewOnly,
   text:document.getElementById('dialog').textContent
  }));
  assert.equal(overRiver.disabled,true,'Dragging preview over river must disable Bangun');
  assert.equal(overRiver.previewOnly,true);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});

  // Drag back to valid tile (-1, 1) -> Bangun re-enables!
  const [px1,py1]=await tileCss(...await p.evaluate(()=>pending.points[0]));
  const [vx,vy]=await tileCss(-1,1);
  await touch('Start',px1,py1);
  for(let s=1;s<=5;s++)await touch('Move',Math.round(px1+(vx-px1)*s/5),Math.round(py1+(vy+20-py1)*s/5));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForTimeout(80);
  assert.equal(await p.evaluate(()=>document.querySelector('[data-do="confirmBuild"]').disabled),false,'Dragging preview back to valid land re-enables Bangun');
  await tap('close');
  await tap('cancel');
  console.log('PASS: Hold-and-drag on map & live pending preview dragging (valid/river toggle) verified');

  // 5. RED PREVIEW when coins are insufficient (Bundaran HI 3x3 = 4.500, balance = 100!)
  await p.evaluate(()=>{
   state.money=100;previewSprite=null;
   changed();[camera.x,camera.y]=coords(0,1);render();
  });
  await tap('group-Taman');
  await tap('tool-bundaran_hi');
  const [bx,by]=await tileCss(-1,1); // valid road-adjacent 3x3 spot, only coins are short!
  await p.touchscreen.tap(bx,by);
  await p.waitForTimeout(160);
  const lowCheck=await p.evaluate(()=>{
   render();
   const pv=footprintPreview(state,city,pending.points[0][0],pending.points[0][1],'bundaran_hi');
   return {
    panel,
    heading:document.getElementById('dialogTitle')?.textContent,
    dialogText:document.getElementById('dialog')?.textContent,
    btnDisabled:document.querySelector('[data-do="confirmBuild"]')?.disabled,
    allRed:pv.length===9&&pv.every(c=>!c.ok),
    spriteDrawn:previewSprite?.id?.startsWith('bundaran_hi.'),
    money:state.money,
    builtCount:activeCount(state,'bundaran_hi')
   };
  });
  assert.equal(lowCheck.panel,'review');
  assert.match(lowCheck.heading,/Pratinjau Bundaran HI/);
  assert.match(lowCheck.dialogText,/Koin kurang 4\.400/);
  assert.equal(lowCheck.btnDisabled,true,'Bangun button must be disabled when coins are short');
  assert.equal(lowCheck.allRed,true,'All 9 footprint tiles must be red when coins are short');
  assert.equal(lowCheck.spriteDrawn,true,'Building sprite MUST render over red tiles so player can imagine it');
  assert.equal(lowCheck.money,100);
  assert.equal(lowCheck.builtCount,0);
  await p.screenshot({path:'work/v63-drag-preview-merah.png'});

  // Verify attempting confirmWork directly still refuses purchase!
  await p.evaluate(()=>confirmWork('confirmBuild'));
  assert.equal(await p.evaluate(()=>state.money),100);
  assert.equal(await p.evaluate(()=>activeCount(state,'bundaran_hi')),0);

  assert.deepEqual(errors,[]);
  console.log('PASS: Red low-coin preview renders full sprite + disabled Bangun + shortfall message');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
