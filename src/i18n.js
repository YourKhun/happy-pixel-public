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

const enTypes={
 road:['Road','Connect land to the main road network.'],
 home:['House','Cozy home with a garden for 18 residents.'],
 flat:['Apartment','Multi-story housing for 70 residents.'],
 shop:['Bakery','Creates 15 jobs and sells warm bread.'],
 cafe:['Cafe','Creates 22 jobs and a cozy hangout spot.'],
 office:['Office','Provides jobs for 65 residents.'],
 power:['Wind Turbine','Clean turbine generating 35 power units.'],
 water:['Water Tower','Provides 35 units of clean water.'],
 clinic:['Clinic','Healthcare coverage for 250 residents.'],
 school:['School','Education coverage for 250 residents.'],
 park:['Park','Shade streets with cherry blossom trees.'],
 fountain:['Fountain','Plaza with a tiered water fountain.'],
 love:['Heart Park','Heart-shaped garden to brighten your city.'],
 xmas_tree:['Christmas Tree','Annual holiday keepsake (cannot be bought). Free to move, 0 upkeep.'],
 bundaran_hi:['HI Roundabout','Iconic 3×3 landmark. +8% business revenue & +120 green.'],
 hall:['City Hall','City headquarters (free). Evolves as your city levels up.'],
 factory_s:['Factory','High-income industry (coming soon).'],
 pltn:['Nuclear Plant','Massive clean energy plant (Level 8, coming soon).'],
 monas:['Monas','National 3×3 landmark (Level 8, coming soon).'],
 istana_presiden:['Presidential Palace','Ultimate 4×4 landmark (Level 10, coming soon).'],
 bridge:['Bridge','Connects both sides of the river.'],
 move:['Move','Relocate a building without resetting level or coins.'],
 clear:['Remove','Refunds 50% of construction cost.']
};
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
