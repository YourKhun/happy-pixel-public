// Verification for Utility Range & Road Flow Overlay (power, water, clinic, school, park, hall, bundaran_hi)
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

fs.mkdirSync('work',{recursive:true});

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForFunction(()=>!loadingOpen());
 await page.evaluate(()=>startFromHome());
 await page.waitForTimeout(300);
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  await p.evaluate(()=>{
   seasonDateOverride='2026-07-15T12:00:00'; // green grass so gold & cyan range rings pop clearly!
   state.tutorial='done';state.named=true;state.mayor='Wali Kota';state.name='Kota Utilitas';
   state.cells={
    '-3,0':{x:-3,y:0,t:'road',l:1,paid:50},'-2,0':{x:-2,y:0,t:'road',l:1,paid:50},
    '-1,0':{x:-1,y:0,t:'road',l:1,paid:50},'0,0':{x:0,y:0,t:'road',l:1,paid:50},
    '1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '3,0':{x:3,y:0,t:'road',l:1,paid:50},'4,0':{x:4,y:0,t:'road',l:1,paid:50},
    '5,0':{x:5,y:0,t:'road',l:1,paid:50},'6,0':{x:6,y:0,t:'road',l:1,paid:50},
    '7,0':{x:7,y:0,t:'road',l:1,paid:50},'8,0':{x:8,y:0,t:'road',l:1,paid:50},
    '-1,1':{x:-1,y:1,t:'home',l:1,paid:350},'0,1':{x:0,y:1,t:'home',l:1,paid:350},
    '1,1':{x:1,y:1,t:'shop',l:1,paid:480},'2,1':{x:2,y:1,t:'cafe',l:1,paid:680},
    '0,-1':{x:0,y:-1,t:'power',l:1,paid:920},'1,-1':{x:1,y:-1,t:'water',l:1,paid:850},
    '8,1':{x:8,y:1,t:'home',l:1,paid:350} // Served by a long road until it is disconnected below.
   };
   state.pop=54;state.money=4000;state.minute=660;
   paused=true;closeDialog();changed();[camera.x,camera.y]=coords(1,0);render();
  });

  assert.equal(await p.evaluate(()=>city.powerCovered.has('8,1')&&city.waterCovered.has('8,1')),true);
  await p.evaluate(()=>{delete state.cells['7,0'];changed()});
  // Cutting one link disconnects the end of the road regardless of plant level.
  const ranges=await p.evaluate(()=>({
   p1:utilityRange('power',1,1),p2:utilityRange('power',2,1),p3:utilityRange('power',3,1),
   w1:utilityRange('water',1,1),c1:utilityRange('clinic',1,1),s1:utilityRange('school',1,1),
   pk1:utilityRange('park',1,1),hi:utilityRange('bundaran_hi',1,3),
   outP:city.outOfPower,outW:city.outOfWater,
   nearP:city.powerCovered.has('0,1'),farP:city.powerCovered.has('8,1'),
   cov:coverageStats(state,city,state.cells['0,-1'])
  }));
  assert.deepEqual(ranges,{p1:1,p2:1,p3:1,w1:1,c1:7,s1:7,pk1:4,hi:8,outP:1,outW:1,nearP:true,farP:false,cov:{covered:4,total:5,range:1}});
  console.log('PASS: Connected utility network, one-tile reach, and out-of-range detection verified');

  // 2. Preview PLTB (power) range overlay & capture screenshot
  await p.evaluate(()=>{
   choose('power');cursor=[-1,-1];render();
  });
  await p.waitForTimeout(160);
  await p.screenshot({path:'work/utility-range-power.png'});

  // 3. Preview Menara air (water) range overlay & capture screenshot
  await p.evaluate(()=>{
   choose('water');cursor=[2,-1];render();
  });
  await p.waitForTimeout(160);
  await p.screenshot({path:'work/utility-range-water.png'});

  // 4. Inspect PLTB -> shows Jangkauan & Bangunan terjangkau
  await p.evaluate(()=>{choose(null);inspect(state.cells['0,-1'])});
  const powerText=await p.locator('#dialog').textContent();
  assert.match(powerText,/Power range.*1 tile/);
  assert.match(powerText,/Buildings covered.*4 \/ 5/);

  // 5. Inspect far house -> shows Out of range
  await p.evaluate(()=>{closeDialog();inspect(state.cells['8,1'])});
  const farText=await p.locator('#dialog').textContent();
  assert.match(farText,/Power flow.*Out of range/);
  assert.match(farText,/Water flow.*Out of range/);

  // 6. Manage -> shows out-of-range warning
  await p.evaluate(()=>{closeDialog();manage()});
  const mText=await p.locator('#dialog').textContent();
  assert.match(mText,/1 building\(s\) without a power connection/);
  assert.match(mText,/1 building\(s\) without a water connection/);

  assert.deepEqual(errors,[]);
  console.log('PASS: Utility range overlay, inspect coverage rows, and manage warnings verified');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
