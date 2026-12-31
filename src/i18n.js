'use strict';
// Lightweight bilingual i18n engine for Happy Pixel Public (English default, switchable to Indonesian).
const LANG_KEY='happy-pixel-public.lang';
let lang='en';
function initLang(){
 try{
  const saved=localStorage.getItem(LANG_KEY);
  lang=(saved==='id'||saved==='en')?saved:'en';
 }catch{lang='en'}
 document.documentElement.lang=lang;
}
const isEN=()=>lang==='en';
const tr=(en,id)=>lang==='en'?en:id;


const tName=t=>(isEN()?enTypes[t]?.[0]:null)||types[t]?.[0]||t;
const tDesc=t=>(isEN()?enTypes[t]?.[1]:null)||types[t]?.[2]||'';

const dockMeta=[
 {key:'Jalan',en:'Road',id:'Jalan'},
 {key:'Hunian',en:'Homes',id:'Hunian'},
 {key:'Bisnis',en:'Shops',id:'Bisnis'},
 {key:'Layanan',en:'Services',id:'Layanan'},
 {key:'Taman',en:'Parks',id:'Taman'},
 {key:'Pindah',en:'Move',id:'Pindah'},
 {key:'Bongkar',en:'Remove',id:'Bongkar'}
];
const tGroup=k=>{
 const m=dockMeta.find(d=>d.key===k);
 return m?tr(m.en,m.id):k;
};

const utilLabelsEN={
 police:'Police',fire:'Fire safety',bus_stop:'Transit',future_parking_lot:'Parking',
 future_post_office:'Postal service',kinder:'Early learning',library:'Literacy',
 pump:'Water',solar:'Power',
 power:'Power',water:'Water',clinic:'Health',school:'Education',
 park:'Green',fountain:'Green',love:'Green',bundaran_hi:'Landmark',hall:'Civic'
};
const tUtilLabel=t=>isEN()?(utilLabelsEN[t]||utilityRangeMeta[t]?.label||''):(utilityRangeMeta[t]?.label||'');

function setLang(next){
 lang=next==='id'?'id':'en';
 try{localStorage.setItem(LANG_KEY,lang)}catch{}
 document.documentElement.lang=lang;
 if(typeof initHUD==='function'&&loaded)initHUD();
 if(typeof mode!=='undefined'&&mode&&typeof choose==='function')choose(mode);
 if(typeof hud==='function'&&loaded)hud();
 if(typeof refreshStatus==='function'&&loaded)refreshStatus();
 if(typeof updateLabels==='function')updateLabels();
 if(typeof landscapeLabel==='function')landscapeLabel();
}
function toggleLang(){
 setLang(lang==='en'?'id':'en');
 if(typeof sfx==='function')sfx('tap');
 if(typeof panel!=='undefined'){
  if(typeof homeOpen!=='undefined'&&homeOpen&&typeof renderHomeScreen==='function')renderHomeScreen();
  if(panel==='gear'&&typeof settings==='function')settings();
  else if(panel==='president'&&typeof openGuide==='function')openGuide();
  else if(panel==='manage'&&typeof manage==='function')manage();
 }
 if(typeof toast==='function')toast(isEN()?'Language set to English':'Bahasa diubah ke Indonesia');
}
function langToggleBtn(cls='langMini'){
 return '<button type="button" class="'+cls+'" data-do="lang" title="'+tr('Switch language','Ganti bahasa')+'">'+tr('EN · Bahasa?','ID · English?')+'</button>';
}
