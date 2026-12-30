'use strict';
const GAME_VERSION='__GAME_VERSION__';
const RELEASE_CHANNEL='__RELEASE_CHANNEL__';
const seenVersionKey=DB_NAME+'.seenVersion';
let existingCityAtLaunch=false,notesShown=false;
let dismissedVersion='',offeredVersion='',checkingVersion=false;
function versionOrder(a,b){
 const fields=a.split('.'),other=b.split('.');
 for(let i=0;i<3;i++){
  const delta=Number(fields[i]||0)-Number(other[i]||0);
  if(delta)return delta;
 }
 return 0;
}
async function fetchRelease(url){
 const ctrl=new AbortController();
 const timer=setTimeout(()=>ctrl.abort(),5000);
 try{
  const response=await fetch(url,{cache:'no-store',signal:ctrl.signal});
  if(response.ok)return await response.json();
 }catch{}finally{clearTimeout(timer)}
}
function updateLabels(){
 $('updateText').textContent=tr('Update available. Reload?','Update tersedia, muat ulang?');
 $('updateNow').textContent=tr('Reload','Muat ulang');
 $('updateLater').textContent=tr('Later','Nanti');
}
async function showReleaseNotes(data){
 const saved=localValue(seenVersionKey);
 if(notesShown||saved===GAME_VERSION||!Array.isArray(data.notes))return;
 const remember=()=>{try{localStorage.setItem(seenVersionKey,GAME_VERSION)}catch{}};
 if(!saved&&!existingCityAtLaunch){remember();return}
 const lines=(typeof isEN==='function'&&isEN()&&Array.isArray(data.notes_en)?data.notes_en:data.notes).slice(0,5);
 // Private notes are optional and never stored in the public release manifest.
 if(RELEASE_CHANNEL==='B'){
  if(Array.isArray(data.notes_special))lines.push(...data.notes_special.slice(0,5));
  const source=localValue('HappyPixel.specialNotesURL');
  if(source&&source.startsWith('https://')){
   const extra=await fetchRelease(source);
   if(extra?.version===GAME_VERSION&&Array.isArray(extra.notes_special))lines.push(...extra.notes_special.slice(0,5));
  }
 }
 const dialog=$('releaseNotes');
 if(dialog.open)return;
 $('releaseTitle').textContent=tr('What’s new','Yang baru di versi ini')+' · v'+GAME_VERSION;
 $('releaseList').replaceChildren(...lines.filter(line=>typeof line==='string').map(line=>{
  const item=document.createElement('li');item.textContent=line;return item;
 }));
 $('releaseDone').textContent=tr('Got it','Mengerti');
 dialog.showModal();notesShown=true;remember();
}
async function checkVersion(){
 if(!online||!navigator.onLine||checkingVersion)return;
 checkingVersion=true;
 try{
  const data=await fetchRelease('./version.json?t='+Date.now());
  if(!data||typeof data.version!=='string'||!/^\d+\.\d+\.\d+$/.test(data.version))return;
  const order=versionOrder(data.version,GAME_VERSION);
  if(order>0&&data.version!==dismissedVersion){
   offeredVersion=data.version;
   updateLabels();$('updateBanner').hidden=false;
   swReg?.update().catch(()=>{});
  }
  if(!order)await showReleaseNotes(data);
 }finally{checkingVersion=false}
}
async function reloadGame(){
 if(reloadingForUpdate)return;
 const priorPause=paused;
 reloadingForUpdate=true;paused=true;
 $('updateNow').disabled=true;
 document.body.inert=true;
 try{
  if(!await save()||savePending||!storageOK||storageBlocked){
   toast(tr('Save failed. Retry before reloading.','Gagal menyimpan. Coba lagi dahulu.'));
   return;
  }
  if(swReg?.waiting){
   const switched=new Promise(resolve=>{
    const timer=setTimeout(()=>resolve(false),5000);
    navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve(true)},{once:true});
   });
   swReg.waiting.postMessage('activate');
   if(!await switched)return;
  }
  location.reload();
 }finally{
  document.body.inert=false;
  $('updateNow').disabled=false;
  paused=priorPause;reloadingForUpdate=false;
 }
}
function initUpdates(){
 existingCityAtLaunch=hasCity(state);
 $('releaseDone').onclick=()=>$('releaseNotes').close();
 $('updateNow').onclick=reloadGame;
 $('updateLater').onclick=()=>{dismissedVersion=offeredVersion;$('updateBanner').hidden=true};
 checkVersion();
 setInterval(checkVersion,600000);
 window.addEventListener('online',checkVersion);
}
