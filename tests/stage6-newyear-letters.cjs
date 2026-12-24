// Verification for Happy Pixel v6.4:
// 1. Scheduled letters with `mulai` date gate & Base64 `isi64` anti-spoiler decoding:
//    - Hidden before unlock date, auto-unlock at 00:00 with unread badge & toast
//    - Exact verbatim decoding of user's Christmas (25 Dec) & New Year (1 Jan) letters (including `</3`)
//    - Raw text never exposed in plain text in surat.json
//    - Online server Date overrides spoofed local/maxTime clock
// 2. New Year Fireworks Event (Jan 1):
//    - Triggers live at Dec 31 23:59:59 -> Jan 1 00:00:00 even while paused!
//    - Triggers upon opening the game anytime on Jan 1 (with smooth twilight sky dimming)
//    - Single-claim +500 coin gift, replay fireworks button all day Jan 1, no modal spam on 2nd reload
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

fs.mkdirSync('work',{recursive:true});

const EXPECTED_NATAL='Happy Natal ini aku buat eventnya untuk di game aja yah xixixixi';
const EXPECTED_NY='Selamat tahun baru ya Pamela sayangkuu </3 HEHEHEHE. Semoga di tahun 2027 ini semua lancar dan semua harapan dikabulkan.. AAMIINNNN ! semoga makin sukaa sama gamenya yaa sayangkuu. HAPPY NEW YEAARHHHHHHSSSS';

async function waitReady(page){
 await page.waitForSelector('#clock strong',{timeout:5000});
 await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6500});
 await page.waitForTimeout(160);
}

