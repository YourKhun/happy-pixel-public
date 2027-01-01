'use strict';
// Upgrade a temporary synthetic city from the previous release on the same
// loopback origin. Requires the corresponding release commit in local Git.
const {chromium}=require('playwright'),http=require('node:http'),assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const pub=process.cwd().endsWith('Public'),rev=pub?'7e9172d':'edcf204',from=pub?'1.3.0':'6.9.0',next=require('../package.json').version;
const {notes,notes_en}=require('../version.json');
const versions={};for(const file of ['index.html','sw.js'])versions[file]=cp.execFileSync('git',['show',rev+':'+file],{maxBuffer:2000000});
let live=false;
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 res.setHeader('Cache-Control','no-store');
 if(name==='surat.json')return res.end('[]');
 if(name==='version.json')return res.end(JSON.stringify({version:live?next:from,notes:live?notes:[],notes_en:live?notes_en:[]}));
 if(!['index.html','manifest.webmanifest','sw.js'].includes(name)&&!/^icons\/[a-z0-9-]+\.png$/.test(name)){
  res.statusCode=404;return res.end()
 }
 res.setHeader('Content-Type',name==='index.html'?'text/html;charset=utf-8':name==='sw.js'?'text/javascript':name.endsWith('png')?'image/png':'application/manifest+json');
 res.end(!live&&versions[name]||fs.readFileSync(name))
});
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true,args:['--mute-audio','--no-first-run']});
 try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const errors=[],page=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true});
 page.setDefaultTimeout(18000);
 page.on('pageerror',e=>errors.push(e.name));
 await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 async function ready(){
  await page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded&&!loadingOpen()&&!document.body.inert&&!savePending&&!checkingVersion);
  await page.evaluate(()=>{if(typeof homeOpen!=='undefined'&&homeOpen)startFromHome();closeDialog();paused=true});
 }
 await page.goto(origin+'/');await ready();
 assert.equal(await page.evaluate(()=>GAME_VERSION),from);
 const code=await page.evaluate(async()=>{
  state={...fresh(),name:'Upgrade QA',named:true,tutorial:'done',money:120000,xp:600,pop:96,minute:720};
  for(let x=-12;x<=12;x++)setCell(state,x,0,'road');
  for(let x=-10;x<10;x++)setCell(state,x,1,'home');
  setCell(state,-12,1,'solar');setCell(state,-11,1,'water');setCell(state,10,1,'stall');
  state.cells['-11,1'].l=2;
  state.xp=697;state.money=16789;state.claimed=['natal-2026','tutorial-bonus'];state.christmasTree={2026:true};
  changed();await save();await navigator.serviceWorker.ready;
  return encodeSaveCode(state);
 });
 await page.waitForFunction(()=>savePending===0);
 live=true;
 await page.evaluate(()=>checkVersion());
 await page.locator('#updateBanner').waitFor({state:'visible'});
 await Promise.all([page.waitForEvent('load'),page.locator('#updateNow').tap()]);
 await ready();
 await page.locator('#releaseDone').tap();
 const stateData=await page.evaluate(c=>{
  const old=decodeSaveCode(c);
  return [GAME_VERSION,state.money,state.xp,city.level,state.cells['9,1'].paid,price(state.cells['9,1']),old.cells['9,1'].paid,state.christmasTree[2026],state.claimed.includes('tutorial-bonus'),storageOK,savePending];
 },code);
 assert.deepEqual(stateData,[next,16789,697,7,1230,615,1230,true,true,true,0]);
 console.log('PASS update banner, PWA, existing city and HP3',from,'to',next,'XP 697 level 7, old refund 615');
 await page.locator('#quick [data-do="manage"]').tap();
 await page.evaluate(()=>{$('tax').value='15';$('tax').dispatchEvent(new Event('input'));$('preview').scrollIntoView({block:'center'})});
 await page.waitForTimeout(300);
 await page.screenshot({path:'work/priority45/manage.png'});
 const layout=await page.evaluate(()=>{
  const el=$('preview'),before=state.tax,net=calculate({...state,...policy()}).netIncome;
  const fits=el.scrollWidth<=el.clientWidth+1;
  return [fits,before,net];
 });
 assert.deepEqual(layout.slice(0,2),[true,9]);
 await page.locator('#dialog [data-do="apply"]').tap();
 assert.deepEqual(await page.evaluate(()=>[state.tax,city.netIncome]),[15,layout[2]]);
 await page.waitForFunction(()=>savePending===0);
 await page.locator('#quick [data-do="quest"]').tap();
 await page.waitForTimeout(350);
 await page.screenshot({path:'work/priority45/mission.png'});
 assert.match(await page.locator('#dialog').innerText(),/\+20 XP/);
 await page.locator('#dialog [data-do="claim"]').tap();
 assert.deepEqual(await page.evaluate(()=>[state.xp,state.money,state.quest,hasClaimed('quest-0')]),[717,17289,1,true]);
 await page.waitForFunction(()=>savePending===0);
 await page.reload();await ready();
 assert.deepEqual(await page.evaluate(()=>[state.tax,state.money,state.quest,state.xp,city.level]),[15,17289,1,717,8]);
 assert.deepEqual(errors,[]);
 console.log('PASS 360x740, applied tax, quest reward, reload level 8');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e.name,e.message.slice(0,300),e.stack.split('\n').find(s=>s.includes('upgrade-city')));process.exitCode=1});
