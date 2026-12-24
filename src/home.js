'use strict';
// Cozy reference-inspired Home Screen keeping our signature bouncing pixel house mascot!
let homeOpen=false,homeRaf=0,homeStart=0;

function renderHomeScreen(){
 const el=$('homeScreen');
 if(!el)return;
 const hasSave=!!(state?.named||Object.keys(state?.cells||{}).length>0);
 if($('homeSub'))$('homeSub').textContent=hasSave&&state?.name&&state.name!==GAME_TITLE?
  state.name+' · '+tr('Day ','Hari ')+state.day:
  tr('A Cozy City-Building Adventure','Petualangan Kota Cozy');
 if($('homePlay'))$('homePlay').innerHTML='<i class="playTri" aria-hidden="true"></i>'+(hasSave?tr('CONTINUE','LANJUTKAN'):tr('START GAME','MULAI MAIN'));
 if($('homeLoad'))$('homeLoad').textContent=tr('LOAD CITY','MUAT KOTA');
 if($('homeOpts'))$('homeOpts').textContent=tr('OPTIONS','PENGATURAN');
 if($('homeHelp'))$('homeHelp').textContent=tr('HOW TO PLAY','CARA MAIN');
 if($('homeMascotLbl'))$('homeMascotLbl').textContent=tr('CUSTOMIZE','PROFIL');
 if($('homeLang'))$('homeLang').textContent=isEN()?'EN · ID?':'ID · EN?';
 if($('homeVer'))$('homeVer').textContent=(typeof APP_VERSION==='string'?APP_VERSION:'v1')+' · WEB & WINDOWS';
 const cv=el.querySelector('#homeMascot');
 if(!cv||homeRaf)return;
 homeStart=performance.now();
 const c=cv.getContext('2d');
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const heart=(x,y)=>{
  rect('#ff7b93',x,y,2,2);rect('#ff7b93',x+3,y,2,2);
  rect('#ff7b93',x,y+1,5,2);rect('#ff7b93',x+1,y+3,3,1);rect('#ff7b93',x+2,y+4,1,1);
 };
 const loop=now=>{
  if(!homeOpen){homeRaf=0;return}
  const t=now-homeStart;
  const hop=Math.round(Math.abs(Math.sin(t/260))*5);
  const y=18-hop;
  c.clearRect(0,0,64,48);
  rect('rgba(36,57,90,.36)',22+hop/2,43,20-hop,2);
  for(let i=0;i<8;i++)rect('#c8534f',30-i*2,y+i,4+i*4,1);
  rect('#fdf0d5',19,y+8,26,17);
  const blink=t%2200<120;
  rect('#4a2c2a',25,y+13,3,blink?1:3);
  rect('#4a2c2a',36,y+13,3,blink?1:3);
  rect('#ff9fae',22,y+17,3,2);rect('#ff9fae',39,y+17,3,2);
  rect('#4a2c2a',29,y+18,1,1);rect('#4a2c2a',30,y+19,4,1);rect('#4a2c2a',34,y+18,1,1);
  heart(7,33-(t/68)%28);
  heart(52,33-(t/68+14)%28);
  homeRaf=requestAnimationFrame(loop);
 };
 homeRaf=requestAnimationFrame(loop);
}
function openHomeScreen(){
 const el=$('homeScreen');
 if(!el)return;
 homeOpen=true;
 el.hidden=false;
 el.classList.remove('leaving');
 $('hud').classList.add('onHome');
 renderHomeScreen();
}
function startFromHome(afterAction=null){
 const el=$('homeScreen');
 if(!homeOpen)return;
 homeOpen=false;
 if(typeof sfx==='function')sfx('open');
 if(el){
  el.classList.add('leaving');
  setTimeout(()=>{el.hidden=true;el.classList.remove('leaving')},240);
 }
 $('hud').classList.remove('onHome');
 if(afterAction==='load'){$('import')?.click();return}
 if(afterAction==='opts'){settings();return}
 if(afterAction==='avatar'){state.named?personal():openGuide();return}
 if(state.offlineReward&&!storageBlocked)openOfflineReward();
 else if(state.tutorial==='active')resumeGuide();
 else if(typeof checkLiveEvents==='function')checkLiveEvents(true);
}
