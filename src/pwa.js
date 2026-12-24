'use strict';
const APP_VERSION='__APP_VERSION__';
const OFFLINE_MAX_MIN=480; // Maksimal 8 jam per kunjungan
const OFFLINE_DAILY_CAP_MIN=960; // Maksimal 16 jam offline dalam jendela 24 jam
const OFFLINE_DAY_MINS=18; // Laju pasif cozy (~27% laju aktif) untuk progres 60+ hari
const LETTERS_CACHE_KEY='happy-pixel-public.letters';
let letters=[],installPrompt=null,swReg=null,reloadingForUpdate=false,letterSyncTimer=0,announcedLetterIds=null;
let serverOffset=0,serverTimeReady=false;

function trustedNow(){
 return serverTimeReady?Math.round(Date.now()+serverOffset):Date.now();
}
function recordServerDate(res){
 const hdr=res?.headers?.get?.('date');
 if(!hdr)return false;
 const ms=Date.parse(hdr);
 if(!Number.isFinite(ms)||ms<1700000000000)return false;
 serverOffset=ms-Date.now();
 serverTimeReady=true;
 return true;
}
// Cek waktu server hanya saat online; saat offline langsung lanjut tanpa hukuman.
async function probeServerTime(timeoutMs=1200){
 if(!online||typeof fetch!=='function'||navigator.onLine===false)return false;
 try{
  const ctrl=typeof AbortController==='function'?new AbortController():null;
  const timer=setTimeout(()=>ctrl?.abort(),timeoutMs);
  const res=await fetch('./surat.json',{method:'HEAD',cache:'no-store',signal:ctrl?.signal});
  clearTimeout(timer);
  return recordServerDate(res);
 }catch{return false}
}
function hasClaimed(id){
 return Array.isArray(state.claimed)&&state.claimed.includes(id);
}
function markClaimed(id){
 if(!id)return;
 if(!Array.isArray(state.claimed))state.claimed=[];
 if(!state.claimed.includes(id))state.claimed.push(id);
}

function netPerMinute(m=city){
 const base=Number.isFinite(m.offlineDaily)?m.offlineDaily:Math.max(0,m.netIncome);
 return Math.max(0,base)/OFFLINE_DAY_MINS;
}
function calcOfflineCoins(elapsedMs,m=city){
 if(!Number.isFinite(elapsedMs)||elapsedMs<=0)return {coins:0,minutes:0};
 const minutes=Math.min(OFFLINE_MAX_MIN,Math.floor(elapsedMs/60000));
 if(minutes<1)return {coins:0,minutes:0};
 const coins=Math.floor(netPerMinute(m)*minutes);
 return {coins:Math.max(0,coins),minutes};
}
function applyOfflineEarnings(prevAt,now=trustedNow()){
 if(!prevAt)return false;
 const floor=Math.max(prevAt,state.maxTime||0);
 if(now<=floor)return false;
 const {minutes:rawMins}=calcOfflineCoins(now-floor,city);
 if(rawMins<1)return false;
 let win=state.offlineDay;
 if(!win||now-win.start>=86400000||now<win.start)win={start:now,minutes:0};
 const avail=Math.max(0,OFFLINE_DAILY_CAP_MIN-win.minutes);
 const granted=Math.min(rawMins,avail);
 if(granted<1){state.offlineDay=win;return false}
 const coins=Math.floor(netPerMinute(city)*granted);
 if(coins<=0)return false;
 const prev=state.offlineReward;
 const totalMin=Math.min(OFFLINE_MAX_MIN,(prev?.minutes||0)+granted);
 const cap=Math.floor(netPerMinute(city)*OFFLINE_MAX_MIN);
 const totalCoins=Math.min(cap,(prev?.coins||0)+coins);
 const addedMin=Math.max(0,totalMin-(prev?.minutes||0));
 if(totalCoins<=(prev?.coins||0))return false;
 state.offlineReward={coins:totalCoins,minutes:totalMin};
 state.offlineDay={start:win.start,minutes:Math.min(OFFLINE_DAILY_CAP_MIN,win.minutes+Math.max(1,addedMin))};
 return true;
}
function formatAway(minutes){
 const h=Math.floor(minutes/60),m=minutes%60;
 if(h&&m)return h+tr('h ',' jam ')+m+tr('m',' menit');
 if(h)return h+tr('h',' jam');
 return m+tr('m',' menit');
}
function openOfflineReward(){
 const r=state.offlineReward;
 if(!r||r.coins<=0||pending)return false;
 closeDialog();choose(null);
 show(tr('Offline coins','Koin offline'),'coins',
  '<p class="offlineLead">'+tr('While you were away, your city earned <b>'+fmt(r.coins)+' coins</b>.','Selama kamu pergi, kota menghasilkan <b>'+fmt(r.coins)+' koin</b>.')+'</p>'+
  '<div class="note">'+row(tr('Time away','Waktu pergi'),formatAway(r.minutes))+row(tr('Daily cap','Batas maksimal'),tr('8 hours','8 jam'))+row(tr('Balance after claim','Saldo setelah klaim'),fmt(state.money+r.coins),'plus')+'</div>'+
  '<small>'+tr('This reward can only be claimed once.','Hadiah ini hanya bisa diklaim satu kali.')+'</small>'+
  actions(btn('claimOffline',art('coins',20)+tr('Claim '+fmt(r.coins)+' coins','Ambil '+fmt(r.coins)+' koin'),'primary')));
 panel='offline';
 const closeBtn=$('dialog').querySelector('.heading [data-do="close"]');
 if(closeBtn)closeBtn.remove();
 return true;
}
function claimOfflineReward(){
 const r=state.offlineReward;
 if(!r||r.coins<=0){closeDialog();return}
 const gain=r.coins;
 state.offlineReward=null;
 state.money+=gain;
 historyList=[];
 closeDialog();changed();ding(true);celebrate();
 toast(tr('+'+fmt(gain)+' offline coins claimed!','+'+fmt(gain)+' koin offline diterima!'));
 if(state.tutorial==='active')resumeGuide();
 else if(typeof checkLiveEvents==='function')checkLiveEvents(true);
}

