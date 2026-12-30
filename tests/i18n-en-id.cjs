// Verification for Happy Pixel Public v1 bilingual EN (default) / ID switch + adapted tax names
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(160);
}

async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:960,height:540},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // Home screen appears first in English with bouncing mascot!
  await p.waitForSelector('#homeScreen:not([hidden])',{timeout:4000});
  assert.match(await p.locator('#homePlay').textContent(),/START GAME/i);
  await p.waitForTimeout(180);
  await p.screenshot({path:'work/public-homescreen.png'});
  await tap('homePlay');
  await p.waitForTimeout(280);

  // 1. Default language must be English!
  const initInfo=await p.evaluate(()=>({
   lang,htmlLang:document.documentElement.lang,
   title:document.getElementById('dialogTitle').textContent,
   dock:[...document.querySelectorAll('#dock button')].map(b=>b.textContent)
  }));
  assert.equal(initInfo.lang,'en');
  assert.equal(initInfo.htmlLang,'en');
  assert.equal(initInfo.title,'Hello, Mayor!');
  assert.deepEqual(initInfo.dock,['Road','Homes','Shops','Services','Parks','Move','Remove']);

  // Intro shows Female / Male & English letter
  assert.match(await p.locator('#introAvatar').textContent(),/Female.*Male/s);
  await p.locator('#introMayor').fill('Alex');
  await p.locator('#introCity').fill('Sunny Bay');
  await tap('guideIntro');
  await p.evaluate(()=>{state.tutorial='done';closeDialog();changed()});
  await p.waitForFunction(()=>savePending===0);

  // 2. Manage dialog shows English adapted tax names
  await tap('manage');
  const enManage=await p.locator('#dialog').textContent();
  assert.match(enManage,/Income Tax · Residents/);
  assert.match(enManage,/Sales & Corp Tax · Business/);
  assert.match(enManage,/Property Tax · Buildings/);
  assert.match(enManage,/Tax Guide \(Economics\)/);
  await tap('close');

  // 3. Switch to Indonesian inside Settings -> persists across reload & swaps tax names!
  await tap('settings');
  assert.match(await p.locator('#dialog').textContent(),/Language: English/);
  await tap('lang');
  assert.equal(await p.evaluate(()=>lang),'id');
  assert.match(await p.locator('#dialog').textContent(),/Bahasa: Indonesia/);
  await tap('close');

  const idDock=await p.evaluate(()=>[...document.querySelectorAll('#dock button')].map(b=>b.textContent));
  assert.deepEqual(idDock,['Jalan','Hunian','Bisnis','Layanan','Taman','Pindah','Bongkar']);

  await tap('manage');
  const idManage=await p.locator('#dialog').textContent();
  assert.match(idManage,/PPh 21 · Pajak Warga/);
  assert.match(idManage,/PPN & PPh Badan · Bisnis/);
  assert.match(idManage,/PBB-P2 · Pajak Bangunan/);
  await tap('close');

  // Welcome letter switches cleanly between ID and EN
  await tap('mail');
  await p.evaluate(()=>openMail('surat-1'));
  assert.match(await p.locator('.letter').textContent(),/Selamat datang di Happy Pixel/);
  await tap('close');

  // Reload keeps Indonesian preference!
  await p.reload();
  await waitReady(p);
  assert.equal(await p.evaluate(()=>lang),'id');
  assert.match(await p.locator('#homePlay').textContent(),/LANJUTKAN/i);
  await tap('homePlay');
  await p.waitForTimeout(260);

  // Switch back to EN & verify default letter
  await tap('settings');
  await tap('lang');
  await tap('close');
  await tap('mail');
  await p.evaluate(()=>openMail('surat-1'));
  assert.match(await p.locator('.letter').textContent(),/Welcome to Happy Pixel/);
  await tap('close');

  assert.deepEqual(errors,[]);
  console.log('ALL EN/ID i18n checks PASSED');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
