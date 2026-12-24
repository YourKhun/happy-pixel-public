// Exercise browser touch events at phone sizes without using a player's storage.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const target=process.argv[2]||pathToFileURL('index.html').href;
async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const cdp=await p.context().newCDPSession(p);
  const wait=ms=>p.waitForTimeout(ms);
  const gesture=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:points.map(([x,y],id)=>({id,x,y}))});
  const tap=key=>p.locator('[data-do="'+key+'"]').first().tap();
  const read=fn=>p.evaluate(fn);
  const check=async()=>{const v=await read(()=>({cash:state.money,count:Object.keys(state.cells).length,
    panel,job:pending?.t,n:pending?.points.length,camera}));return v};
  const city=async(cash,count,panel=null)=>{const s=await check();assert.deepEqual([s.cash,s.count,s.panel],[cash,count,panel]);return s};
  const shot=async label=>{await wait(175);await p.screenshot({path:'work/stage2-'+label+'.png'})};
  const anchor=(x,y)=>p.evaluate(([x,y])=>unproject(x*screen.width/innerWidth,y*screen.height/innerHeight),[x,y]);
  const viewport=async(width,height)=>{await p.setViewportSize({width,height});await wait(140)};
  const drag=async(a,b,delay=0)=>{
   await gesture('Start',a);if(delay)await wait(delay);
   for(let k=1;k<=5;k++)await gesture('Move',a.map((v,i)=>v+(b[i]-v)*k/5));
   await gesture('End');await wait(75)
  };
  const point=(i,j,dy=0)=>p.evaluate(([i,j,dy])=>{const [x,y]=project(i,j);return [x*innerWidth/screen.width,(y+dy)*innerHeight/screen.height].map(Math.round)},[i,j,dy]);
  const cell=async(i,j,dy=0)=>p.touchscreen.tap(...await point(i,j,dy));
  const ready=async()=>{await p.waitForSelector('#clock strong');await p.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6000});await wait(120)};
  const r=await p.goto(target);if(/^http/.test(target))assert.equal(r.status(),200);
  await ready();await p.fill('#introMayor','Nara');await p.fill('#introCity','Happy Pixel');await tap('guideIntro');await tap('guideNext');await tap('close');await tap('cancel');await city(5000,0);
  assert((await p.locator('#landscape').getAttribute('aria-label'))==='Layar penuh');
  await tap('group-Jalan');await drag([380,157],[506,198]);
  const a=await city(5000,0);assert(a.camera.x<-80);assert(a.camera.y<-30);
  const from=await anchor(340,160);
  await gesture('Start',[280,160],[400,160]);await gesture('Move',[287,180],[503,180]);await wait(140);
  const to=await anchor(395,180);
  assert(Math.hypot(to[0]-from[0],to[1]-from[1])<.05,'Midpoint drift');
  assert((await check()).camera.zoom>1.71);
  await gesture('End',[287,180]);
  await gesture('Move',[300,189]);await gesture('End');await wait(80);
  await city(5000,0);
  await gesture('Start',[260,120],[520,120]);await gesture('Move',[310,170],[470,170]);await gesture('End');
  assert((await check()).camera.zoom<1.15);
  await gesture('Start',[356,134]);await wait(390);await gesture('Cancel');await city(5000,0);
  await tap('center');await wait(110);
  console.log('PASS: pan while building, moving pinch anchor, zoom in/out, finger lift and cancelled long press');
  await drag(await point(-2,0),await point(1,0),380);
  assert.equal((await city(5000,0,'review')).n,4);
  await shot('road');
  assert.equal(await read(()=>document.querySelector('.reviewPrice').textContent.includes('4.800')),true);
  await tap('close');await city(5000,0);
  await drag(await point(-2,0),await point(1,0),380);
  await tap('confirmBuild');await city(4800,4,'president');
  await tap('guideNext');await tap('cancel');await tap('group-Hunian');await tap('center');await wait(110);
  await cell(0,-1);await city(4800,4,'review');await shot('house');
  await tap('close');await city(4800,4);
  await cell(0,-1);await viewport(390,844);await city(4800,4,'review');await shot('portrait-review');
  await tap('confirmBuild');await city(4450,5);
  await tap('cancel');await shot('portrait');
  assert(await p.locator('#landscape').isVisible());
  await viewport(844,390);await tap('group-Bongkar');
  await drag([350,150],[408,156]);await city(4450,5);
  await tap('center');await wait(130);await cell(0,-1,-8);
  await city(4450,5,'review');await shot('remove');
  await tap('close');await city(4450,5);
  await tap('cancel');await cell(0,-1,-8);await tap('remove');
  await city(4450,5,'review');await tap('confirmRemove');await city(4625,4);
  await p.reload();await ready();await city(4625,4,'president');
  await tap('guideNext');await tap('cancel');await city(4625,4);
  console.log('PASS: multi-road total, preview, rotation, cancel, build, both demolition paths, balance and reload');
  for(const [w,h] of [[320,640],[375,812],[390,844],[568,320],[640,360],[667,375],[740,320],[844,390],[915,412],[1280,720]]){
   await viewport(w,h);
   for(const mode of ['dock','services']){
    if(mode==='services')await tap('group-Layanan');
    if(w===640&&mode==='services')await shot('small');
    const bad=await read(()=>{
     const items=['#profile','#stats','#clockBox','#landscape','#quick','#mapControl','#dock','#build'].map(id=>({id,...document.querySelector(id).getBoundingClientRect().toJSON()})).filter(a=>a.width>0);
     const problems=[];
     for(const [i,a] of items.entries()){
      if(a.x<-.5||a.y<-.5||a.bottom>innerHeight+.5||a.right>innerWidth+.5)problems.push('outside '+a.id);
      for(const b of items.slice(0,i))if(a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y)problems.push('overlap '+a.id+' '+b.id);
     }
     return problems
    });
    assert.deepEqual(bad,[],[w,h,mode,JSON.stringify(bad)].join(' '));
    if(mode==='services')await tap('cancel');
   }
  }
  await viewport(390,844);
  await tap('landscape');await wait(350);
  const fullscreen=await read(()=>!!document.fullscreenElement);
  if(fullscreen){await tap('landscape');await wait(200)}
  assert.deepEqual(errors,[]);
  console.log('PASS: 10 viewport sizes; fullscreen entry = '+fullscreen);
 }finally{await browser.close()}
}
fs.mkdirSync('work',{recursive:true});
run().catch(e=>{console.error(e.message.slice(0,430),e.stack.split('\n').slice(-3));process.exitCode=1})