function decodeBase64Utf8(b64){
 if(typeof b64!=='string')return '';
 try{
  const clean=b64.replace(/\s+/g,'').replaceAll('-','+').replaceAll('_','/');
  const bin=atob(clean);
  const bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
  return new TextDecoder('utf-8',{fatal:false}).decode(bytes);
 }catch{return ''}
}
function parseUnlockMs(str){
 if(typeof str!=='string')return 0;
 const m=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?$/.exec(str.trim());
 if(!m)return 0;
 const y=+m[1],mo=+m[2],d=+m[3],H=m[4]?+m[4]:0,Mi=m[5]?+m[5]:0;
 if(mo<1||mo>12||d<1||d>31||H<0||H>23||Mi<0||Mi>59)return 0;
 return new Date(y,mo-1,d,H,Mi,0,0).getTime();
}
function isLetterUnlocked(l){
 if(!l?.mulai)return true;
 const t=parseUnlockMs(l.mulai);
 if(!t)return true;
 const now=typeof gameCalendarDate==='function'?gameCalendarDate().getTime():trustedNow();
 return now>=t;
}
function normalizeLetters(list){
 if(!Array.isArray(list))return [];
 const out=[],seen=new Set();
 for(const item of list){
  if(!item||typeof item!=='object')continue;
  const id=typeof item.id==='string'?item.id.trim():'';
  const rawIsi=typeof item.isi==='string'&&item.isi.trim()?item.isi.trim():
   (typeof item.isi64==='string'?decodeBase64Utf8(item.isi64).trim():'');
  if(!id||id.length>80||!rawIsi||rawIsi.length>4000||seen.has(id))continue;
  seen.add(id);
  const judul=typeof item.judul==='string'&&item.judul.trim()?item.judul.trim().slice(0,80):tr('Letter for you','Surat untukmu');
  const tanggal=typeof item.tanggal==='string'?item.tanggal.trim().slice(0,60):'';
  const mulai=typeof item.mulai==='string'&&parseUnlockMs(item.mulai)>0?item.mulai.trim():'';
  const entry={id,judul,tanggal,isi:rawIsi};
  if(typeof item.judulId==='string'&&item.judulId.trim())entry.judulId=item.judulId.trim().slice(0,80);
  if(typeof item.tanggalId==='string'&&item.tanggalId.trim())entry.tanggalId=item.tanggalId.trim().slice(0,60);
  if(typeof item.isiId==='string'&&item.isiId.trim())entry.isiId=item.isiId.trim().slice(0,4000);
  if(mulai)entry.mulai=mulai;
  out.push(entry);
 }
 return out;
}
function initLetters(){
 let bundled=[];
 try{bundled=normalizeLetters(JSON.parse($('letters')?.textContent||'[]'))}catch{}
 let cached=[];
 try{cached=normalizeLetters(JSON.parse(localValue(LETTERS_CACHE_KEY)||'[]'))}catch{}
 letters=online&&cached.length?cached:bundled;
 if(!letters.length)letters=[{id:'surat-1',judul:tr('Welcome, Mayor!','Selamat Datang!'),tanggal:'',isi:state?.note||greeting}];
}
function localizeLetter(l){
 if(!l)return l;
 if(typeof isEN==='function'&&!isEN()&&l.isiId){
  return {...l,judul:l.judulId||l.judul,tanggal:l.tanggalId||l.tanggal,isi:l.isiId};
 }
 return l;
}
function allLetters(){
 if(!letters.length)initLetters();
 const open=letters.filter(isLetterUnlocked).map(localizeLetter);
 return open.length?open:[localizeLetter(letters[0])];
}
function initScheduledLetters(){
 announcedLetterIds=new Set(allLetters().map(l=>l.id));
}
function checkScheduledLetters(silent=false){
 if(announcedLetterIds===null){initScheduledLetters();return false}
 const open=allLetters();
 const read=new Set(state.readLetters||[]);
 let freshUnread=false,changedAny=false;
 for(const l of open){
  if(!announcedLetterIds.has(l.id)){
   announcedLetterIds.add(l.id);
   changedAny=true;
   if(!read.has(l.id))freshUnread=true;
  }
 }
 if(changedAny){
  state.read=unreadLetters().length===0;
  hud();
  if(panel==='mail')openMail();
  if(!silent&&freshUnread){
   toast(tr('New letter in Mail!','Ada surat baru di menu Surat ♡'));ding(true);
  }
 }
 return freshUnread;
}
function unreadLetters(){
 const read=new Set(state.readLetters||[]);
 return allLetters().filter(l=>!read.has(l.id));
}
function markLetterRead(id){
 if(!id)return;
 if(!Array.isArray(state.readLetters))state.readLetters=[];
 if(!state.readLetters.includes(id)){
  state.readLetters.push(id);
  state.read=unreadLetters().length===0;
  hud();save();
 }
}
async function syncLetters(silent=false){
 if(!online||typeof fetch!=='function'||navigator.onLine===false)return false;
 try{
  const res=await fetch('./surat.json',{cache:'no-store'});
  if(!res.ok)return false;
  const incoming=normalizeLetters(await res.json());
  if(!incoming.length)return false;
  const beforeUnread=new Set(unreadLetters().map(l=>l.id));
  const beforeIds=new Set(allLetters().map(l=>l.id));
  letters=incoming;
  try{localStorage.setItem(LETTERS_CACHE_KEY,JSON.stringify(letters))}catch{}
  const nowUnread=unreadLetters();
  const hasBrandNew=nowUnread.some(l=>!beforeIds.has(l.id)||!beforeUnread.has(l.id));
  if(announcedLetterIds!==null){
   for(const l of allLetters())announcedLetterIds.add(l.id);
  }
  if(loaded){
   state.read=nowUnread.length===0;
   hud();
   if(panel==='mail')openMail();
   if(!silent&&hasBrandNew){
    toast(tr('New letter in Mail!','Ada surat baru di menu Surat ♡'));ding(true);
   }
  }
  return hasBrandNew;
 }catch{return false}
}
function openMail(activeId){
 const list=[...allLetters()].reverse();
 const readSet=new Set(state.readLetters||[]);
 const current=list.find(l=>l.id===activeId)||list.find(l=>!readSet.has(l.id))||list[0];
 if(current)markLetterRead(current.id);
 const afterRead=new Set(state.readLetters||[]);
 const tabs=list.length>1?'<div class="letterList">'+list.map(l=>
  '<button class="letterItem'+(l.id===current.id?' active':'')+'" data-do="letter-'+esc(l.id)+'">'+
  '<span>'+esc(l.judul)+'</span>'+(l.tanggal?'<small>'+esc(l.tanggal)+'</small>':'')+
  (!afterRead.has(l.id)?'<b class="letterNew">'+tr('New','Baru')+'</b>':'')+'</button>'
 ).join('')+'</div>':'';
 const head=current.tanggal?'<small class="letterDate">'+esc(current.tanggal)+'</small>':'';
 let giftBox='';
 if(current.id.startsWith('surat-natal-')&&state.tutorial==='done'&&!storageBlocked){
  const m=/^surat-natal-(\d{4})$/.exec(current.id);
  const ev=typeof activeEvent==='function'?activeEvent():null;
  const yr=m?Number(m[1]):(ev?.kind==='natal'?ev.year:0);
  if(yr){
   const claimed=typeof christmasTreeClaimed==='function'&&christmasTreeClaimed(yr,state);
   const pendYr=typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
   if(ev?.kind==='natal'&&ev.year===yr&&!claimed){
    giftBox='<div class="note"><small>'+tr('CHRISTMAS '+yr+' GIFT','HADIAH EVENT NATAL '+yr)+'</small><p>'+tr('Claim <b>+500 coins</b> and the limited <b>'+yr+' Christmas Tree</b> keepsake (free to move &amp; store).','Dapatkan <b>+500 koin</b> dan <b>Pohon Natal '+yr+'</b> berplakat tahun (gratis dipindah, 1× per tahun).')+'</p>'+btn('claimNatal',art('gift',22)+tr('Claim gift &amp; Tree '+yr,'Ambil hadiah &amp; Pohon Natal '+yr),'primary wide')+'</div>';
   }else if(pendYr===yr){
    giftBox='<div class="note"><small>'+tr('GIFT CLAIMED','HADIAH SUDAH DIKLAIM')+'</small><p>'+tr('Your limited <b>'+yr+'</b> Christmas Tree is ready to place for free.','Pohon Natal kenangan <b>'+yr+'</b> siap dipasang gratis di tepi jalan kota.')+'</p>'+btn('placeXmasTree',art('xmas_tree',24)+tr('Place Tree '+yr,'Pasang Pohon Natal '+yr),'primary wide')+'</div>';
   }else if(claimed){
    giftBox='<div class="note"><small>'+tr('Christmas Tree '+yr+' claimed ♡','Hadiah Pohon Natal '+yr+' sudah diklaim ♡')+'</small></div>';
   }
  }
 }else if(current.id.startsWith('surat-tahun-baru-')&&state.tutorial==='done'&&!storageBlocked){
  const m=/^surat-tahun-baru-(\d{4})$/.exec(current.id);
  const ev=typeof activeEvent==='function'?activeEvent():null;
  const yr=m?Number(m[1]):(ev?.kind==='newyear'?ev.year:0);
  if(yr&&ev?.kind==='newyear'&&ev.year===yr){
   if(!hasClaimed(ev.id)){
    giftBox='<div class="note"><small>'+tr('NEW YEAR '+yr+' GIFT','HADIAH TAHUN BARU '+yr)+'</small><p>'+tr('Claim <b>+500 coins</b> &amp; a fireworks show over your city sky!','Dapatkan <b>+500 koin</b> &amp; pertunjukan kembang api spesial di langit kotamu!')+'</p>'+btn('claimNewYear',art('firework',22)+tr('Claim +500 coins &amp; Fireworks','Ambil +500 koin &amp; Kembang Api'),'primary wide')+'</div>';
   }else{
    giftBox='<div class="note"><small>'+tr('New Year '+yr+' gift claimed ♡','Hadiah Tahun Baru '+yr+' sudah diklaim ♡')+'</small>'+btn('replayFireworks',art('firework',22)+tr('Launch Fireworks '+yr,'Nyalakan Kembang Api '+yr),'primary wide')+'</div>';
   }
  }
 }
 show(list.length>1?tr('Mail for ','Surat untuk ')+esc(state.mayor):esc(current.judul),'mail',
  tabs+head+(list.length>1?'<h3>'+esc(current.judul)+'</h3>':'')+
  '<p class="letter">'+esc(current.isi)+'</p>'+giftBox+
  actions(btn('close',tr('Close','Simpan di hati ♡'),'primary')));
}

