// Verification for Happy Pixel Public v1:
// 1. Zero private/girlfriend strings in public build, isolated IndexedDB/cache/localStorage keys
// 2. Cewe/Cowo mayor avatar picker works in initial naming intro AND persists across reload
// 3. Cewe/Cowo mayor avatar picker works in Profil kota AND updates HUD portrait immediately
// 4. Clean public welcome letter & zero console errors
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

fs.mkdirSync('work',{recursive:true});

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(160);
}

async function run(){
 const html=fs.readFileSync('index.html','utf8');
 const sw=fs.readFileSync('sw.js','utf8');
 const surat=fs.readFileSync('surat.json','utf8');
 for(const bad of ['Pamela','xixixixi','HAPPY NEW YEAARHHHHHHSSSS','kita berdua','alamat favoritku','rumah di sebelahmu']){
  assert.equal(html.includes(bad),false,'Private string leaked in index.html: '+bad);
  assert.equal(surat.includes(bad),false,'Private string leaked in surat.json: '+bad);
 }
 assert.match(html,/DB_NAME='HappyPixelPublic'/);
 assert.match(sw,/CACHE='happy-pixel-public-v1'/);
 console.log('PASS: Zero private strings & fully isolated storage/cache keys');

 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // 1. Intro dialog should show Cewe/Cowo selector
  await p.waitForSelector('#introAvatar',{timeout:4000});
  await p.locator('#introAvatar [data-avatar="male"]').tap();
  await p.locator('#introMayor').fill('Budi');
  await p.locator('#introCity').fill('Kota Baru');
  await p.waitForTimeout(140);
  await p.screenshot({path:'work/public-intro-avatar.png'});
  await tap('guideIntro');
  await p.waitForFunction(()=>savePending===0);

  const afterIntro=await p.evaluate(()=>({
   avatar:state.avatar,
   mayor:state.mayor,
   name:state.name,
   hudAv:document.getElementById('face').dataset.av,
   db:DB_NAME
  }));
  assert.deepEqual(afterIntro,{avatar:'male',mayor:'Budi',name:'Kota Baru',hudAv:'avatar_m',db:'HappyPixelPublic'});
  console.log('PASS: Intro avatar selector picks Cowo (male) and updates HUD portrait');

  // 2. Reload -> Cowo avatar must persist!
  await p.reload();
  await waitReady(p);
  assert.deepEqual(await p.evaluate(()=>({avatar:state.avatar,hudAv:document.getElementById('face').dataset.av})),{avatar:'male',hudAv:'avatar_m'});

  // 3. Switch to Cewe in Profil kota -> persists across reload!
  await p.evaluate(()=>{state.tutorial='done';closeDialog();changed()});
  await p.waitForFunction(()=>savePending===0);
  await tap('personal');
  await p.waitForSelector('#profileAvatar',{timeout:4000});
  await p.locator('#profileAvatar [data-avatar="female"]').tap();
  await p.waitForTimeout(120);
  await p.screenshot({path:'work/public-profile-avatar.png'});
  await tap('profileSave');
  await p.waitForFunction(()=>savePending===0);
  assert.deepEqual(await p.evaluate(()=>({avatar:state.avatar,hudAv:document.getElementById('face').dataset.av})),{avatar:'female',hudAv:'avatar_f'});

  await p.reload();
  await waitReady(p);
  assert.deepEqual(await p.evaluate(()=>({avatar:state.avatar,hudAv:document.getElementById('face').dataset.av})),{avatar:'female',hudAv:'avatar_f'});
  console.log('PASS: Profil kota toggles Cowo <-> Cewe and persists across reload');

  // 4. Clean public welcome letter
  await tap('mail');
  assert.match(await p.locator('.letter').textContent(),/Selamat datang di Happy Pixel/);
  await tap('close');
  console.log('PASS: Clean public welcome letter verified');

  // 5. Validation rejects invalid avatar value
  assert.equal(await p.evaluate(()=>{
   try{validate({...fresh(),avatar:'alien'});return false}catch{return true}
  }),true);

  assert.deepEqual(errors,[]);
  console.log('ALL Happy Pixel Public checks PASSED');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
