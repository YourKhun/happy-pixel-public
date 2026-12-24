// Verification for Happy Pixel v6:
// 1. Separated Indonesian taxes (PPh 21, PPN & PPh Badan, PBB-P2) + APBD summary + happiness reasons + save persistence
// 2. Snow season (snowy ground, roofs, trees, falling snow, toggle effects) & season switch outside December
// 3. Christmas event (Dec 20-28): Santa-hat President, 1x +500 coin gift, free unique Pohon Natal, twinkling night lights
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
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // Set up completed city on Dec 24, 2026 (Snow + Christmas active!)
  await p.evaluate(()=>{
   seasonDateOverride='2026-12-24T12:00:00';
   state.tutorial='done';state.named=true;state.mayor='Salsa';state.name='Kota Salju';
   state.cells={
    '-1,0':{x:-1,y:0,t:'road',l:1,paid:50},'0,0':{x:0,y:0,t:'road',l:1,paid:50},
    '1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '-1,1':{x:-1,y:1,t:'home',l:2,paid:612},'0,1':{x:0,y:1,t:'home',l:1,paid:350},
    '1,1':{x:1,y:1,t:'shop',l:2,paid:840},'2,1':{x:2,y:1,t:'cafe',l:1,paid:680},
    '0,-1':{x:0,y:-1,t:'power',l:1,paid:920},'1,-1':{x:1,y:-1,t:'water',l:1,paid:850},
    '2,-1':{x:2,y:-1,t:'clinic',l:1,paid:1100},'-3,-1':{x:-3,y:-1,t:'hall',l:1,w:2,paid:0}
   };
   state.pop=60;state.money=1500;state.minute=660;
   closeDialog();paused=true;changed();goHome();
  });
  await p.waitForTimeout(160);

  // 1. Check Snow & Christmas active
  const meta=await p.evaluate(()=>({
   season:activeSeason(),xmas:isChristmas(),eventVisible:!document.getElementById('eventBtn').hidden,
   ver:APP_VERSION
  }));
  assert.deepEqual(meta,{season:'snow',xmas:true,eventVisible:true,ver:'v6.4'});

  // 2. Open Natal Event dialog, screenshot Santa-hat President, claim +500 gift once, block duplicate claim
  await tap('natal');
  await p.waitForTimeout(150);
  await p.screenshot({path:'work/v6-natal-dialog.png'});
  assert.match(await p.locator('#dialog').textContent(),/Selamat Natal.*Salsa/i);
  await tap('claimNatal');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>state.money),2000,'Natal gift should add +500 coins');
  // Duplicate claim attempt must do nothing
  await p.evaluate(()=>claimChristmasGift());
  assert.equal(await p.evaluate(()=>state.money),2000,'Natal gift must only be claimed once');

  // 3. Place the free unique Pohon Natal (xmas_tree)
  await tap('placeXmasTree');
  const pt=await p.evaluate(()=>{
   const [x,y]=project(-1,-1);
   return [Math.round(x*innerWidth/screen.width),Math.round(y*innerHeight/screen.height)];
  });
  await p.touchscreen.tap(...pt);
  await tap('confirmBuild');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>state.cells['-1,-1']?.t),'xmas_tree');
  assert.equal(await p.evaluate(()=>state.cells['-1,-1']?.year),2026);
  assert.equal(await p.evaluate(()=>state.christmasTree?.['2026']),true);
  assert.equal(await p.evaluate(()=>state.money),2000,'Pohon Natal must be free (0 coins)');
  assert.equal(await p.evaluate(()=>reason(state,city,3,0,'xmas_tree')),'Pohon Natal hanya didapat 1× per tahun dari event atau surat Natal');
  assert.equal(await p.evaluate(()=>document.getElementById('eventBtn').hidden),true,'Event button hides once claimed & placed');

  // Capture daytime snowy city with Christmas Tree!
  await p.waitForTimeout(180);
  await p.screenshot({path:'work/v6-snow-day.png'});

  // Capture nighttime snowy city with twinkling Christmas lights!
  await p.evaluate(()=>{state.minute=1260;hud();render()});
  await p.waitForTimeout(180);
  await p.screenshot({path:'work/v6-snow-night.png'});
  console.log('PASS: Snow season, Santa-hat President, 1x Natal +500 gift, unique free Pohon Natal, day & night visuals');

  // 4. Test separated Indonesian taxes (PPh 21, PPN & PPh Badan, PBB-P2) + APBD + persistence
  await tap('manage');
  await p.waitForTimeout(120);
  const manageText=await p.locator('#dialog').textContent();
  assert.match(manageText,/PPh 21/);
  assert.match(manageText,/PPN & PPh Badan/);
  assert.match(manageText,/PBB-P2/);
  assert.match(manageText,/Catatan Pajak RI/);
  await p.screenshot({path:'work/v6-tax-apbd.png'});

  const beforeTax=await p.evaluate(()=>({pphRev:city.pphRev,bizRev:city.bizRev,pbbRev:city.pbbRev,happy:city.happy}));
  await p.locator('#tax').fill('6');
  await p.locator('#bizTax').fill('15');
  await p.locator('#pbbTax').fill('4');
  await tap('apply');
  await p.waitForFunction(()=>savePending===0);
  const afterTax=await p.evaluate(()=>({tax:state.tax,bizTax:state.bizTax,pbbTax:state.pbbTax,pphRev:city.pphRev,bizRev:city.bizRev,pbbRev:city.pbbRev}));
  assert.deepEqual([afterTax.tax,afterTax.bizTax,afterTax.pbbTax],[6,15,4]);
  assert(afterTax.pphRev<beforeTax.pphRev,'Lower PPh 21 should reduce pphRev');
  assert(afterTax.bizRev>beforeTax.bizRev,'Higher PPN/PPh Badan should increase bizRev');
  assert(afterTax.pbbRev>beforeTax.pbbRev,'Higher PBB-P2 should increase pbbRev');

  // Reload and confirm all 3 taxes + xmas_tree persisted!
  await p.reload();
  await waitReady(p);
  const reloaded=await p.evaluate(()=>({tax:state.tax,bizTax:state.bizTax,pbbTax:state.pbbTax,hasTree:state.cells['-1,-1']?.t==='xmas_tree'}));
  assert.deepEqual(reloaded,{tax:6,bizTax:15,pbbTax:4,hasTree:true});

  // Check Happiness modal lists all 3 Indonesian taxes individually
  await tap('happiness');
  const hText=await p.locator('#dialog').textContent();
  assert.match(hText,/PPh 21 Warga \(6%\)/);
  assert.match(hText,/PPN & PPh Badan \(15%\)/);
  assert.match(hText,/PBB-P2 Bangunan \(4%\)/);
  await tap('close');
  console.log('PASS: Separated Indonesian taxes (PPh 21, PPN & PPh Badan, PBB-P2), APBD summary, happiness reasons, and reload');

  // 5. Toggle weather effects in Settings + verify non-December switches back to normal green season
  await tap('settings');
  assert.match(await p.locator('#dialog').textContent(),/Efek salju & lampu: Aktif/);
  await tap('weatherFx');
  assert.equal(await p.evaluate(()=>weatherFx),false);
  assert.match(await p.locator('#dialog').textContent(),/Efek salju & lampu: Hemat baterai/);
  await tap('close');
  const summer=await p.evaluate(()=>{
   seasonDateOverride='2026-07-15T12:00:00';render();
   return {season:activeSeason(),xmas:isChristmas()};
  });
  assert.deepEqual(summer,{season:'normal',xmas:false});
  console.log('PASS: Weather FX battery-saver toggle & non-December season switch');

  assert.deepEqual(errors,[]);
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
