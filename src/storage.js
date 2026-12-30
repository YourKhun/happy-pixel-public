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
// Keep the existing DB, slot and pending key, including saves from older builds.
const hasCity = s => !!(s && (s.named || Object.keys(s.cells || {}).length || s.tutorial === 'done'));
let canWriteIDB=false,canWriteMirror=false,savedInMirror=false;
const embeddedGame=()=>window.self!==window.top;
function saveStatus(){
 const t=typeof tr==='function'?tr:(en=>en);
 if(storageBlocked)return t('Cannot read the previous save. Writes paused.','Simpanan lama tidak terbaca. Penulisan dijeda.');
 if(!storageOK)return t('Auto-save unavailable. Export a backup.','Simpan otomatis tidak tersedia. Unduh cadangan.');
 if(savePending)return t('Saving...','Menyimpan...');
 return lastSaved?(savedInMirror?t('Saved in browser backup ','Tersimpan di cadangan browser '):t('Saved ','Tersimpan '))+new Date(lastSaved).toLocaleTimeString(typeof isEN==='function'&&isEN()?'en-US':'id-ID',{hour12:false}):t('Auto-save','Simpan otomatis');
}
function storageHelp(){
 if(!embeddedGame()&&!storageBlocked)return '';
 const note=storageBlocked?tr('A previous save could not be read. No new city has been written. Retry in the same browser and page.','Simpanan lama tidak terbaca. Kota baru tidak ditulis. Coba lagi di browser dan halaman yang sama.'):tr('This embedded game saves in this browser, not your itch account. Private or restricted windows may not keep your city.','Game tersemat ini menyimpan di browser, bukan akun itch. Jendela privat atau terbatas mungkin tidak menyimpan kotamu.');
 return '<p>'+note+'</p>'+(embeddedGame()?'<p><a href="https://yourkhun.github.io/happy-pixel-public/" target="_blank" rel="noopener noreferrer">'+tr('Open standalone version','Buka versi mandiri')+'</a>. '+tr('Separate storage: export your city before switching.','Penyimpanan terpisah: unduh progres sebelum berpindah.')+'</p>':'');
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
 // Opening a new map is not a save. Never record the empty map shown on a read failure.
 if(!loaded||storageBlocked||!hasCity(state))return;
 const now=typeof trustedNow==='function'?trustedNow():Date.now();
 const stamp=Math.max(now,state.maxTime||0,state.lastPlayedAt||0);
 state.maxTime=stamp;state.lastPlayedAt=stamp;
 let snapshot;
 try{validate(state);snapshot=JSON.stringify(state)}catch{saveError();return}
 let mirrored=false;
 if(canWriteMirror)try{
  localStorage.setItem(recoveryKey,snapshot);
  mirrored=localStorage.getItem(recoveryKey)===snapshot;
 }catch{}
 // The last-known-good mirror must survive even a successful IndexedDB commit.
 if(!db||!canWriteIDB){
  if(mirrored){storageOK=true;savedInMirror=true;lastSaved=stamp;refreshStatus()}else saveError();
  return
 }
 savePending++;refreshStatus();
 const failed=()=>{
  savePending--;
  if(mirrored){storageOK=true;savedInMirror=true;lastSaved=stamp;refreshStatus()}else saveError()
 };
 try{
  const tx=db.transaction(STORE,'readwrite');
  tx.onabort=failed;
  tx.oncomplete=()=>{savePending--;lastSaved=stamp;storageOK=true;savedInMirror=false;refreshStatus()};
  tx.objectStore(STORE).put(state,slot);
 }catch{failed()}
}
async function loadState(){
 if(typeof initAudioPrefs==='function')initAudioPrefs();else sound=localValue('happy-pixel-public.sound')!=='off';
 let issue=false;
 const candidates=[];
 function consider(raw,json,source){
  if(raw===undefined||(json&&raw===null))return null;
  const city=validate(json?JSON.parse(raw):raw);
  candidates.push({city,source});return city
 }
 try{legacyCity=consider(localStorage.getItem(legacyKey),true,'legacy')}catch{issue=true}
 try{consider(localStorage.getItem(recoveryKey),true,'mirror');canWriteMirror=true}catch{issue=true}
 try{
  db=await openSaves();
  consider(await readSlot(),false,'primary');
  canWriteIDB=true;
 }catch{issue=true}
 // An older real city beats an unnamed blank autosave. Otherwise prefer the newest
 // valid mirror/primary, with primary winning ties. Keep legacy strictly as a fallback.
 const live=candidates.filter(c=>c.source!=='legacy');
 const pool=live.some(c=>hasCity(c.city))?live:candidates;
 const best=pool.sort((a,b)=>Number(hasCity(b.city))-Number(hasCity(a.city))||
  (b.city.lastPlayedAt||0)-(a.city.lastPlayedAt||0)||
  Number(b.source==='primary')-Number(a.source==='primary'))[0];
 const usable=best&&hasCity(best.city);
 if(issue&&!usable){
  // Inaccessible/unknown-version slots are NOT proven empty. Preserve all bytes
  // and require a fresh read instead of opening a writable new game.
  storageBlocked=true;storageOK=false;
  toast(tr('Could not read saved city. Auto-save paused.','Simpanan kota tidak terbaca. Simpan otomatis dijeda.'));
 }
 state=best?best.city:fresh(custom());
 if(typeof probeServerTime==='function')await probeServerTime(1200);
 city=calculate(state);loaded=true;
 if(usable&&state.lastPlayedAt&&typeof applyOfflineEarnings==='function')applyOfflineEarnings(state.lastPlayedAt);
 if(usable&&!storageBlocked)save();
 return !!best&&best.source==='legacy'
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

