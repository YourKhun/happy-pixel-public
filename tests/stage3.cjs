// Run the President's tutorial from a clean visitor profile using touch input.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const url=process.argv[2]||pathToFileURL('index.html').href;
fs.mkdirSync('work',{recursive:true});
async function run(){
 const b=await chromium.launch({executablePath:process.env.BROWSER_BIN});
 try{
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(5000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const touch=action=>p.locator('[data-do="'+action+'"]:visible').first().tap();
  const ready=async()=>{await p.waitForSelector('#day strong');await p.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6000});await p.waitForTimeout(180)};
  const reload=async()=>{await p.reload();await ready()};
  const size=async(width,height)=>{await p.setViewportSize({width,height});await p.waitForTimeout(160)};
  const shot=async n=>{await p.waitForTimeout(185);await p.screenshot({path:'work/tutorial-'+n+'.png'})};
  const check=async (title,step)=>{
   const d=p.locator('.presidentDialog');
   await d.waitFor({state:'visible'});
   assert.equal(await d.locator('h2').textContent(),title);
   assert.equal(await d.locator('small').textContent(),step+' / 7');
   assert.equal(await d.locator('.speaker').textContent(),'Presiden Bima');
   assert.equal(await d.locator('.presidentImage img').count(),1);
  };
  const place=async t=>{
   const info=await p.evaluate(()=>({t:mode,pos:guideTarget&&project(...guideTarget),size:[screen.width,screen.height]}));
   assert.equal(info.t,t);
   assert(info.pos,'No suggested tile');
   const {width,height}=p.viewportSize();
   const pt=info.pos.map((v,i)=>Math.round(v*(i?height:width)/info.size[i]));
   assert.equal(await p.evaluate(pt=>document.elementFromPoint(...pt).id,pt),'view','Suggestion must be tappable');
   await p.touchscreen.tap(...pt);
   await touch('confirmBuild')
  };
  await p.goto(url);
  await p.waitForSelector('body > div:not([id]) > canvas[width="64"][height="48"]',{timeout:2500});
  await ready();
  // Step 0: Naming intro (unskippable, requires both mayor & city name)
  await p.locator('.presidentDialog').waitFor({state:'visible'});
  assert.equal(await p.locator('[data-do="guideSkip"]').count(),0);
  await touch('guideIntro');
  assert.match(await p.textContent('#introErr'),/Isi nama/);
  await p.fill('#introMayor','Cinta');
  await p.fill('#introCity','Kota Awan');
  await touch('guideIntro');
  await check('Jalan pertama',1);
  assert.equal(await p.textContent('#cityName'),'Kota Awan');
  assert.match(await p.locator('.presidentDialog p').textContent(),/Wali Kota Cinta/);
  for(const [w,h] of [[320,568],[390,844],[568,320],[640,360],[844,390],[1366,768]]){
   await size(w,h);
   const layout=await p.evaluate(()=>{
    const d=document.querySelector('#dialog'),r=d.getBoundingClientRect();
    return r.top>=0&&r.bottom<=innerHeight&&d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1
   });
   assert(layout,'Dialog overflow '+w+'x'+h);
  }
  await size(844,390);
  await shot('start');
  // Unskippable tutorial: no skip button, and neither Escape nor backdrop click dismisses it.
  assert.equal(await p.locator('[data-do="guideSkip"]').count(),0);
  await p.keyboard.press('Escape');
  await p.mouse.click(4,4);
  await check('Jalan pertama',1);
  await touch('guideNext');await touch('close');
  assert.equal(await p.textContent('#stat0'),'5.000');
  await touch('president');await touch('guideNext');await touch('confirmBuild');
  await check('Kantor Wali Kota',2);await touch('guideNext');await shot('hall-hint');
  await place('hall');
  await check('Tiga rumah',3);await touch('guideNext');await shot('hint');
  await place('home');assert.match(await p.textContent('#presidentGuide'),/1\/3/);
  await place('home');assert.match(await p.textContent('#presidentGuide'),/2\/3/);
  await touch('undo');assert.match(await p.textContent('#presidentGuide'),/1\/3/);
  await reload();await check('Tiga rumah',3);await shot('resume');
  await size(390,844);await touch('guideNext');await place('home');await shot('second');await place('home');
  await check('Air dan listrik',4);await shot('water');
  await touch('guideNext');await place('water');await check('Air dan listrik',4);
  await reload();await check('Air dan listrik',4);
  await touch('guideNext');await place('power');
  await check('Toko roti',5);await touch('guideNext');await place('shop');
  await size(640,360);await check('Taman warga',6);await touch('guideNext');await place('park');
  await check('Klinik',7);await touch('guideNext');await place('clinic');
  await check('Kota kita siap!',7);await shot('complete');
  await touch('close');await reload();
  const result=await p.evaluate(()=>({count:city.count,money:state.money,isolated:city.isolated,status:state.tutorial,dialog:panel,name:state.name,mayor:state.mayor}));
  assert.deepEqual(result,{count:{road:4,hall:1,home:3,water:1,power:1,shop:1,park:1,clinic:1},money:1150,isolated:0,status:'done',dialog:null,name:'Kota Awan',mayor:'Cinta'});
  assert.deepEqual(errors,[]);
  console.log('PASS: 6 screen sizes, naming intro, unskippable, cancel, undo, free 2x2 hall, three homes, both utilities, bakery, park, 2x2 clinic, +1000 bonus, completion, reload. Balance '+result.money);
 }finally{await b.close()}
}
run().catch(e=>{console.error(e.message.slice(0,420),e.stack.split('\n').slice(-3));process.exitCode=1});
