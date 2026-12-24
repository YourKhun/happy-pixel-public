const {chromium}=require('playwright');
const assert=require('node:assert/strict');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2};
  const a=await browser.newPage(phone);
  const errors=[];a.on('pageerror',e=>errors.push(e.message));
  const target=process.argv[2];
  const response=await a.goto(target,{timeout:30000});
  console.log('Guest request:',response.status(),new URL(a.url()).hostname,response.headers()['content-type']);
  assert.equal(response.status(),200);
  const waitReady=async page=>{
   await page.waitForSelector('#clock strong',{timeout:4500});
   await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6000});
  };
  const tap=(page,action)=>page.locator('[data-do="'+action+'"]').first().tap({timeout:4500});
  await waitReady(a);await tap(a,'guideSkip');await tap(a,'personal');
  const note='Untuk kamu, selamat bermain! ♡ 🌻\n& <3';
  await a.fill('#inputName','Kota Bunga');await a.fill('#inputMayor','Wali Kota');
  await a.fill('#inputNote',note);await tap(a,'present');
  const link=await a.locator('#giftURL').inputValue({timeout:4000});
  assert(link.startsWith(new URL(a.url()).origin+'/')&&link.includes('#hadiah='));
  const b=await browser.newPage(phone);b.on('pageerror',e=>errors.push(e.message));
  const guest=await b.goto(link);
  assert.equal(guest.status(),200);
  await waitReady(b);await tap(b,'guideSkip');await tap(b,'mail');
  assert.equal(await b.locator('.letter').textContent(),note);
  await tap(b,'close');await tap(b,'quest');await tap(b,'go');
  await b.touchscreen.tap(195,431);await tap(b,'confirmBuild');await tap(b,'cancel');
  await tap(b,'group-Hunian');await tap(b,'find');
  await b.touchscreen.tap(195,422);await tap(b,'confirmBuild');await tap(b,'find');await b.touchscreen.tap(195,422);await tap(b,'confirmBuild');
  await tap(b,'cancel');await tap(b,'quest');await tap(b,'claim');await tap(b,'close');
  await b.reload();await waitReady(b);
  assert.equal(await b.textContent('#cityName'),'Kota Bunga');
  assert.equal(await b.textContent('#stat0'),'4.750');
  assert.deepEqual(errors,[]);
  console.log('PASS: two independent phone sessions, direct play, personal gift, 2 houses, quest reward and saved city');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,320),e.stack.split('\n').slice(-2));process.exitCode=1});
