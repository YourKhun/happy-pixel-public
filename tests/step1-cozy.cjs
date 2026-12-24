// Verification for Langkah 1 (v5.2): iOS Safari tags/safe-area/anti-zoom,
// tutorial naming intro, per-building coin harvest (1h tick, 3h cap, tap & swipe-collect, canvas VFX),
// Lv 1-3 looser early balance, and 3 happiness faces + reasons dialog.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(120);
}

async function run(){
 // 1. Static iOS Safari assets & HTML tags check
 assert(fs.existsSync('icons/apple-touch-icon.png'),'Missing icons/apple-touch-icon.png');
 const html=fs.readFileSync('index.html','utf8');
 assert(html.includes('apple-touch-icon.png'),'index.html missing apple-touch-icon.png');
 assert(html.includes('apple-mobile-web-app-title'),'index.html missing apple-mobile-web-app-title');
 assert(html.includes('env(safe-area-inset-top)'),'index.html missing global safe-area-inset');
 console.log('PASS: iOS Safari icon, meta tags, and safe-area CSS verified');

 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // 2. iOS Safari anti-zoom listener check (gesturestart prevented)
  const gesturePrevented=await p.evaluate(()=>{
   const ev=new Event('gesturestart',{cancelable:true});
   document.dispatchEvent(ev);
   return ev.defaultPrevented;
  });
  assert.equal(gesturePrevented,true,'gesturestart must call preventDefault() for iOS Safari');

  // 3. Tutorial naming screen layout across 6 viewports + validation + persistence
  for(const [w,h] of [[320,568],[390,844],[568,320],[640,360],[844,390],[1366,768]]){
   await p.setViewportSize({width:w,height:h});
   await p.waitForTimeout(100);
   const fits=await p.evaluate(()=>{
    const d=document.querySelector('#dialog'),r=d.getBoundingClientRect();
    return r.top>=0&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1;
   });
   assert(fits,'Naming dialog overflow at '+w+'x'+h);
  }
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(100);
  await p.fill('#introMayor','Salsa');await p.fill('#introCity','Kota Senja');await tap('guideIntro');
  assert.equal(await p.textContent('#cityName'),'Kota Senja');
  assert.match(await p.locator('.presidentDialog p').textContent(),/Wali Kota Salsa/);
  console.log('PASS: Tutorial naming intro fits 6 viewports and customizes city & mayor');

  // 4. Per-building coins: 1h accrual, 3h cap, level scaling, tap collect, swipe-collect, canvas VFX
  await p.evaluate(()=>{
   state.tutorial='done';state.named=true;
   state.cells={
    '0,0':{x:0,y:0,t:'road',l:1,paid:50},'1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '0,1':{x:0,y:1,t:'home',l:1,paid:350},'1,1':{x:1,y:1,t:'shop',l:1,paid:480},'2,1':{x:2,y:1,t:'cafe',l:2,paid:1190},
    '0,-1':{x:0,y:-1,t:'power',l:1,paid:920},'1,-1':{x:1,y:-1,t:'water',l:1,paid:850},
    '2,-1':{x:2,y:-1,t:'park',l:1,paid:250},'5,5':{x:5,y:5,t:'shop',l:1,paid:480} // unlinked!
   };
   state.pop=54;state.money=1000;state.minute=480;
   closeDialog();paused=true;changed();goHome();
  });
  await p.waitForTimeout(120);

  // Advance 1 in-game hour -> linked producers get bank=1; unlinked & non-producers stay 0
  const after1h=await p.evaluate(()=>{
   advance(state,60);city=calculate(state);render();
   return {
    home:state.cells['0,1'].bank,shop:state.cells['1,1'].bank,cafe:state.cells['2,1'].bank,
    park:state.cells['2,-1'].bank||0,unlinked:state.cells['5,5'].bank||0,
    rateHome:tapUnit(state.cells['0,1'],city.support),
    rateShop:tapUnit(state.cells['1,1'],city.support),
    rateCafeLv2:tapUnit(state.cells['2,1'],city.support)
   };
  });
  assert.deepEqual(after1h,{home:1,shop:1,cafe:1,park:0,unlinked:0,rateHome:1,rateShop:3,rateCafeLv2:7});

  // Advance 5 more hours -> bank capped strictly at 3!
  const after6h=await p.evaluate(()=>{
   advance(state,300);city=calculate(state);render();
   return {home:state.cells['0,1'].bank,shop:state.cells['1,1'].bank,cafe:state.cells['2,1'].bank};
  });
  assert.deepEqual(after6h,{home:3,shop:3,cafe:3});

  // Tap 1 building (home @ 0,1) -> collects 3 coins & spawns canvas coinFx!
  const ptHome=await p.evaluate(()=>{
   render();
   const b=bubbles.find(q=>q.type==='collect'&&q.id==='0,1');
   return [Math.round(b.x*innerWidth/screen.width),Math.round(b.y*innerHeight/screen.height)];
  });
  const moneyBeforeTap=await p.evaluate(()=>state.money);
  await p.touchscreen.tap(...ptHome);
  await p.waitForTimeout(80);
  const afterTap=await p.evaluate(()=>({money:state.money,bank:state.cells['0,1'].bank,fx:coinFx.length,panel}));
  assert.equal(afterTap.money,moneyBeforeTap+3,'Home 3h tap should yield +3 coins');
  assert.equal(afterTap.bank,0,'Home bank must reset to 0');
  assert(afterTap.fx>0,'Canvas coinFx particles must spawn on collect');
  assert.equal(afterTap.panel,null,'Collecting coin must not open inspect modal');

  // Tap-and-swipe collect across shop (1,1 -> 3*3=9) and cafe Lv2 (2,1 -> 3*7=21) = +30 coins in one drag!
  const swipePts=await p.evaluate(()=>{
   render();
   const a=bubbles.find(q=>q.type==='collect'&&q.id==='1,1');
   const b=bubbles.find(q=>q.type==='collect'&&q.id==='2,1');
   const map=q=>[Math.round(q.x*innerWidth/screen.width),Math.round(q.y*innerHeight/screen.height)];
   return [map(a),map(b)];
  });
  const moneyBeforeSwipe=await p.evaluate(()=>state.money);
  const cdp=await ctx.newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:0,x:swipePts[0][0],y:swipePts[0][1]}]});
  for(let k=1;k<=6;k++){
   const x=Math.round(swipePts[0][0]+(swipePts[1][0]-swipePts[0][0])*k/6);
   const y=Math.round(swipePts[0][1]+(swipePts[1][1]-swipePts[0][1])*k/6);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{id:0,x,y}]});
  }
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await p.waitForTimeout(100);
  const afterSwipe=await p.evaluate(()=>({
   money:state.money,shopBank:state.cells['1,1'].bank,cafeBank:state.cells['2,1'].bank,panel
  }));
  assert.equal(afterSwipe.money,moneyBeforeSwipe+30,'Swipe across shop (+9) and cafe Lv2 (+21) must yield +30');
  assert.equal(afterSwipe.shopBank,0);assert.equal(afterSwipe.cafeBank,0);
  assert.equal(afterSwipe.panel,null);
  console.log('PASS: Per-building coins (1h accrual, 3h cap, Lv scaling, tap + swipe-collect + canvas VFX)');

  // 5. Three happiness faces (happy / happy_ok / happy_bad) + reasons modal on tap!
  const faces=await p.evaluate(()=>{
   const out={};
   // Happy (>=75%): low tax + park + clinic + school
   state.cells['-1,1']={x:-1,y:1,t:'clinic',l:1,paid:1100};
   state.cells['-1,-1']={x:-1,y:-1,t:'school',l:1,paid:1250};
   state.cells['-1,0']={x:-1,y:0,t:'road',l:1,paid:50};
   delete state.cells['5,5'];
   state.tax=7;state.pop=50;changed();
   out.good={h:city.happy,face:document.getElementById('happyIcon').dataset.face};
   // Neutral (45-74%): high tax (17% -> 70%)
   state.tax=17;changed();
   out.ok={h:city.happy,face:document.getElementById('happyIcon').dataset.face};
   // Angry (<45%): remove power + high tax
   delete state.cells['0,-1'];state.tax=18;changed();
   out.bad={h:city.happy,face:document.getElementById('happyIcon').dataset.face};
   return out;
  });
  assert(faces.good.h>=75&&faces.good.face==='happy','Expected happy face, got '+JSON.stringify(faces.good));
  assert(faces.ok.h>=45&&faces.ok.h<75&&faces.ok.face==='happy_ok','Expected happy_ok face, got '+JSON.stringify(faces.ok));
  assert(faces.bad.h<45&&faces.bad.face==='happy_bad','Expected happy_bad face, got '+JSON.stringify(faces.bad));
  await tap('happiness');
  const happyText=await p.locator('#dialog').textContent();
  assert.match(happyText,/Kepuasan warga/);
  assert.match(happyText,/Warga mulai mengeluh/);
  assert.match(happyText,/Tambah PLTB/);
  assert.match(happyText,/PPh warga tinggi/);
  await tap('close');
  console.log('PASS: 3 happiness faces (happy/happy_ok/happy_bad) and detailed reasons modal verified');

  assert.deepEqual(errors,[]);
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
