// Smoke test against a new, isolated browser profile. No existing player's city is touched.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const target=process.argv[2]||pathToFileURL('index.html').href;
const timed=process.argv.includes('--timer');
const fs=require('node:fs');
fs.mkdirSync('work',{recursive:true});
async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const config={viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1};
  const ctx=await browser.newContext(config);
  const errors=[];ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const waitReady=async page=>{
   await page.waitForSelector('#clock strong',{timeout:5000});
   await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6000});
  };
  const start=async()=>{
   const page=await ctx.newPage();
   const r=await page.goto(target);
   if(/^http/.test(target))assert.equal(r.status(),200);
   await waitReady(page);
   return page
  };
  let p=await start();
  const value=fn=>p.evaluate(fn);
  const tap=act=>p.locator('[data-do="'+act+'"]').first().tap({timeout:2600});
  const reload=async()=>{await p.reload();await waitReady(p)};
  const tile=async(i,j,dy=0)=>{
   const [x,y]=await p.evaluate(([i,j,dy])=>{const [a,b]=project(i,j);return [a*innerWidth/screen.width,(b+dy)*innerHeight/screen.height]},[i,j,dy]);
   await p.touchscreen.tap(x,y)
  };
  const stored=async()=>{
   await p.waitForFunction(()=>savePending===0,null,{timeout:4000});
   return value(()=>readSlot())
  };
  assert.equal(await p.locator('[data-do="guideSkip"]').count(),0);
  await p.fill('#introMayor','Nara');await p.fill('#introCity','Happy Pixel');await tap('guideIntro');
  await tap('guideNext');await tap('close');await tap('cancel');
  const data=await stored();
  assert.equal(data.name,'Happy Pixel');assert.equal(data.money,5000);assert.equal(data.pop,0);
  assert.equal(data.version,2);assert.deepEqual(data.cells,{});
  assert.ok(data.lastPlayedAt>0);
  assert(await value(()=>document.title.startsWith('Happy Pixel')&&city.net.size===0&&bubbles.length===0&&hits.length===0));
  await p.screenshot({path:'work/stage1-landscape.png'});
  if(timed){
   const last=data.lastPlayedAt;
   await p.waitForTimeout(30800);
   const after=await stored();
   assert(after.lastPlayedAt-last>=29500&&after.minute>480);
   console.log('PASS: wall clock autosave, '+(after.lastPlayedAt-last)+' ms')
  }
  await tap('group-Jalan');await tile(2,0);await tap('confirmBuild');
  assert.equal((await stored()).cells['2,0'].t,'road');
  await tap('guideNext');await tap('cancel');await tap('group-Hunian');await tile(2,-1);await tap('confirmBuild');
  const before=await stored();
  assert.equal(before.cells['2,-1'].t,'home');assert.equal(before.money,4600);
  await p.close();p=await start();
  assert.equal((await stored()).money,4600);
  assert(await value(()=>city.linked(2,-1)&&city.beds===18));
  await tap('guideNext');await tap('cancel');
  await tap('group-Bongkar');await tile(2,-1,-6);await tap('confirmRemove');
  const afterRemove=await stored();
  assert.equal(afterRemove.money,4775);assert(!afterRemove.cells['2,-1']);
  await p.waitForTimeout(100);
  await value(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
  const afterHide=await stored();
  assert(afterHide.lastPlayedAt>afterRemove.lastPlayedAt);
  await reload();
  assert.equal((await stored()).money,4775);assert.equal(await value(()=>Object.keys(state.cells).length),1);
  await tap('guideNext');await tap('cancel');
  await tap('settings');
  assert.equal(await p.locator('[data-do="reset"]').count(),0);
  assert.equal(await p.locator('[data-do="present"]').count(),0);
  await p.locator('#dialog [data-do="personal"]').tap({timeout:2600});
  assert.equal(await p.locator('[data-do="present"]').count(),0);
  await tap('close');
  console.log('PASS: landscape, new game, build, close/reopen, demolition, minimize signal, single-account protection');
  await p.close();
  const old=await browser.newPage();
  await old.goto(pathToFileURL('Kota Amora.html').href);
  await old.waitForSelector('#clock strong',{timeout:4000});
  const json=await old.evaluate(()=>{state.money=7311;state.mayor='Ayu';state.day=4;return JSON.stringify(state)});
  await old.close();
  const other=await browser.newContext(config);
  await other.addInitScript(s=>{if(!localStorage.getItem('amora.1.original'))localStorage.setItem('amora.1.original',s)},json);
  p=await other.newPage();
  await p.goto(target);await waitReady(p);
  assert(await value(()=>state.money===7311&&state.day===4&&state.mayor==='Ayu'&&city.hall&&city.isolated===0&&state.version===2));
  assert.equal(await value(()=>localStorage.getItem('amora.1.original')),json);
  await tap('close');await reload();assert.equal((await stored()).money,7311);
  await tap('settings');
  assert.equal(await p.locator('[data-do="reset"]').count(),0);
  await tap('legacy');await p.locator('#confirmImport').tap();
  assert.equal((await stored()).money,7311);
  assert.equal(await value(()=>localStorage.getItem('amora.1.original')),json);
  console.log('PASS: V1 migration and restoration, untouched legacy original');
  await other.close();assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,360),e.stack.split('\n').slice(-3));process.exitCode=1})