window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();installPrompt=e;
 if(panel==='gear')settings();
});
window.addEventListener('appinstalled',()=>{
 installPrompt=null;toast(tr('Happy Pixel installed on your home screen ♡','Happy Pixel terpasang di layar utama ♡'));
 if(panel==='gear')settings();
});
async function installPWA(){
 if(!installPrompt)return;
 const p=installPrompt;installPrompt=null;
 p.prompt();
 try{await p.userChoice}catch{}
 if(panel==='gear')settings();
}
function initPWA(){
 initLetters();
 if(online){
  syncLetters(true);
  clearInterval(letterSyncTimer);
  letterSyncTimer=setInterval(()=>{if(!document.hidden)syncLetters(false)},300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLetters(false)});
  window.addEventListener('online',()=>syncLetters(false));
 }
 if(!('serviceWorker' in navigator))return;
 if(!(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'))return;
 const hadController=!!navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!hadController||reloadingForUpdate)return;
  reloadingForUpdate=true;
  save();
  toast(tr('Updating Happy Pixel to the latest version…','Memperbarui Happy Pixel ke versi terbaru…'));
  const start=Date.now();
  const wait=()=>{if(savePending===0||Date.now()-start>1200)location.reload();else setTimeout(wait,60)};
  setTimeout(wait,180);
 });
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  swReg=reg;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  window.addEventListener('online',()=>reg.update().catch(()=>{}));
 }).catch(()=>{});
}
