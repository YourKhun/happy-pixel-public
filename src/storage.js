'use strict';
// Database schema and the game data format are versioned separately.
const DB_NAME='HappyPixelPublic', DB_SCHEMA=1, STORE='saves';
const recoveryKey='happy-pixel-public.pending.'+slot,legacyKey='happy-pixel-public.legacy.'+slot;
let db=null,loaded=false,legacyCity=null,storageBlocked=false,savePending=0,lastSaved=0;

function validate(s){
 const ok=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const validOffline=r=>r===undefined||r===null||(record(r)&&ok(r.coins,1e12)&&ok(r.minutes,480));
 const validOfflineDay=r=>r===undefined||r===null||(record(r)&&ok(r.start,Number.MAX_SAFE_INTEGER)&&ok(r.minutes,960));
 const validStrList=(a,max)=>a===undefined||(Array.isArray(a)&&a.length<=max&&a.every(v=>typeof v==='string'&&v.length<=80));
 const validPeak=p=>p===undefined||(record(p)&&Object.values(p).every(n=>ok(n,1e9)));
 const validTreeClaims=p=>p===undefined||(record(p)&&Object.entries(p).every(([yr,v])=>/^\d{4}$/.test(yr)&&+yr>=2020&&+yr<=2100&&typeof v==='boolean'));
 if(!record(s)||![1,SAVE_VERSION].includes(s.version)||!record(s.cells)||!record(s.built)||!record(s.collected)||
    !['name','mayor','note'].every(n=>typeof s[n]==='string'&&s[n].length<=800)||
    !['xp','day','money','pop','upgrades','grants','minute','quest','tax'].every(n=>ok(s[n],1e12))||
    !['bus','festival','read'].every(n=>typeof s[n]==='boolean')||
    s.minute>=1440||s.quest>missions.length||s.tax>20||s.tax<1||!Object.values(s.built).every(n=>ok(n,1e9))||
    (s.bizTax!==undefined&&(!ok(s.bizTax,20)||s.bizTax<1))||
    (s.pbbTax!==undefined&&!ok(s.pbbTax,10))||
    (s.lastPlayedAt!==undefined&&!ok(s.lastPlayedAt,Number.MAX_SAFE_INTEGER))||
    (s.maxTime!==undefined&&!ok(s.maxTime,Number.MAX_SAFE_INTEGER))||
    (s.peakUpgrades!==undefined&&!ok(s.peakUpgrades,1e9))||
    (s.named!==undefined&&typeof s.named!=='boolean')||
    (s.avatar!==undefined&&s.avatar!=='female'&&s.avatar!=='male')||
    !validTreeClaims(s.christmasTree)||
    !validPeak(s.peak)||!validOffline(s.offlineReward)||!validOfflineDay(s.offlineDay)||
    !validStrList(s.readLetters,500)||!validStrList(s.claimed,1000))throw Error('Format simpanan tidak didukung');
 const seenOcc=new Set(),seenTreeYears=new Set(),cells={};let halls=0,his=0;
 const christmasTree=s.christmasTree?{...s.christmasTree}:{};
 const claimed=Array.isArray(s.claimed)?[...new Set(s.claimed)]:[];
 for(const cid of claimed){
  const m=/^natal-(\d{4})$/.exec(cid);
  if(m&&+m[1]>=2020&&+m[1]<=2100)christmasTree[m[1]]=true;
 }
 for(const [k,b] of Object.entries(s.cells)){
  const w=b?.w===undefined?1:b.w;
  if(!record(b)||typeof b.t!=='string'||!Array.isArray(types[b.t])||b.t==='clear'||b.t==='move'||lockedTeasers[b.t]||
    !Number.isInteger(b.x)||!Number.isInteger(b.y)||!inside(b.x,b.y)||
    key(b.x,b.y)!==k||![1,2,3].includes(b.l)||![1,2,3,4].includes(w)||
    river(b.x,b.y)!==(b.t==='bridge')||
    (b.year!==undefined&&(!Number.isSafeInteger(b.year)||b.year<2020||b.year>2100))||
    (b.paid!==undefined&&!ok(b.paid,1e12))||(b.bank!==undefined&&!ok(b.bank,MAX_COIN_HOURS)))throw Error('Petak tidak valid');
  if(b.t==='hall'&&++halls>1)throw Error('Petak tidak valid');
  if(b.t==='bundaran_hi'&&++his>1)throw Error('Petak tidak valid');
  const copy={...b};
  if(b.t==='xmas_tree'){
   const yr=Number.isSafeInteger(b.year)?b.year:2026;
   if(seenTreeYears.has(yr))throw Error('Petak tidak valid');
   seenTreeYears.add(yr);
   copy.year=yr;
   christmasTree[String(yr)]=true;
   if(!claimed.includes('natal-'+yr))claimed.push('natal-'+yr);
  }
  cells[k]=copy;
  for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
   const cx=b.x+dx,cy=b.y+dy,ck=key(cx,cy);
   if(!inside(cx,cy)||(river(cx,cy)&&b.t!=='bridge')||seenOcc.has(ck))throw Error('Petak tidak valid');
   seenOcc.add(ck);
  }
 }
 const tutorial=s.tutorial==='done'?'done':'active';
 const named=typeof s.named==='boolean'?s.named:(Object.keys(cells).length>0||tutorial==='done'||(!!s.name&&s.name!==GAME_TITLE)||!!s.mayor);
 const avatar=s.avatar==='male'?'male':'female';
 const offlineReward=s.offlineReward?{coins:s.offlineReward.coins,minutes:s.offlineReward.minutes}:null;
 const offlineDay=s.offlineDay?{start:s.offlineDay.start,minutes:s.offlineDay.minutes}:null;
 const readLetters=Array.isArray(s.readLetters)?[...new Set(s.readLetters)]:(s.read?['surat-1']:[]);
 const peak=s.peak?{...s.peak}:initPeak({cells});
 const peakUpgrades=Number.isSafeInteger(s.peakUpgrades)?s.peakUpgrades:activeUpgrades({cells});
 const maxTime=Math.max(s.maxTime||0,s.lastPlayedAt||0);
 const bizTax=Number.isSafeInteger(s.bizTax)?s.bizTax:11;
 const pbbTax=Number.isSafeInteger(s.pbbTax)?s.pbbTax:2;
 return {...s,cells,version:SAVE_VERSION,name:cityTitle(s.name),avatar,named,bizTax,pbbTax,tutorial,offlineReward,offlineDay,readLetters,claimed,christmasTree,peak,peakUpgrades,maxTime}
}

