// Verification for Happy Pixel v6.1 procedural Web Audio engine:
// 1. AudioContext unlock on first interaction starts cozy seasonal BGM (snow in Dec, normal in July)
// 2. All 12 SFX types execute cleanly and create real Web Audio oscillators/noise without errors
// 3. Real UI interactions (dock/tool tap, build, coin collect, move, demolish, locked teaser) trigger expected SFX
// 4. Settings toggles (Musik latar / Efek suara) work independently and persist across reload
// 5. Tab hide (visibilitychange) cleanly stops the BGM scheduler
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
 const browser=await chromium.launch({
  executablePath:process.env.BROWSER_BIN,
  headless:true,
  args:['--autoplay-policy=no-user-gesture-required']
 });
 try{
  const ctx=await browser.newContext({viewport:{width:920,height:520},isMobile:true,hasTouch:true});
  const p=await ctx.newPage();
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));

  await p.addInitScript(()=>{
   window.__oscCount=0;
   window.__sfxLog=[];
   const origOsc=BaseAudioContext.prototype.createOscillator;
   BaseAudioContext.prototype.createOscillator=function(){
    window.__oscCount++;
    return origOsc.apply(this,arguments);
   };
  });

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

  // Instrument sfx() after scripts load
  await p.evaluate(()=>{
   const orig=window.sfx;
   window.sfx=function(kind,opts){
    window.__sfxLog.push({kind,opts:opts||null});
    return orig.apply(this,arguments);
   };
   seasonDateOverride='2026-12-24T12:00:00';
   state.tutorial='done';state.named=true;state.mayor='Salsa';state.name='Kota Melodi';
   state.claimed=['natal-2026'];
   state.cells={
    '-1,0':{x:-1,y:0,t:'road',l:1,paid:50},'0,0':{x:0,y:0,t:'road',l:1,paid:50},
    '1,0':{x:1,y:0,t:'road',l:1,paid:50},'2,0':{x:2,y:0,t:'road',l:1,paid:50},
    '0,1':{x:0,y:1,t:'home',l:1,paid:350,bank:2},
    '-1,-1':{x:-1,y:-1,t:'power',l:1,paid:920},
    '0,-1':{x:0,y:-1,t:'water',l:1,paid:850}
   };
   state.pop=30;state.money=4000;state.minute=660;
   closeDialog();paused=true;changed();[camera.x,camera.y]=coords(0,0);render();
  });

  // 1. First user interaction unlocks AudioContext & starts snow-themed BGM in December
  const beforeUnlock=await p.evaluate(()=>bgmState());
  assert.equal(beforeUnlock.music,true);
  assert.equal(beforeUnlock.sound,true);
  await tap('pause');
  await p.waitForTimeout(160);
  const decBgm=await p.evaluate(()=>({st:bgmState(),osc:window.__oscCount}));
  assert.equal(decBgm.st.unlocked,true,'AudioContext must unlock on first interaction');
  assert.equal(decBgm.st.running,true,'BGM scheduler must start after unlock');
  assert.equal(decBgm.st.theme,'snow','December must use snow music-box BGM theme');
  assert(decBgm.osc>0,'BGM and tap must create Web Audio oscillators');

  // Verify switching season to July flips BGM theme cleanly to 'normal'
  const julyTheme=await p.evaluate(()=>{
   seasonDateOverride='2026-07-15T12:00:00';
   bgmStep=0;bgmNextTime=audioCtx.currentTime;scheduleBgm();
   return bgmState().theme;
  });
  assert.equal(julyTheme,'normal','July must switch BGM theme to normal cozy town');
  // Restore December snow theme for consistency
  await p.evaluate(()=>{seasonDateOverride='2026-12-24T12:00:00';bgmStep=0;bgmNextTime=audioCtx.currentTime;scheduleBgm()});
  console.log('PASS: AudioContext unlock & seasonal BGM (snow in Dec, normal in July)');

  // 2. All 12 SFX types execute cleanly and generate Web Audio oscillators
  const allTypes=['tap','open','close','error','build','coin','pick','move','undo','demolish','upgrade','win'];
  const sfxCheck=await p.evaluate(list=>{
   const results={};
   for(const k of list){
    const before=window.__oscCount;
    sfx(k,k==='build'?{size:2,type:'hall'}:k==='coin'?{streak:3}:{});
    results[k]=window.__oscCount-before;
   }
   return results;
  },allTypes);
  for(const k of allTypes){
   assert(sfxCheck[k]>0,'SFX '+k+' must trigger at least 1 oscillator (got '+sfxCheck[k]+')');
  }
  console.log('PASS: All 12 SFX types create oscillators cleanly:',JSON.stringify(sfxCheck));

  // 3. Verify real UI actions trigger expected SFX hooks
  await p.evaluate(()=>{window.__sfxLog=[]});
  // Dock + Build 1x1 home
  await tap('group-Hunian');
  await tapTile(1,1);
  await tap('confirmBuild');
  await tap('cancel');
  // Locked teaser tap (Bisnis -> Pabrik)
  await tap('group-Bisnis');
  await tap('tool-factory_s');
  await tap('cancel');
  // Coin bubble tap collect
  const cb=await p.evaluate(()=>{render();return bubbles.find(b=>b.id==='0,1'&&b.type==='collect')});
  assert(cb,'Expected collect bubble on home 0,1');
  const cPt=await p.evaluate(([cx,cy])=>[Math.round(cx*innerWidth/screen.width),Math.round(cy*innerHeight/screen.height)],[cb.x,cb.y]);
  await p.touchscreen.tap(...cPt);
  await p.waitForTimeout(80);
  // Move home 1,1 -> 2,1
  await p.evaluate(()=>{[camera.x,camera.y]=coords(1,1);render()});
  await tap('group-Pindah');
  await tapTile(1,1);
  await tapTile(2,1);
  await tap('confirmMove');
  await tap('cancel');
  // Demolish home 2,1
  await p.evaluate(()=>{[camera.x,camera.y]=coords(2,1);render()});
  await tap('group-Bongkar');
  await tapTile(2,1);
  await tap('confirmRemove');
  await tap('cancel');
  // Open & close Settings dialog to verify 'open' SFX
  await tap('settings');
  await tap('close');

  const kinds=await p.evaluate(()=>window.__sfxLog.map(x=>x.kind));
  for(const expected of ['tap','open','build','close','error','coin','pick','move','demolish']){
   assert(kinds.includes(expected),'Real UI flow should trigger SFX "'+expected+'", got '+JSON.stringify(kinds));
  }
  console.log('PASS: Real UI actions trigger tap/open/build/close/error/coin/pick/move/demolish SFX');

  // 4. Settings buttons toggle Musik latar & Efek suara independently and persist across reload
  await tap('settings');
  const sText1=await p.locator('#dialog').textContent();
  assert.match(sText1,/Musik latar: Aktif/);
  assert.match(sText1,/Efek suara: Aktif/);

  // Turn off BGM only -> SFX stays on, BGM stops
  await tap('music');
  const afterMusicOff=await p.evaluate(()=>bgmState());
  assert.equal(afterMusicOff.music,false);
  assert.equal(afterMusicOff.sound,true);
  assert.equal(afterMusicOff.running,false,'BGM scheduler must stop when Musik latar disabled');
  assert.match(await p.locator('#dialog').textContent(),/Musik latar: Nonaktif/);

  // Turn off SFX only -> both off, calling sfx() emits 0 oscillators
  await tap('audio');
  const afterBothOff=await p.evaluate(()=>{
   const before=window.__oscCount;
   sfx('build',{size:2,type:'hall'});
   return {st:bgmState(),delta:window.__oscCount-before};
  });
  assert.equal(afterBothOff.st.sound,false);
  assert.equal(afterBothOff.delta,0,'Muted SFX must emit 0 oscillators');
  assert.match(await p.locator('#dialog').textContent(),/Efek suara: Nonaktif/);

  // Reload and confirm persistence in localStorage
  await p.reload();
  await waitReady(p);
  const afterReload=await p.evaluate(()=>bgmState());
  assert.equal(afterReload.music,false,'Music OFF must persist across reload');
  assert.equal(afterReload.sound,false,'SFX OFF must persist across reload');
  assert.equal(afterReload.running,false,'BGM must stay stopped after reload when off');

  // Re-enable both via Settings UI
  await tap('settings');
  await tap('music');
  await tap('audio');
  const reEnabled=await p.evaluate(()=>bgmState());
  assert.equal(reEnabled.music,true);
  assert.equal(reEnabled.sound,true);
  assert.equal(reEnabled.running,true,'BGM restarts immediately when Musik latar re-enabled');
  console.log('PASS: Settings toggles (Musik latar / Efek suara) work independently & persist across reload');

  // 5. Tab hide cleanly stops BGM scheduler without errors
  await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{value:true,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await p.evaluate(()=>bgmState().running),false,'Tab hide must stop BGM scheduler');
  await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{value:false,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.equal(await p.evaluate(()=>bgmState().running),true,'Tab visible must resume BGM scheduler');
  console.log('PASS: visibilitychange cleanly pauses and resumes BGM scheduler');

  assert.deepEqual(errors,[]);
 }finally{
  await browser.close();
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});