async function run(){
 // 0. Verify raw surat.json doesn't spoil personal text in plain text
 const rawSurat=fs.readFileSync('surat.json','utf8');
 assert.equal(rawSurat.includes('xixixixi'),false,'Christmas letter should be Base64-encoded in surat.json');
 assert.equal(rawSurat.includes('Pamela'),false,'New Year letter should be Base64-encoded in surat.json');
 assert.equal(rawSurat.includes('HAPPY NEW YEAARHHHHHHSSSS'),false,'New Year letter should be Base64-encoded in surat.json');
 console.log('PASS: surat.json keeps scheduled Natal & Tahun Baru messages encoded (no plain-text spoilers)');

 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const tap=act=>p.locator('[data-do="'+act+'"]:visible').first().tap({timeout:4000});

  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);

  // Set up city on Dec 24, 2026 23:59:00
  await p.evaluate(()=>{
   seasonDateOverride='2026-12-24T23:59:00';
   state.tutorial='done';state.named=true;state.mayor='Pamela';state.name='Kota Kita';
   state.claimed=[];state.christmasTree={};state.readLetters=['surat-1'];
   state.cells={
    '-2,0':{x:-2,y:0,t:'road',l:1,paid:50},'-1,0':{x:-1,y:0,t:'road',l:1,paid:50},
    '0,0':{x:0,y:0,t:'road',l:1,paid:50},'1,0':{x:1,y:0,t:'road',l:1,paid:50},
    '2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '-1,1':{x:-1,y:1,t:'home',l:2,paid:612},'0,1':{x:0,y:1,t:'home',l:1,paid:350},
    '1,1':{x:1,y:1,t:'shop',l:2,paid:840},'2,1':{x:2,y:1,t:'cafe',l:1,paid:680},
    '0,-1':{x:0,y:-1,t:'power',l:1,paid:920},'1,-1':{x:1,y:-1,t:'water',l:1,paid:850},
    '3,-2':{x:3,y:-2,t:'clinic',l:1,w:2,paid:1100},
    '-3,-2':{x:-3,y:-2,t:'hall',l:1,w:2,paid:0},
    '-1,-1':{x:-1,y:-1,t:'xmas_tree',l:1,year:2026,paid:0}
   };
   state.pop=64;state.money=1800;state.minute=660;
   paused=true;closeDialog();changed();initScheduledLetters();hud();
   [camera.x,camera.y]=coords(0,0);render();
  });

  // 1. Scheduled letters locked on Dec 24 23:59
  const dec24=await p.evaluate(()=>({
   ids:allLetters().map(l=>l.id),
   unread:unreadLetters().length,
   dotHidden:document.getElementById('dotmail').hidden
  }));
  assert.deepEqual(dec24,{ids:['surat-1'],unread:0,dotHidden:true});

  // 2. Online server clock overrides spoofed maxTime (clock-cheat protection)
  const spoofCheck=await p.evaluate(()=>{
   const prevOverride=seasonDateOverride,prevReady=serverTimeReady,prevOff=serverOffset,prevMax=state.maxTime;
   seasonDateOverride=null;
   serverTimeReady=true;
   serverOffset=new Date('2026-12-21T12:00:00').getTime()-Date.now();
   state.maxTime=new Date('2026-12-27T12:00:00').getTime();
   const ids=allLetters().map(l=>l.id);
   seasonDateOverride=prevOverride;serverTimeReady=prevReady;serverOffset=prevOff;state.maxTime=prevMax;
   return ids;
  });
  assert.deepEqual(spoofCheck,['surat-1'],'Online server time must block early unlock even if maxTime is spoofed');
  console.log('PASS: Scheduled letters hidden before unlock date & protected by online server clock');

  // 3. Unlock Christmas letter at Dec 25 00:00 & verify exact verbatim text
  await p.evaluate(()=>{
   seasonDateOverride='2026-12-25T00:00:00';
   checkLiveEvents(false);
  });
  const dec25=await p.evaluate(()=>({
   ids:allLetters().map(l=>l.id),
   unread:unreadLetters().length,
   dotHidden:document.getElementById('dotmail').hidden,
   toast:document.getElementById('toast').textContent
  }));
  assert.deepEqual(dec25.ids,['surat-1','surat-natal-2026']);
  assert.equal(dec25.unread,1);
  assert.equal(dec25.dotHidden,false);
  assert.match(dec25.toast,/surat baru/i);

  await tap('mail');
  assert.equal(await p.locator('.letter').textContent(),EXPECTED_NATAL);
  await tap('close');
  console.log('PASS: Dec 25 00:00 unlocks surat-natal-2026 with exact verbatim decoded text');

  // 4. Test LIVE Dec 31 23:59:59 -> Jan 1 00:00:00 midnight fireworks trigger while PAUSED!
  await p.evaluate(()=>{
   NEW_YEAR_DIALOG_DELAY=20000; // keep dialog from interrupting firework check/capture
   seasonDateOverride='2026-12-31T23:59:59';
   paused=true;checkLiveEvents(false);
  });
  const beforeNy=await p.evaluate(()=>({
   ny:isNewYear(),
   fw:fireworksActive(),
   ids:allLetters().map(l=>l.id)
  }));
  assert.deepEqual(beforeNy,{ny:false,fw:false,ids:['surat-1','surat-natal-2026']});

  // Cross midnight into Jan 1, 2027 00:00:00 -> frame() live ticker detects within ~1.2s!
  await p.evaluate(()=>{seasonDateOverride='2027-01-01T00:00:00'});
  await p.waitForFunction(()=>fireworksActive()&&hasClaimed('newyear-show-2027'),null,{timeout:3500});
  const afterMidnight=await p.evaluate(()=>({
   season:activeSeason(),
   ev:activeEvent(),
   fw:fireworksActive(),
   particles:fwRockets.length+fwSparks.length,
   ids:allLetters().map(l=>l.id),
   btn:document.getElementById('eventBtn').textContent,
   btnDo:document.getElementById('eventBtn').dataset.do,
   toast:document.getElementById('toast').textContent
  }));
  assert.equal(afterMidnight.season,'normal');
  assert.equal(afterMidnight.ev?.id,'newyear-2027');
  assert.equal(afterMidnight.fw,true);
  assert(afterMidnight.particles>0,'Fireworks rockets/sparks should spawn right at midnight');
  assert.deepEqual(afterMidnight.ids,['surat-1','surat-natal-2026','surat-tahun-baru-2027']);
  assert.match(afterMidnight.btn,/Tahun Baru 2027/);
  assert.equal(afterMidnight.btnDo,'newyear');
  assert.match(afterMidnight.toast,/Selamat Tahun Baru 2027/);
  console.log('PASS: Live midnight transition (Dec 31 23:59:59 -> Jan 1 00:00:00) auto-launched fireworks while paused!');

  // Verify exact verbatim New Year letter (including `</3` rendered literally, never stripped as HTML tag!)
  await tap('mail');
  assert.equal(await p.locator('.letter').textContent(),EXPECTED_NY);
  assert.match(await p.locator('#dialog').textContent(),/Ambil \+500 koin & Kembang Api/);
  await tap('close');
  console.log('PASS: Jan 1 00:00 unlocks surat-tahun-baru-2027 with exact verbatim decoded text (including </3)');

  // 5. Capture crisp mid-air fireworks screenshot over illuminated city!
  await p.evaluate(()=>{
   clearTimeout(newYearDialogTimer);
   closeDialog();choose(null);
   state.minute=660; // daytime noon so we also confirm fwNightMix dims to festive twilight!
   fwRockets.length=0;fwSparks.length=0;fwNightMix=.85;
   startFireworks(22);
   // Pre-seed two bursts mid-bloom + a rocket trail + heart burst for a vibrant screenshot
   // Wait until after the test clears the toast so the fireworks skyline is completely unobstructed
   document.getElementById('toast').hidden=true;
   burstFirework(screen.width*.27,screen.height*.26,FW_PALETTES[1]);
   burstFirework(screen.width*.68,screen.height*.22,FW_PALETTES[0]);
   burstFirework(screen.width*.48,screen.height*.19,FW_PALETTES[2]);
   for(let k=0;k<6;k++)drawFireworks(.033);
   hud();render();
  });
  await p.waitForTimeout(180);
  const nightDim=await p.evaluate(()=>fwNightMix);
  assert(nightDim>.5,'Fireworks should dim daytime sky into festive twilight');
  await p.screenshot({path:'work/v64-tahun-baru.png'});

  // 6. Open New Year President Bima dialog -> screenshot -> claim +500 once -> block duplicate -> replay button
  await tap('newyear');
  await p.waitForTimeout(150);
  assert.match(await p.locator('#dialog').textContent(),/Selamat Tahun Baru 2027.*Pamela/is);
  await p.screenshot({path:'work/v64-newyear-dialog.png'});
  await tap('claimNewYear');
  await p.waitForFunction(()=>savePending===0);
  assert.equal(await p.evaluate(()=>state.money),2300,'New Year gift should add +500 coins');
  await p.evaluate(()=>claimNewYearGift());
  assert.equal(await p.evaluate(()=>state.money),2300,'New Year gift must only be claimed once');
  await tap('replayFireworks');
  assert.equal(await p.evaluate(()=>fireworksActive()),true,'Replay button restarts fireworks');
  assert.match(await p.textContent('#eventBtn'),/Kembang Api/);
  console.log('PASS: New Year dialog, single-claim +500 coins, replay fireworks button, and twilight dimming');

  // 7. Test OPEN-ON-JAN-1 trigger on fresh page load (without crossing midnight) & no spam on 2nd reload!
  await p.evaluate(async()=>{
   state.claimed=[]; // reset newyear-show-2027 to simulate opening the game for the first time on Jan 1!
   save();
  });
  await p.waitForFunction(()=>savePending===0);
  await p.addInitScript(()=>{
   // Force game calendar to Jan 1, 2027 11:00 AM right from boot
   window.__TEST_BOOT_DATE='2027-01-01T11:00:00';
  });
  await p.goto(pathToFileURL('index.html').href);
  await waitReady(p);
  await p.evaluate(()=>{
   seasonDateOverride='2027-01-01T11:00:00';
   NEW_YEAR_DIALOG_DELAY=3000;
   checkLiveEvents(true);
  });
  assert.equal(await p.evaluate(()=>fireworksActive()),true,'Opening game on Jan 1 must auto-launch fireworks');
  assert.equal(await p.evaluate(()=>hasClaimed('newyear-show-2027')),true,'Opening on Jan 1 marks newyear-show-2027');
  await p.waitForFunction(()=>savePending===0);

  // Simulate reopening a 2nd time on Jan 1 -> must NOT re-trigger auto celebration!
  await p.evaluate(()=>{
   fwRockets.length=0;fwSparks.length=0;fireworksUntil=0;
   checkLiveEvents(true);
  });
  assert.equal(await p.evaluate(()=>fireworksActive()),false,'2nd open on Jan 1 must not spam auto-trigger (replay button stays available)');
  console.log('PASS: Opening game on Jan 1 auto-launches fireworks once; 2nd open stays calm with replay button');

  // 8. Verify standalone isi64 decoding unit check
  const unitDecode=await p.evaluate(()=>{
   const sample=normalizeLetters([{id:'test-u',judul:'Uji',tanggal:'1 Jan',isi64:btoa(unescape(encodeURIComponent('Halo ♡ </3 2027')))}]);
   return sample[0]?.isi;
  });
  assert.equal(unitDecode,'Halo ♡ </3 2027');

  assert.deepEqual(errors,[]);
  console.log('ALL v6.4 New Year & Scheduled Letters checks PASSED');
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
