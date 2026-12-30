'use strict';
// Cozy Home Screen over a LIVE ANIMATED isometric pixel city (player's own city if built,
// or a lush animated Showcase City for new players!) + our bouncing pixel house mascot!
let homeOpen=false,homeRaf=0,homeStart=0,homeCamT=0,homeDemoState=null,homeDemoCity=null;

function getHomeDemo(){
 const snow=typeof isSnow==='function'&&isSnow();
 if(!homeDemoState||homeDemoState._snow!==snow){
  const cells={
   '-4,0':{x:-4,y:0,t:'road',l:1},'-3,0':{x:-3,y:0,t:'road',l:1},'-2,0':{x:-2,y:0,t:'road',l:1},
   '-1,0':{x:-1,y:0,t:'road',l:1},'0,0':{x:0,y:0,t:'road',l:1},'1,0':{x:1,y:0,t:'road',l:1},
   '2,0':{x:2,y:0,t:'road',l:1},'3,0':{x:3,y:0,t:'road',l:1},'4,0':{x:4,y:0,t:'road',l:1},'5,0':{x:5,y:0,t:'road',l:1},
   '0,1':{x:0,y:1,t:'road',l:1},'0,2':{x:0,y:2,t:'road',l:1},'0,3':{x:0,y:3,t:'road',l:1},
   '-1,3':{x:-1,y:3,t:'road',l:1},'1,3':{x:1,y:3,t:'road',l:1},'2,3':{x:2,y:3,t:'road',l:1},'3,3':{x:3,y:3,t:'road',l:1},'4,3':{x:4,y:3,t:'road',l:1},
   '-3,-2':{x:-3,y:-2,t:'hall',l:1,w:2},
   '-1,-1':snow?{x:-1,y:-1,t:'xmas_tree',l:1,year:2026}:{x:-1,y:-1,t:'park',l:1},
   '0,-1':{x:0,y:-1,t:'power',l:2},'1,-1':{x:1,y:-1,t:'water',l:2},
   '2,-2':{x:2,y:-2,t:'clinic',l:1,w:2},'4,-2':{x:4,y:-2,t:'school',l:1,w:2},
   '-4,1':{x:-4,y:1,t:'bundaran_hi',l:1,w:3},
   '1,1':{x:1,y:1,t:'shop',l:2},'2,1':{x:2,y:1,t:'cafe',l:2},
   '3,1':{x:3,y:1,t:'home',l:2},'4,1':{x:4,y:1,t:'home',l:2},
   '1,2':{x:1,y:2,t:'fountain',l:1},'2,2':{x:2,y:2,t:'home',l:2},'3,2':{x:3,y:2,t:'home',l:1},'4,2':{x:4,y:2,t:'park',l:1},
   '-1,4':{x:-1,y:4,t:'love',l:1},'0,4':{x:0,y:4,t:'flat',l:1,w:2},'2,4':{x:2,y:4,t:'office',l:1,w:2}
  };
  homeDemoState={...fresh({name:'Sunny Bay',mayor:'Mayor'}),_snow:snow,named:true,tutorial:'done',xp:540,pop:290,minute:640,cells};
  homeDemoCity=calculate(homeDemoState);
 }
 return {s:homeDemoState,m:homeDemoCity};
}

function renderHomeScene(dt){
 homeCamT+=dt;
 time+=dt*1.15;
 const useOwn=Object.keys(state?.cells||{}).length>=4;
 const realState=state,realCity=city;
 const prevCam={...camera};
 try{
  if(!useOwn){
   const demo=getHomeDemo();
   state=demo.s;city=demo.m;
  }
  const narrow=innerWidth<=680;
  camera.zoom=narrow?.82:.96;
  fit();
  // Frame the lively city on the right two-thirds so it shines beside the left menu!
  const [bx,by]=useOwn?coords(0,0):coords(.4,.6);
  const shiftX=narrow?0:-screen.width*.17;
  camera.x=bx+shiftX+Math.sin(homeCamT*.28)*28;
  camera.y=by+Math.cos(homeCamT*.22)*12;
  render(false);
 }finally{
  state=realState;city=realCity;
  camera=prevCam;
 }
}

function renderHomeScreen(){
 const el=$('homeScreen');
 if(!el)return;
 const hasSave=!!(state?.named||Object.keys(state?.cells||{}).length>0);
 if($('homeSub'))$('homeSub').textContent=hasSave&&state?.name&&state.name!==GAME_TITLE?
  state.name+' · '+tr('Day ','Hari ')+state.day:
  tr('A Cozy City-Building Adventure','Petualangan Kota Cozy');
 if($('homePlay'))$('homePlay').innerHTML='<i class="playTri" aria-hidden="true"></i>'+(hasSave?tr('CONTINUE','LANJUTKAN'):tr('START GAME','MULAI MAIN'));
 if(storageBlocked){
  $('homePlay').textContent=tr('RETRY SAVE','COBA MUAT LAGI');
  $('homeSub').textContent=tr('Save unavailable. Original data protected.','Simpanan tidak terbaca. Data asli dilindungi.');
 }
 if($('homeSaveInfo')){const b=$('homeSaveInfo');b.hidden=!embeddedGame()&&!storageBlocked;b.textContent=tr('⚠ Save info','⚠ Info simpanan')}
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
 homeCamT=0;
 el.hidden=false;
 el.classList.remove('leaving');
 $('hud').classList.add('onHome');
 renderHomeScreen();
}
function startFromHome(afterAction=null){
 const el=$('homeScreen');
 if(!homeOpen)return;
 if(!afterAction&&storageBlocked){location.reload();return}
 if(storageBlocked&&afterAction==='load'){show(tr('Save protected','Simpanan dilindungi'),'gear',storageHelp()+actions(btn('close',tr('Close','Tutup'),'primary')));return}
 homeOpen=false;
 if(typeof sfx==='function')sfx('open');
 if(el){
  el.classList.add('leaving');
  setTimeout(()=>{el.hidden=true;el.classList.remove('leaving')},240);
 }
 $('hud').classList.remove('onHome');
 goHome();
 if(afterAction==='load'){
  show(tr('Load city','Muat kota'),'manage',
   '<p>'+tr('Restore your city from a backup JSON file or a copied save code.','Pulihkan kotamu dari file cadangan JSON atau kode save yang disalin.')+'</p>'+
   btn('import',tr('Import JSON file','Muat file JSON'),'wide primary')+
   btn('pasteCode',tr('Paste save code','Tempel kode save'),'wide')+
   actions(btn('close',tr('Cancel','Batal'))));
  return;
 }
 if(afterAction==='opts'){settings();return}
 if(afterAction==='avatar'){state.named?personal():openGuide();return}
 if(state.offlineReward&&!storageBlocked)openOfflineReward();
 else if(state.tutorial==='active')resumeGuide();
 else if(typeof checkLiveEvents==='function')checkLiveEvents(true);
}
