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
 if(!record(s)||![1,2,SAVE_VERSION].includes(s.version)||!record(s.cells)||!record(s.built)||!record(s.collected)||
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
    river(b.x,b.y)!==isBridge(b.t)||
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
   if(!inside(cx,cy)||(river(cx,cy)&&!isBridge(b.t))||seenOcc.has(ck))throw Error('Petak tidak valid');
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
   connection.onversionchange=()=>{connection.close();canWriteIDB=false;db=null;saveError()};
   resolve(connection)
  };
 })
}
function readSlot(which=slot){
 return new Promise((resolve,reject)=>{
  const req=db.transaction(STORE,'readonly').objectStore(STORE).get(which);
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error)
 })
}
// Keep the existing DB, slot and pending key, including saves from older builds.
const hasCity = s => !!(s && (s.named || Object.keys(s.cells || {}).length || s.tutorial === 'done'));
let canWriteIDB=false,canWriteMirror=false,savedInMirror=false,storagePersisted=null,isBraveBrowser=false;
const embeddedGame=()=>window.self!==window.top;
async function requestPersistentStorage(){
 try{if(typeof navigator.brave?.isBrave==='function')isBraveBrowser=await navigator.brave.isBrave()}catch{}
 try{
  if(!navigator.storage?.persisted)return;
  storagePersisted=await navigator.storage.persisted();
  if(!storagePersisted&&navigator.storage.persist)storagePersisted=await navigator.storage.persist();
 }catch{}
 if(embeddedGame()&&isBraveBrowser&&typeof refreshStatus==='function')refreshStatus();
}
function saveStatus(){
 const t=typeof tr==='function'?tr:(en=>en);
 if(saveConflict)return t('Save paused. Another tab changed this city.','Simpan dijeda. Tab lain mengubah kota ini.');
 if(storageBlocked)return t('Cannot read the previous save. Writes paused.','Simpanan lama tidak terbaca. Penulisan dijeda.');
 if(!storageOK)return t('Auto-save unavailable. Export a backup.','Simpan otomatis tidak tersedia. Unduh cadangan.');
 if(savePending)return t('Saving...','Menyimpan...');
 return lastSaved?(savedInMirror?t('Saved in browser backup ','Tersimpan di cadangan browser '):t('Saved ','Tersimpan '))+new Date(lastSaved).toLocaleTimeString(typeof isEN==='function'&&isEN()?'en-US':'id-ID',{hour12:false}):t('Auto-save','Simpan otomatis');
}
function storageHelp(){
 if(!embeddedGame()&&!storageBlocked)return '';
 const note=storageBlocked?
  tr('A previous save could not be read. No new city has been written. Retry in the same browser and page.','Simpanan lama tidak terbaca. Kota baru tidak ditulis. Coba lagi di browser dan halaman yang sama.'):
  tr('This embedded game saves in this browser, not your itch account. Brave Shields, Safari, and private windows may silently clear embedded iframe saves after closing the tab.','Game tersemat ini menyimpan di browser, bukan akun itch. Brave Shields, Safari, dan jendela privat dapat menghapus simpanan iframe diam-diam setelah tab ditutup.');
 const braveTip=embeddedGame()&&isBraveBrowser?
  '<p><strong>'+tr('Brave tip:','Tips Brave:')+'</strong> '+tr('Click the lion (Shields) icon in the address bar and turn Shields off or allow cross-site cookies for itch.io so saves persist.','Klik ikon singa (Shields) di address bar lalu matikan Shields atau izinkan cookie lintas situs untuk itch.io agar simpanan bertahan.')+'</p>':'';
 return '<p>'+note+'</p>'+braveTip+(embeddedGame()?'<p><a href="https://yourkhun.github.io/happy-pixel-public/" target="_blank" rel="noopener noreferrer">'+tr('Open standalone version','Buka versi mandiri')+'</a> '+tr('(most durable browser saves). Separate storage: copy your save code or export JSON before switching.','(simpanan browser paling aman). Penyimpanan terpisah: salin kode save atau unduh JSON sebelum berpindah.')+'</p>':'');
}
const previousSlot=slot+'.previous',previousKey=recoveryKey+'.previous';
let lastAttempt=0,recoveredSave=false,attemptNumber=0,damagedPrimary=null;
function checksumOf(data){
 // FNV-1a over the serialized snapshot, for accidental corruption.
 let hash=2166136261;
 for(let i=0;i<data.length;i++)hash=Math.imul(hash^data.charCodeAt(i),16777619);
 return (hash>>>0).toString(16).padStart(8,'0');
}
function encodeCity(city){
 const data=validate(city);
 data.claimed={ids:data.claimed,christmasTree:data.christmasTree};
 delete data.christmasTree;
 const checksum=checksumOf(JSON.stringify(data));
 return JSON.stringify({...data,checksum});
}
function decodeCity(raw){
 if(raw?.version!==SAVE_VERSION)return validate(raw);
 const {checksum,...data}=raw;
 if(checksum!==checksumOf(JSON.stringify(data)))throw Error('Checksum');
 return validate({...data,claimed:data.claimed.ids,christmasTree:data.claimed.christmasTree});
}
function encodeSaveCode(s=state){
 const bytes=new TextEncoder().encode(encodeCity(s));
 let bin='';for(let i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);
 return 'HP3:'+btoa(bin).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function decodeSaveCode(code){
 const raw=String(code||'').trim();
 if(!raw)throw Error('Empty');
 if(raw.startsWith('{'))return decodeCity(JSON.parse(raw));
 const body=raw.startsWith('HP3:')?raw.slice(4):raw;
 if(!/^[\w-]+$/.test(body)||body.length>650000)throw Error('Invalid');
 const b64=body.replaceAll('-','+').replaceAll('_','/');
 const pad=b64+'='.repeat((4-b64.length%4)%4);
 const bin=atob(pad);
 const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
 return decodeCity(JSON.parse(new TextDecoder().decode(bytes)));
}
function refreshStatus(){
 if($('saveStatus'))$('saveStatus').textContent=saveStatus();
 if($('saveLog'))$('saveLog').textContent=saveLog();
 const button=$('saveIndicator');
 if(!button)return;
 const failed=storageBlocked||!storageOK;
 button.hidden=!failed&&!lastSaved&&!savePending;
 button.disabled=!failed;
 button.classList.toggle('failed',failed);
 button.textContent=saveConflict?tr('Save paused','Simpan dijeda'):failed?tr('Save failed ↻','Gagal menyimpan ↻'):savePending?tr('Saving…','Menyimpan…'):tr('✓ Saved','✓ Tersimpan');
 button.title=saveConflict?saveStatus():failed?tr('Retry save','Coba lagi'):saveStatus();
}
function saveLog(){
 const time=lastAttempt?new Date(lastAttempt).toLocaleTimeString([], {hour12:false}):'—';
 return tr('Last attempt · ','Terakhir · ')+time+(recoveredSave?tr(' · Backup restored',' · Cadangan dipulihkan'):'');
}
function saveError(){
 if(storageOK)toast(tr('Save failed. Tap to retry.','Gagal menyimpan. Ketuk untuk mencoba lagi.'));
 storageOK=false;refreshStatus();
}
function localValue(key){
 try{return localStorage.getItem(key)}catch{return null}
}
// Remember both versions that this tab actually read. Never use the wall clock
// to decide which tab owns a city. Imported backups may have older dates.
let expectedPrimary,expectedMirror=null,saveConflict=false,mirrorAttempt=0;
// Closing a mobile tab can interrupt IDB before its transaction runs. A small
// conditional journal protects the last change without replacing either copy.
const exitKey=recoveryKey+'.exit',inFlight=new Set();
let ownedExit=null;
function snapshotId(raw){
 if(raw==null)return null;
 const data=JSON.parse(raw);
 return data.version===SAVE_VERSION?data.checksum:checksumOf(raw);
}
function journalExit(snapshot){
 if(!canWriteMirror)return;
 try{
  const pending=[...inFlight];
  const primary=[snapshotId(expectedPrimary),...pending];
  const mirror=[snapshotId(expectedMirror),...pending];
  const entry=JSON.stringify({primary,mirror,snapshot});
  localStorage.setItem(exitKey,entry);ownedExit=entry;
 }catch{} // Normal IDB and mirror saves still run if storage is full.
}
function readExit(){
 if(!canWriteMirror||!canWriteIDB)return null;
 try{
  const entry=localStorage.getItem(exitKey);
  const record=JSON.parse(entry);
  if(record?.primary?.includes(snapshotId(expectedPrimary))&&record.mirror?.includes(snapshotId(expectedMirror))){
   const city=decodeCity(JSON.parse(record.snapshot));
   ownedExit=entry;
   return city;
  }
 }catch{}
 return null;
}
function staleTab(){
 if(!saveConflict)toast(tr('City saved elsewhere. Tap Save paused.','Kota tersimpan di tab lain. Ketuk Simpan dijeda.'));
 saveConflict=true;storageOK=false;refreshStatus();
 return false;
}
function mirrorMatches(){
 if(!canWriteMirror)return true;
 try{return localStorage.getItem(recoveryKey)===expectedMirror||staleTab()}
 catch{return true} // A denied read must not disable an otherwise healthy IDB.
}
function mirrorSnapshot(snapshot,attempt){
 if(!canWriteMirror||saveConflict||attempt<mirrorAttempt)return false;
 try{
  const current=localStorage.getItem(recoveryKey);
  if(current!==expectedMirror)return staleTab();
  // This value was validated on load or produced by encodeCity in this tab.
  if(current)try{localStorage.setItem(previousKey,current)}catch{}
  localStorage.setItem(recoveryKey,snapshot);
  expectedMirror=snapshot;mirrorAttempt=attempt;
  return localStorage.getItem(recoveryKey)===snapshot||staleTab();
 }catch{return false}
}
function commitSnapshot(snapshot){
 return new Promise(resolve=>{
  if(!db||!canWriteIDB){resolve(false);return}
  let tx;
  try{
   tx=db.transaction(STORE,'readwrite');
   const store=tx.objectStore(STORE);
   tx.onabort=()=>resolve(false);
   tx.oncomplete=()=>{expectedPrimary=snapshot;damagedPrimary=null;resolve(true)};
   const prior=store.get(slot);
   prior.onsuccess=()=>{
    try{
     // Compare and replace in one serialized readwrite transaction.
     if(saveConflict||JSON.stringify(prior.result)!==expectedPrimary||!mirrorMatches()){
      staleTab();tx.abort();return;
     }
     if(prior.result!==undefined){
      if(damagedPrimary&&JSON.stringify(prior.result)===damagedPrimary){
       // Retain the unreadable bytes before restoring a verified backup.
       store.add(prior.result,slot+'.damaged.'+Date.now());
      }else{
       // expectedPrimary was validated when this tab read it.
       store.put(prior.result,previousSlot);
      }
     }
     store.put(JSON.parse(snapshot),slot);
     const check=store.get(slot);
     check.onsuccess=()=>{
      if(JSON.stringify(check.result)!==snapshot)tx.abort();
     };
    }catch{tx.abort()}
   };
  }catch{if(tx)tx.abort();resolve(false)}
 });
}
async function save(urgent=false){
 if(!loaded||storageBlocked||saveConflict||!mirrorMatches())return false;
 if(!hasCity(state))return true;
 lastAttempt=Date.now();
 const attempt=++attemptNumber;
 const now=typeof trustedNow==='function'?trustedNow():lastAttempt;
 const stamp=Math.max(now,state.maxTime||0,(state.lastPlayedAt||0)+1,lastSaved+1);
 state.maxTime=stamp;state.lastPlayedAt=stamp;
 let snapshot;
 try{snapshot=encodeCity(state)}catch{saveError();return false}
 const fallback=!canWriteIDB||!db;
 if(urgent===true&&!fallback)journalExit(snapshot);
 const id=snapshotId(snapshot);
 inFlight.add(id);
 let mirrored=fallback&&mirrorSnapshot(snapshot,attempt);
 savePending++;refreshStatus();
 const primary=await commitSnapshot(snapshot);
 savePending--;inFlight.delete(id);
 if(!fallback&&!saveConflict)mirrored=mirrorSnapshot(snapshot,attempt);
 if(saveConflict)return false;
 const ok=primary||mirrored;
 if(attempt===attemptNumber){
  if(ok&&ownedExit){
   try{if(localStorage.getItem(exitKey)===ownedExit)localStorage.removeItem(exitKey)}catch{}
   ownedExit=null;
  }
  if(ok){lastSaved=stamp;storageOK=true;savedInMirror=!primary}
  else saveError();
 }
 refreshStatus();
 return ok;
}
function retrySave(){
 if(saveConflict){
  show(tr('Save paused','Simpan dijeda'),'gear',
   '<p>'+tr('Another tab changed this city. Export this tab first if you want to keep its changes. Reloading replaces them with the latest save.','Tab lain mengubah kota ini. Unduh progres tab ini dulu jika ingin menyimpannya. Muat ulang akan mengganti progres di sini dengan simpanan terbaru.')+'</p>'+
   actions(btn('download',tr('Export this tab','Unduh progres tab ini'),'primary'),
    btn('loadLatest',tr('Reload latest','Muat yang terbaru')),btn('close',tr('Close','Tutup'))));
  return;
 }
 if(storageBlocked){location.reload();return}
 save();
}
async function loadState(){
 if(typeof initAudioPrefs==='function')initAudioPrefs();else sound=localValue('happy-pixel-public.sound')!=='off';
 let issue=false;
 const candidates=[];
 function consider(raw,json,source){
  if(raw===undefined||(json&&raw===null))return null;
  const city=decodeCity(json?JSON.parse(raw):raw);
  candidates.push({city,source});return city;
 }
 try{legacyCity=consider(localStorage.getItem(legacyKey),true,'legacy')}catch{issue=true}
 try{expectedMirror=localStorage.getItem(recoveryKey);consider(expectedMirror,true,'mirror');canWriteMirror=true}catch{issue=true}
 try{
  db=await openSaves();
  const raw=await readSlot();
  try{
   expectedPrimary=JSON.stringify(raw);
   consider(raw,false,'primary');
   canWriteIDB=true;
  }catch{
   issue=true;
   if(raw?.version===SAVE_VERSION)damagedPrimary=JSON.stringify(raw);
  }
 }catch{issue=true}
 const interrupted=readExit();
 if(interrupted)candidates.push({city:interrupted,source:'exit'});
 if(!candidates.some(c=>c.source!=='legacy'&&hasCity(c.city))){
  try{consider(localStorage.getItem(previousKey),true,'previous')}catch{issue=true}
  if(db)try{consider(await readSlot(previousSlot),false,'previous')}catch{issue=true}
 }
 const live=candidates.filter(c=>c.source!=='legacy');
 const pool=live.some(c=>hasCity(c.city))?live:candidates;
 const best=pool.sort((a,b)=>Number(hasCity(b.city))-Number(hasCity(a.city))||
  (b.city.lastPlayedAt||0)-(a.city.lastPlayedAt||0)||
  Number(b.source==='primary')-Number(a.source==='primary'))[0];
 const usable=best&&hasCity(best.city);
 if(usable&&damagedPrimary)canWriteIDB=true;
 if(issue&&!usable){
  storageBlocked=true;storageOK=false;
  toast(tr('Could not read saved city. Auto-save paused.','Simpanan kota tidak terbaca. Simpan otomatis dijeda.'));
 }
 state=best?best.city:fresh(custom());
 recoveredSave=!!usable&&['previous','mirror','exit'].includes(best.source);
 if(recoveredSave)toast(tr('City restored from backup','Kota dipulihkan dari cadangan'));
 if(typeof probeServerTime==='function')await probeServerTime(1200);
 city=calculate(state);loaded=true;
 if(usable&&state.lastPlayedAt&&typeof applyOfflineEarnings==='function')applyOfflineEarnings(state.lastPlayedAt);
 if(usable&&!storageBlocked)await save();
 if(!storageBlocked)requestPersistentStorage();
 refreshStatus();
 return !!best&&best.source==='legacy';
}
function installAutosave(){
 let hiddenAt=0;
 setInterval(()=>{if(!document.hidden)save()},30000);
 document.addEventListener('visibilitychange',async()=>{
  if(document.hidden){
   hiddenAt=typeof trustedNow==='function'?trustedNow():Date.now();
   save(true);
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
 document.addEventListener('freeze',()=>save(true));
 window.addEventListener('pagehide',()=>save(true))
}