function openSaves(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB_NAME,DB_SCHEMA);
  req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE)};
  req.onblocked=()=>reject(Error('Basis data sedang digunakan'));
  req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{
   const connection=req.result;
   connection.onversionchange=()=>{connection.close();storageBlocked=true;saveError()};
   resolve(connection)
  };
 })
}
function readSlot(){
 return new Promise((resolve,reject)=>{
  const req=db.transaction(STORE,'readonly').objectStore(STORE).get(slot);
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error)
 })
}
function saveStatus(){
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 if(!storageOK||storageBlocked)return _t('Export save to back up','Unduh progres untuk menyimpan');
 if(savePending)return _t('Saving…','Menyimpan…');
 return lastSaved?_t('Saved ','Tersimpan ')+new Date(lastSaved).toLocaleTimeString(typeof isEN==='function'&&isEN()?'en-US':'id-ID',{hour12:false}):_t('Auto-save','Simpan otomatis');
}
function refreshStatus(){if($('saveStatus'))$('saveStatus').textContent=saveStatus()}
function saveError(){
 if(storageOK)toast(typeof tr==='function'?tr('Auto-save interrupted. Export your save in Settings.','Simpan otomatis terganggu. Unduh progres di Pengaturan.'):'Auto-save interrupted.');
 storageOK=false;refreshStatus()
}
function localValue(key){
 try{return localStorage.getItem(key)}catch{return null}
}
function save(){
 if(!loaded||storageBlocked)return;
 const now=typeof trustedNow==='function'?trustedNow():Date.now();
 const stamp=Math.max(now,state.maxTime||0,state.lastPlayedAt||0);
 state.maxTime=stamp;
 state.lastPlayedAt=stamp;
 // Keep a short-lived synchronous copy until this exact transaction commits.
 // A closing mobile tab may be suspended before IndexedDB can finish.
 const snapshot=JSON.stringify(state);
 try{localStorage.setItem(recoveryKey,snapshot)}catch{}
 if(!db){saveError();return}
 savePending++;refreshStatus();
 const failed=()=>{savePending--;saveError()};
 try{
  const tx=db.transaction(STORE,'readwrite');
  tx.objectStore(STORE).put(state,slot);
  const stamped=stamp;
  tx.onabort=failed;
  tx.oncomplete=()=>{
   savePending--;lastSaved=stamped;storageOK=true;
   try{if(localStorage.getItem(recoveryKey)===snapshot)localStorage.removeItem(recoveryKey)}catch{}
   refreshStatus()
  }
 }catch{failed()}
}
async function loadState(){
 if(typeof initAudioPrefs==='function')initAudioPrefs();
 else sound=localValue('happy-pixel-public.sound')!=='off';
 const original=localValue(legacyKey);
 if(original!==null){
  try{legacyCity=validate(JSON.parse(original))}
  catch{toast(typeof tr==='function'?tr('Old save could not be read. Original data kept safe.','Simpanan lama tidak terbaca. Data aslinya tetap disimpan.'):'Old save could not be read.')}
 }
 let saved,firstMigration=false;
 try{db=await openSaves();saved=await readSlot()}
 catch{db=null;saveError()}
 try{
  if(saved!==undefined)saved=validate(saved);
  const tmp=localValue(recoveryKey);
  if(tmp!==null){
   try{
    const recovered=validate(JSON.parse(tmp));
    if(!saved||recovered.lastPlayedAt>=(saved.lastPlayedAt||0))saved=recovered;
   }catch(err){
    // Ignore truncated recovery copy when IndexedDB already holds a valid save.
    if(!saved)throw err;
   }
  }
  firstMigration=!saved&&!!legacyCity;
  state=saved||(legacyCity?validate(JSON.parse(original)):fresh(custom()));
 }catch{
  // Never replace an unreadable or newer save with an empty map.
  storageBlocked=true;storageOK=false;
  state=fresh(custom());
  toast(typeof tr==='function'?tr('Save version unreadable. Original data protected; auto-save paused.','Versi simpanan tidak terbaca. Data asli dilindungi, simpan otomatis dijeda.'):'Save version unreadable.')
 }
 if(typeof probeServerTime==='function')await probeServerTime(1200);
 city=calculate(state);loaded=true;
 if(saved&&state.lastPlayedAt&&typeof applyOfflineEarnings==='function')applyOfflineEarnings(state.lastPlayedAt);
 save();
 return firstMigration
}
function installAutosave(){
 let hiddenAt=0;
 setInterval(()=>{if(!document.hidden)save()},30000);
 document.addEventListener('visibilitychange',async()=>{
  if(document.hidden){
   hiddenAt=typeof trustedNow==='function'?trustedNow():Date.now();
   save();
  }else if(hiddenAt){
   const since=hiddenAt;hiddenAt=0;
   if(typeof probeServerTime==='function')await probeServerTime(900);
   if(typeof applyOfflineEarnings==='function'&&applyOfflineEarnings(since)){
    save();
    if(!panel&&!loadingOpen())openOfflineReward();
   }
   if(typeof checkLiveEvents==='function')checkLiveEvents(true);
  }
 });
 document.addEventListener('freeze',save);
 window.addEventListener('pagehide',save)
}

