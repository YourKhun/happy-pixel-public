const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const fs=require('node:fs');
async function run(){
 const browser=await chromium.launch({executablePath:process.env.BROWSER_BIN,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const old=fs.existsSync('arsip/versi-2.html')?fs.readFileSync('arsip/versi-2.html'):execFileSync('git',['-C','sites/kota-amora','show','f5e8d44cc:dist/index.html']);
  const path='work/test-stage2-update.html';
  const check=async()=>{await page.waitForSelector('#clock strong',{timeout:4000});await page.waitForFunction(()=>![...document.body.children].some(e=>e.tagName==='DIV'&&!e.id&&e.style.zIndex==='99999'),null,{timeout:6000});await page.waitForTimeout(160)};
  const tap=key=>page.locator('[data-do="'+key+'"]').first().tap({timeout:3000});
  fs.writeFileSync(path,old);
  await page.goto(pathToFileURL(path).href);await check();
  await tap('group-Jalan');await page.touchscreen.tap(422,204);await tap('cancel');
  await tap('group-Hunian');await page.touchscreen.tap(492,169);
  await page.waitForFunction(()=>savePending===0);
  const before=await page.evaluate(()=>JSON.stringify(state.cells));
  assert.equal(await page.textContent('#stat0'),'4.600');
  fs.copyFileSync('index.html',path);
  await page.reload();await check();
  assert.equal(await page.evaluate(()=>JSON.stringify(state.cells)),before);
  assert.equal(await page.textContent('#stat0'),'4.600');
  assert.match(await page.textContent('#dialog'),/Kantor Wali Kota.*gratis/i);
  assert.equal(await page.locator('[data-do="guideSkip"]').count(),0);
  await tap('guideNext');await tap('cancel');await tap('settings');
  assert.match(await page.textContent('#dialog'),/Happy Pixel v\d+/);
  assert.equal(await page.locator('[data-do="reset"]').count(),0);
  console.log('PASS: V2 saved city loaded in v6.1 at Kantor Wali Kota step with cells and balance untouched');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,260),e.stack.split('\n').slice(-3));process.exitCode=1});
