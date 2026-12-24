// Run after node build.cjs with Playwright available. BROWSER_BIN is optional.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
fs.mkdirSync('work',{recursive:true});
async function main(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
 const context=await browser.newContext({viewport:{width:1366,height:768},offline:true});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const read=f=>page.evaluate(f);
 const click=id=>page.locator('[data-do="'+id+'"]').first().click({timeout:2500});
 const shot=async id=>{await page.waitForTimeout(200);await page.screenshot({path:'work/'+id+'.png'})};
 const plot=async(i,j,dy=0)=>{
  const [x,y]=await page.evaluate(([i,j,dy])=>{
   const [x,y]=project(i,j);
   return [x*innerWidth/screen.width,(y+dy)*innerHeight/screen.height]
  },[i,j,dy]);
  await page.mouse.click(x,y)
 };
 await page.goto(pathToFileURL('Kota Amora.html').href);
 await page.waitForFunction(()=>!!document.querySelector('#clock strong'),null,{timeout:3000});
 await click('pause');await shot('desktop');
 assert(await read(()=>$('cityName').offsetWidth===$('cityName').scrollWidth));
 await click('quest');await click('go');await plot(-3,3);await plot(4,0);
 assert.equal(await read(()=>state.built.home),2);
 await click('undo');assert.equal(await read(()=>state.built.home),1);
 await plot(4,0);await click('cancel');
 await click('quest');await click('claim');await click('close');
 assert.equal(await read(()=>state.money),12300);
 await page.reload();await click('pause');assert.equal(await read(()=>state.quest),1);
 await plot(4,0,-9);await click('upgrade');assert.equal(await read(()=>state.cells['4,0'].l),2);
 await click('group-Bongkar');await plot(4,0,-10);await click('confirmRemove');
 assert.equal(await read(()=>!!state.cells['4,0']),false);
 await click('undo');await click('cancel');
 await click('manage');await page.locator('#bus').check();await page.locator('#tax').fill('6');await click('apply');
 assert(await read(()=>state.tax===6&&state.bus&&city.happy>=95));
 await click('settings');
 const [file]=await Promise.all([page.waitForEvent('download'),click('download')]);
 await file.saveAs('work/test-save.json');
 await click('reset');await click('resetYes');
 assert.equal(await read(()=>state.quest),0);
 await click('settings');await page.setInputFiles('#import','work/test-save.json');await page.click('#confirmImport');
 assert.equal(await read(()=>state.quest),1);
 await click('personal');
 await page.fill('#inputMayor','Bunga');await page.fill('#inputName','Kota Melati');
 const msg='Selamat pagi, sayang ♡\n& $1 <3 </script>';
 await page.fill('#inputNote',msg);
 const [gift]=await Promise.all([page.waitForEvent('download'),click('present')]);
 await gift.saveAs('work/gift-test.html');
 await page.goto(pathToFileURL('work/gift-test.html').href);
 assert.equal(await read(()=>state.mayor),'Bunga');assert.equal(await read(()=>state.quest),0);
 await click('mail');assert.equal(await page.locator('.letter').textContent(),msg);await click('close');
 console.log('PASS: building, undo, reward, reload, upgrade, demolition, tax, backup and offline gift');
 await page.setViewportSize({width:390,height:844});await click('pause');await shot('phone');
 await click('quest');await click('go');await shot('phone-build');
 await page.mouse.click(195,422);await click('find');await page.mouse.click(195,422);
 assert.equal(await read(()=>state.built.home),2);
 await click('cancel');await click('group-Layanan');await shot('phone-services');
 for(const viewport of [[320,640],[375,667],[768,1024],[844,390],[1024,768],[1280,720],[1920,1080]]){
  await page.setViewportSize({width:viewport[0],height:viewport[1]});
  await page.waitForTimeout(90);
  const issues=await read(()=>{
   const list=['#build','#profile','#stats','#clockBox','#quick','#mapControl'].map(s=>document.querySelector(s).getBoundingClientRect()).filter(a=>a.width>0);
   const bad=[];
   list.forEach((a,i)=>{
    if(a.x<0||a.right>innerWidth||a.y<0||a.bottom>innerHeight)bad.push('outside '+i);
    for(let j=0;j<i;j++){
     const b=list[j];
     if(a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y)bad.push('overlap '+i+' '+j);
    }
   });return bad
  });
  assert.deepEqual(issues,[],JSON.stringify([viewport,issues]));
 }
 await click('cancel');await click('center');
 await read(()=>{state.minute=1220;hud()});await shot('night');
 await click('group-Jalan');
 await read(()=>{camera.x=0;camera.y=515});
 await page.waitForTimeout(100);
 await page.mouse.move(960,515);await page.mouse.down();await page.mouse.move(1220,645,{steps:8});await page.mouse.up();
 assert(await read(()=>state.built.road>=3));
 await click('cancel');await click('center');await click('speed');
 await read(()=>{state.minute=1435});await page.waitForTimeout(650);
 assert.equal(await read(()=>state.day),2);assert.deepEqual(errors,[]);
 console.log('PASS: mobile construction, road drag, time and daily income');
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e.message.slice(0,400),e.stack.split('\n').slice(-2));process.exitCode=1});
