'use strict';
// Offline regression test. Only a local loopback server and NEW OS-temp browser profiles.
// Run: NODE_PATH=<playwright node_modules> BROWSER_BIN=<Chrome or Brave binary> node tests/save-reopen.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..'),model='HappyPixelPublic',key='happy-pixel-public.pending.original';
const profiles=[],contexts=new Set();
let port;
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 const send=(type,data)=>{res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(data)};
 if(pathname==='/embed')return send('text/html','<!doctype html><iframe title="Happy Pixel" width="100%" height="750" sandbox="allow-scripts allow-same-origin allow-popups allow-downloads" src="http://127.0.0.1:'+port+'/index.html"></iframe>');
 const name=pathname==='/'?'index.html':pathname.slice(1);
 if(!['index.html','sw.js','surat.json','manifest.webmanifest'].includes(name)&&!/^icons\/[a-z0-9-]+\.png$/.test(name)){res.writeHead(404);return res.end()}
 const p=path.join(root,name);
 if(!fs.existsSync(p)){res.writeHead(404);return res.end()}
 send(name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.png')?'image/png':name.endsWith('.js')?'text/javascript':'application/json',fs.readFileSync(p));
});
const newProfile=()=>{const p=fs.mkdtempSync(path.join(os.tmpdir(),'happy-pixel-save-test-'));profiles.push(p);return p};
async function open(profile,embedded=false,init){
 const ctx=await chromium.launchPersistentContext(profile,{executablePath:process.env.BROWSER_BIN||undefined,headless:true,args:['--mute-audio','--no-first-run'],viewport:{width:1100,height:810}});
 contexts.add(ctx);
 await ctx.route('**/*',route=>{
  const u=new URL(route.request().url());
  return (['localhost','127.0.0.1'].includes(u.hostname)&&u.port===String(port))||['data:','blob:'].includes(u.protocol)?route.continue():route.abort()
 });
 if(init)await ctx.addInitScript(init);
 const page=ctx.pages()[0]||await ctx.newPage();
 await page.goto(embedded?'http://localhost:'+port+'/embed':'http://127.0.0.1:'+port+'/index.html');
 const f=embedded?await (await page.waitForSelector('iframe')).contentFrame():page.mainFrame();
 await f.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&typeof homeOpen!=='undefined'&&homeOpen,null,{timeout:20000});
 return {ctx,page,f};
}
async function close(c){await c.close();contexts.delete(c)}
async function createFixture(f){
 await f.evaluate(()=>{
  if(!['127.0.0.1','localhost'].includes(location.hostname))throw Error('Fixture scope');
  state.named=true;state.mayor='Fixture';state.name='Willow Test';state.tutorial='done';state.day=12;state.money=7777;
  state.cells={'0,0':{t:'road',x:0,y:0,l:1,w:1}};changed();
 });
 await f.waitForFunction(()=>savePending===0&&lastSaved>0);
}
async function confirmFixture(f){
 const actual=await f.evaluate(()=>({name:state.name,day:state.day,money:state.money,road:state.cells['0,0']?.t,
  home:document.getElementById('homePlay').textContent.trim(),blocked:storageBlocked}));
 assert.deepEqual(actual,{name:'Willow Test',day:12,money:7777,road:'road',home:'CONTINUE',blocked:false});
}
async function rewritePrimary(f,value){
 await f.evaluate(value=>new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
  if(value===null)tx.objectStore(STORE).delete(slot);else tx.objectStore(STORE).put(value,slot)
 }),value);
}
async function getRaw(f){return f.evaluate(()=>new Promise((resolve,reject)=>{
 const r=indexedDB.open(DB_NAME,1);r.onsuccess=()=>{const cn=r.result,q=cn.transaction(STORE).objectStore(STORE).get(slot);
 q.onsuccess=()=>{resolve(q.result);cn.close()};q.onerror=()=>reject(q.error)};r.onerror=()=>reject(r.error)
}))}
(async()=>{
 await new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',r)});
 port=server.address().port;
 try{
  const normal=newProfile();let x=await open(normal);
  assert.equal(await x.f.evaluate(()=>localStorage.getItem(recoveryKey)),null,'fresh menu must not create an empty save');
  await createFixture(x.f);
  const mirror=await x.f.evaluate(()=>localStorage.getItem(recoveryKey));assert.equal(JSON.parse(mirror).name,'Willow Test');
  await close(x.ctx);x=await open(normal);await confirmFixture(x.f);await close(x.ctx);
  console.log('PASS browser quit/relaunch, city/road/balance and Continue, durable mirror.');
  // Model a three-day gap by seeding BOTH fixture stores before reading the game (no device-clock changes).
  const age=newProfile();x=await open(age);await createFixture(x.f);
  const older=await x.f.evaluate(()=>({...state,version:2,lastPlayedAt:Date.now()-3*86400000,maxTime:Date.now()-3*86400000}));
  // Stop only this disposable page from autosaving during fixture seeding/shutdown.
  await x.f.evaluate(()=>storageBlocked=true);
  await rewritePrimary(x.f,older);
  await x.f.evaluate(({key,older})=>localStorage.setItem(key,JSON.stringify(older)),{key,older});
  await close(x.ctx);x=await open(age);await confirmFixture(x.f);await close(x.ctx);
  console.log('PASS three-day-old fixture retains identity, progress and Continue.');
  // Preserve a newer, incompatible primary while recovering an older valid local mirror.
  x=await open(normal);await confirmFixture(x.f);await x.f.waitForFunction(()=>savePending===0);
  await x.f.evaluate(()=>storageBlocked=true);
  const FUTURE={version:999,marker:'PROTECTED'};await rewritePrimary(x.f,FUTURE);await close(x.ctx);
  x=await open(normal);await confirmFixture(x.f);assert.deepEqual(await getRaw(x.f),FUTURE);
  assert.equal(await x.f.evaluate(()=>canWriteIDB),false);await close(x.ctx);
  console.log('PASS unknown schema preserved, valid mirror recovered without JSON import.');
  const unavailable=()=>{Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('Test database unavailable','InvalidStateError')}})};
  x=await open(normal,false,unavailable);await confirmFixture(x.f);
  assert.equal(await x.f.evaluate(()=>savedInMirror),true);await close(x.ctx);
  const empty=newProfile();x=await open(empty,false,unavailable);
  assert.equal(await x.f.evaluate(()=>storageBlocked),true);
  assert.equal(await x.f.locator('#homePlay').innerText(),'RETRY SAVE');
  assert.equal(await x.f.evaluate(()=>{save();return localStorage.getItem(recoveryKey)}),null);await close(x.ctx);
  console.log('PASS read failure cannot write a blank city; retry instead of Start Game.');
  // Missing IDB entry with valid mirror => restore IDB in place. Broken mirror may not be overwritten.
  x=await open(age);await confirmFixture(x.f);await x.f.waitForFunction(()=>savePending===0);
  await x.f.evaluate(()=>storageBlocked=true);await rewritePrimary(x.f,null);await close(x.ctx);
  x=await open(age);await confirmFixture(x.f);await x.f.waitForFunction(()=>savePending===0);
  assert.equal((await getRaw(x.f)).name,'Willow Test');
  await x.f.evaluate(()=>{storageBlocked=true;localStorage.setItem(recoveryKey,'BAD ORIGINAL')});
  assert.equal(await x.f.evaluate(()=>localStorage.getItem(recoveryKey)),'BAD ORIGINAL');
  // Test malformed data on the next page load without relying on the browser flushing a
  // deliberately-corrupt localStorage seed to disk during immediate automated shutdown.
  await x.page.reload();await x.f.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&homeOpen);
  await confirmFixture(x.f);assert.equal(await x.f.evaluate(()=>canWriteMirror),false);
  assert.equal(await x.f.evaluate(()=>localStorage.getItem(recoveryKey)),'BAD ORIGINAL');await close(x.ctx);
  console.log('PASS missing DB recovered; corrupt mirror preserved and primary survives.');
  const embed=newProfile();x=await open(embed,true);
  assert.equal(await x.f.locator('#homeSaveInfo').isVisible(),true);
  if(await x.f.evaluate(()=>storageBlocked)){
   console.log('EMBED browser explicitly restricts storage; guarded retry shown.');
  }else{
   await createFixture(x.f);await close(x.ctx);x=await open(embed,true);
   if(await x.f.evaluate(()=>state.name==='Willow Test')){
    await confirmFixture(x.f);console.log('PASS local cross-site iframe persists through full browser relaunch.');
   }else{
    console.log('LIMIT browser evicted/partitioned fixture after relaunch; the embed offers standalone play and backup guidance. Web storage cannot recover a removed origin.');
   }
  }
  await x.f.locator('#homeSaveInfo').click();
  // A visible DOM element may still be underneath the Home screen.
  // Check pointer access without navigating away from loopback.
  await x.f.locator('#dialog a[href="https://yourkhun.github.io/happy-pixel-public/"]').click({trial:true,timeout:5000});
  await x.f.locator('#dialog [data-do="pasteCode"]').click({trial:true,timeout:5000});
  await x.f.locator('#dialog [data-do="close"]').first().click({timeout:5000});
  await x.f.locator('#homeSaveInfo').click({trial:true,timeout:5000});
  await close(x.ctx);
  console.log('PASS embed has explicit separate-storage standalone fallback; no auto-redirect.');
 }finally{
  for(const c of contexts)try{await c.close()}catch{}
  await new Promise(r=>server.close(r));
  for(const p of profiles)if(path.dirname(p)===os.tmpdir()&&path.basename(p).startsWith('happy-pixel-save-test-'))try{fs.rmSync(p,{recursive:true,force:true})}catch{}
 }
})().catch(e=>{console.error(e);process.exitCode=1});
