'use strict';
// Seasonal & annual event engine (lightweight, cache-friendly, uses trusted time without punishing offline play).
let weatherFx=true,seasonDateOverride=null;

function initSeasonPrefs(){
 try{weatherFx=localStorage.getItem('happy-pixel-public.fx')!=='off'}catch{weatherFx=true}
}
function toggleWeatherFx(){
 weatherFx=!weatherFx;
 try{localStorage.setItem('happy-pixel-public.fx',weatherFx?'on':'off')}catch{}
 if(typeof sfx==='function')sfx('tap');else ding();
 settings();
 toast(weatherFx?'Efek salju & lampu aktif':'Mode hemat baterai: efek gerak dimatikan');
}
function gameCalendarDate(){
 if(seasonDateOverride)return new Date(seasonDateOverride);
 const now=typeof trustedNow==='function'?trustedNow():Date.now();
 if(typeof serverTimeReady==='boolean'&&serverTimeReady)return new Date(now);
 const floor=(typeof state!=='undefined'&&state?.maxTime)||0;
 return new Date(Math.max(now,floor));
}
function activeSeason(){
 const d=gameCalendarDate();
 // December automatically displays cozy Snow season for Christmas.
 return d.getMonth()===11?'snow':'normal';
}
const isSnow=()=>activeSeason()==='snow';
function activeEvent(){
 const d=gameCalendarDate(),m=d.getMonth()+1,day=d.getDate();
 if(m===12&&day>=20&&day<=28)return {id:'natal-'+d.getFullYear(),kind:'natal',year:d.getFullYear(),name:'Natal'};
 if(m===1&&day>=1&&day<=3)return {id:'newyear-'+d.getFullYear(),kind:'newyear',year:d.getFullYear(),name:'Tahun Baru'};
 return null;
}
const isChristmas=()=>activeEvent()?.kind==='natal';
const isNewYear=()=>activeEvent()?.kind==='newyear';
const isNewYearDay=(d=gameCalendarDate())=>d.getMonth()===0&&d.getDate()===1;
let NEW_YEAR_DIALOG_DELAY=4200,newYearDialogTimer=0;
function christmasTreeClaimed(year,s=state){
 return !!(s?.christmasTree?.[String(year)]||(Array.isArray(s?.claimed)&&s.claimed.includes('natal-'+year)));
}
function xmasTreeUnlocked(s=state){
 return Object.values(s?.christmasTree||{}).some(Boolean)||(Array.isArray(s?.claimed)&&s.claimed.some(k=>k.startsWith('natal-')));
}
function xmasTreeVisible(s=state){
 return typeof pendingTreeYear==='function'&&pendingTreeYear(s)!==null;
}
function updateEventBadge(){
 const el=$('eventBtn');
 if(!el)return;
 const ev=activeEvent();
 const done=state.tutorial==='done'&&!storageBlocked;
 const unclaimedNatal=done&&ev?.kind==='natal'&&!christmasTreeClaimed(ev.year,state);
 const unclaimedNewYear=done&&ev?.kind==='newyear'&&!hasClaimed(ev.id);
 const nyReplay=done&&ev?.kind==='newyear'&&isNewYearDay()&&hasClaimed(ev.id);
 const freeHall=done&&activeCount(state,'hall')===0;
 const pendingYr=done&&typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
 const showBtn=unclaimedNatal||unclaimedNewYear||freeHall||!!pendingYr||nyReplay;
 el.hidden=!showBtn;
 if(!showBtn)return;
 const act=unclaimedNatal?'natal':unclaimedNewYear?'newyear':freeHall?'placeHall':pendingYr?'placeXmasTree':'newyear';
 const pic=unclaimedNatal?'gift':unclaimedNewYear?'firework':freeHall?'hall':pendingYr?'gift':'firework';
 const label=unclaimedNatal?tr('Christmas Gift!','Hadiah Natal!'):unclaimedNewYear?tr('New Year '+ev.year+'!','Tahun Baru '+ev.year+'!'):freeHall?tr('City Hall · Free','Kantor Wali Kota · Gratis'):pendingYr?tr('Place Tree '+pendingYr,'Pasang Pohon Natal '+pendingYr):tr('Fireworks 🎆','Kembang Api 🎆');
 const dot=unclaimedNatal||unclaimedNewYear||freeHall;
 const sig=act+':'+label;
 if(el.dataset.label===sig)return;
 el.dataset.label=sig;
 el.dataset.do=act;
 el.setAttribute('aria-label',label);
 el.innerHTML=art(pic,28)+'<span>'+label+'</span>'+(dot?'<b class="evDot">!</b>':'');
}
function openChristmasEvent(){
 const ev=activeEvent();
 if(!ev||ev.kind!=='natal'){toast('Event Natal aktif tanggal 20–28 Desember.');return}
 closeDialog();choose(null);
 const claimed=christmasTreeClaimed(ev.year,state);
 const pendingYr=typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
 const mayor=esc(state.mayor||'Wali Kota');
 const msg=claimed?
  (pendingYr?'Hadiah Natal '+ev.year+' sudah kamu terima! Pohon Natal kenangan '+pendingYr+' siap dipasang gratis di tepi jalan kota (tidak bisa dibeli, gratis dipindah).':
   'Selamat Natal, '+mayor+'! Pohon Natal '+ev.year+' sudah jadi kenangan permanen di kotamu. Salju lembut dan lampu Natal aktif hingga 28 Desember. Cek juga menu <b>Surat</b> ya ♡'):
  'Selamat Natal, '+mayor+'! Kota kita diselimuti salju dan lampu berkelip. Ambil hadiah Natal '+ev.year+': <b>+500 koin</b> dan <b>Pohon Natal '+ev.year+'</b> (hadiah event 1× per tahun, tidak bisa dibeli, berplakat tahun '+ev.year+', gratis dipindah). Cek juga menu <b>Surat</b> ya ♡';
 const actionBtn=!claimed?btn('claimNatal',art('gift',22)+'Ambil hadiah Natal','primary'):
  pendingYr?btn('placeXmasTree',art('xmas_tree',24)+'Pasang Pohon Natal '+pendingYr,'primary'):
  btn('close','Tutup','primary');
 panel='natal';
 $('shade').classList.add('presidentDialog');
 $('shade').hidden=false;
 $('dialog').innerHTML='<div class="presidentContent"><div class="presidentImage">'+art('president',120)+'</div>'+
  '<div class="presidentText"><div class="presidentTop"><span class="speaker">Presiden Bima</span><small>Event Natal '+ev.year+'</small></div>'+
  '<h2 id="dialogTitle">Selamat Natal!</h2><p>'+msg+'</p></div></div>'+
  '<div class="presidentActions">'+(claimed&&!pendingYr?'':btn('close','Nanti saja'))+actionBtn+'</div>';
}
function claimChristmasGift(yearOverride){
 const ev=activeEvent();
 if(!ev||ev.kind!=='natal'){toast('Hadiah Natal hanya tersedia saat event Natal (20–28 Des).');return}
 if(yearOverride!==undefined&&Number(yearOverride)!==ev.year){toast('Hadiah hanya berlaku untuk tahun '+ev.year+'.');return}
 if(christmasTreeClaimed(ev.year,state)){openChristmasEvent();return}
 if(!state.christmasTree||typeof state.christmasTree!=='object')state.christmasTree={};
 state.christmasTree[String(ev.year)]=true;
 markClaimed(ev.id);
 state.money+=500;
 historyList=[];
 changed();ding(true);celebrate();
 toast('Hadiah Natal '+ev.year+' +500 koin & Pohon Natal '+ev.year+' terbuka!');
 openChristmasEvent();
}
function placeChristmasTree(){
 const yr=typeof pendingTreeYear==='function'?pendingTreeYear(state):null;
 if(!yr){closeDialog();return}
 closeDialog();choose('xmas_tree');
 toast('Pasang Pohon Natal '+yr+' (gratis) di tepi jalan.');
}
function openNewYearEvent(){
 const ev=activeEvent();
 if(!ev||ev.kind!=='newyear'){toast('Event Tahun Baru aktif tanggal 1–3 Januari.');return}
 clearTimeout(newYearDialogTimer);newYearDialogTimer=0;
 closeDialog();choose(null);
 const claimed=hasClaimed(ev.id);
 const mayor=esc(state.mayor||'Wali Kota');
 const cityName=esc(state.name||GAME_TITLE);
 const msg=claimed?
  'Selamat Tahun Baru '+ev.year+', '+mayor+'! Hadiah tahun barumu sudah diterima. Kamu tetap bisa menyalakan pertunjukan kembang api di langit '+cityName+' kapan saja. Cek juga menu <b>Surat</b> ya ♡':
  'Selamat Tahun Baru '+ev.year+', '+mayor+'! Langit '+cityName+' menyala dengan kembang api untukmu. Ambil hadiah Tahun Baru '+ev.year+': <b>+500 koin</b> (1× per tahun) dan cek pesan spesial di menu <b>Surat</b> ya ♡';
 const leftBtn=claimed?btn('close','Tutup'):btn('replayFireworks','Kembang Api');
 const rightBtn=claimed?btn('replayFireworks',art('firework',22)+'Nyalakan Kembang Api','primary'):btn('claimNewYear',art('firework',22)+'Ambil +500 koin','primary');
 panel='newyear';
 $('shade').classList.add('presidentDialog');
 $('shade').hidden=false;
 $('dialog').innerHTML='<div class="presidentContent"><div class="presidentImage">'+art('president',120)+'</div>'+
  '<div class="presidentText"><div class="presidentTop"><span class="speaker">Presiden Bima</span><small>Tahun Baru '+ev.year+'</small></div>'+
  '<h2 id="dialogTitle">Selamat Tahun Baru '+ev.year+'!</h2><p>'+msg+'</p></div></div>'+
  '<div class="presidentActions">'+leftBtn+rightBtn+'</div>';
}
function claimNewYearGift(){
 const ev=activeEvent();
 if(!ev||ev.kind!=='newyear'){toast('Hadiah Tahun Baru hanya tersedia tanggal 1–3 Januari.');return}
 if(hasClaimed(ev.id)){openNewYearEvent();return}
 markClaimed(ev.id);
 state.money+=500;
 historyList=[];
 changed();
 if(typeof sfx==='function')sfx('newyear');else ding(true);
 celebrate();
 if(typeof startFireworks==='function')startFireworks(18);
 toast('Hadiah Tahun Baru '+ev.year+' +500 koin diterima! 🎆');
 openNewYearEvent();
}
function replayNewYearFireworks(){
 clearTimeout(newYearDialogTimer);newYearDialogTimer=0;
 closeDialog();choose(null);
 if(typeof startFireworks==='function')startFireworks(20);
 if(typeof sfx==='function')sfx('newyear');else ding(true);
 toast('🎆 Kembang api Tahun Baru menyala di langit kotamu!');
}
function triggerNewYearCelebration(year){
 markClaimed('newyear-show-'+year);
 save();
 if(typeof startFireworks==='function')startFireworks(22);
 if(typeof sfx==='function')sfx('newyear');else ding(true);
 toast('🎆 Selamat Tahun Baru '+year+'! Cek juga menu Surat ♡');
 hud();
 clearTimeout(newYearDialogTimer);
 newYearDialogTimer=setTimeout(()=>{
  if(!panel&&!pending&&!mode&&!loadingOpen()&&activeEvent()?.kind==='newyear')openNewYearEvent();
 },NEW_YEAR_DIALOG_DELAY);
}
function checkLiveEvents(force=false){
 const ev=activeEvent();
 const willCelebrate=loaded&&!storageBlocked&&!loadingOpen()&&state.tutorial==='done'&&
  ev?.kind==='newyear'&&isNewYearDay()&&!hasClaimed('newyear-show-'+ev.year)&&
  !pending&&panel!=='offline'&&panel!=='president';
 if(typeof checkScheduledLetters==='function')checkScheduledLetters(willCelebrate);
 updateEventBadge();
 if(willCelebrate)triggerNewYearCelebration(ev.year);
}
