'use strict';
function moveCost(b){
 if(!b||decorTypes.has(b.t))return 0;
 const base=types[b.t]?.[1]||0;
 if(!base)return 0;
 const rate=b.l>=3?.2:b.l===2?.15:.1;
 return Math.round(base*rate);
}
function canMoveBuilding(m,b){
 return !!(b&&!isRoad(b.t)&&!(b.t==='hall'&&m.v1));
}
function moveReason(s,m,b,nx,ny){
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 if(!canMoveBuilding(m,b))return b?.t==='hall'?_t('Original City Hall stays in place','Kantor Wali Kota lama tetap di lokasi asal'):_t('This building cannot be moved','Bangunan ini tidak bisa dipindahkan');
 if(nx===b.x&&ny===b.y)return _t('Pick a different tile','Pilih lokasi baru yang berbeda');
 const w=cellSize(b);
 for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
  const cx=nx+dx,cy=ny+dy;
  if(!inside(cx,cy))return _t('Outside city border','Di luar batas kota');
  if(river(cx,cy))return _t('This river is protected','Sungai ini dilindungi');
  if(lockedLand(cx,cy,s))return northLockMsg();
  const occ=m.occ.get(key(cx,cy));
  if(occ&&occ!==b)return _t('Tile is occupied','Lahan sudah terisi');
 }
 const cost=moveCost(b);
 if(s.money<cost)return _t('Not enough coins ('+fmt(cost)+' coins)','Koin belum cukup ('+fmt(cost)+' koin)');
 if(!m.linked(nx,ny,w))return m.net.size?_t('Pick a tile next to a road','Pilih lahan di sisi jalan utama'):_t('Build a road first','Buat jalan dahulu');
 return '';
}
function moveFootprintPreview(s,m,b,nx,ny){
 const w=cellSize(b),out=[];
 const globalBad=moveReason(s,m,b,nx,ny);
 const anyCellBad=[];
 for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
  const cx=nx+dx,cy=ny+dy,occ=m.occ.get(key(cx,cy));
  const bad=!inside(cx,cy)||river(cx,cy)||lockedLand(cx,cy,s)||(!!occ&&occ!==b);
  anyCellBad.push(bad);
  out.push({x:cx,y:cy,ok:!bad});
 }
 if(globalBad&&!anyCellBad.some(Boolean)){
  for(const c of out)c.ok=false;
 }
 return out;
}
function moveCell(s,fromKey,nx,ny){
 const b=s.cells[fromKey];
 if(!b)return null;
 const cost=moveCost(b),toKey=key(nx,ny);
 const moved={...b,x:nx,y:ny};
 delete s.cells[fromKey];
 s.cells[toKey]=moved;
 s.money-=cost;
 return {fromKey,toKey,oldX:b.x,oldY:b.y,cost,moved};
}
const utilityRangeMeta={
 pump:{base:1,step:0,color:'#4dd9ff',edge:'#1678a8',label:'Air bersih'},
 solar:{base:1,step:0,color:'#ffd84d',edge:'#c99214',label:'Listrik'},
 power:{base:6,step:1,color:'#ffd84d',edge:'#c99214',label:'Listrik'},
 water:{base:6,step:1,color:'#4dd9ff',edge:'#1678a8',label:'Air bersih'},
 clinic:{base:7,step:1,color:'#ff7a8a',edge:'#b8324a',label:'Kesehatan'},
 police:{base:5,step:1,color:'#65b8ff',edge:'#214ea4',label:'Keamanan',area:true,mood:2,coins:1},
 fire:{base:6,step:1,color:'#ff9473',edge:'#c33f2e',label:'Pemadam',area:true,mood:2,coins:1},
 bus_stop:{base:4,step:1,color:'#78e6b5',edge:'#137960',label:'Transit',area:true,homeJobs:2,businessJobs:1},
 future_parking_lot:{base:4,step:1,color:'#ffe678',edge:'#ad6c17',label:'Parkir',area:true,homeJobs:1,businessJobs:2},
 future_post_office:{base:5,step:1,color:'#ffb8df',edge:'#b13d78',label:'Pos',area:true,mood:2,businessCoins:2},
 kinder:{base:4,step:1,color:'#ffb472',edge:'#b25725',label:'Pendidikan awal',area:true},
 school:{base:7,step:1,color:'#88a8ff',edge:'#3954b5',label:'Pendidikan',area:true},
 library:{base:9,step:1,color:'#c9a2ff',edge:'#7943ae',label:'Literasi',area:true},
 park:{base:4,step:1,color:'#66e67a',edge:'#288743',label:'Ruang hijau'},
 fountain:{base:5,step:1,color:'#5ee6c8',edge:'#1e8a78',label:'Ruang hijau'},
 love:{base:6,step:0,color:'#ff85b3',edge:'#b53b6e',label:'Ruang hijau'},
 bundaran_hi:{base:8,step:0,color:'#ffe066',edge:'#b88614',label:'Bonus landmark'},
 hall:{base:5,step:0,color:'#78f0d8',edge:'#1f8a7a',label:'Pemerintahan'}
};
function utilityRange(t,l=1,cityLevel=1){
 const meta=utilityRangeMeta[t];
 if(!meta)return 0;
 if(supplyType(t))return 1;
 return meta.base+Math.max(0,(l||1)-1)*meta.step;
}
function inRangeOf(src,tx,ty,tw=1,cityLevel=1){
 const r=utilityRange(src.t,src.l,cityLevel);
 if(!r)return false;
 return lotDistance(src,tx,ty,tw)<=r+.25;
}
function lotDistance(src,tx,ty,tw){
 const sw=cellSize(src);
 const sx=src.x+(sw-1)/2,sy=src.y+(sw-1)/2;
 const dx=tx+(tw-1)/2,dy=ty+(tw-1)/2;
 return Math.hypot(dx-sx,dy-sy);
}
// Jobs and revenue belong to individual lots. Overlapping providers of the
// same type share a single award, credited to the nearest one for inspection.
function calculateAreas(buildings, targets, inactive){
 const providers=new Map(), lots=new Map();
 const coverage={police:0,fire:0,future_post_office:0};
 const moodByType={};
 let jobs=0,revenue=0,seats=0,capacity=0,libraryXP=0;
 // Compare squared distances between footprint centers. Reuse the same
 // candidates for education instead of scanning every home a second time.
 const schools=[],catchments=[];
 for(const b of buildings){
  const meta=utilityRangeMeta[b.t];
  if(!meta?.area)continue;
  const id=key(b.x,b.y),active=!inactive.has(id);
  const places=(types[b.t][3].edu||0)*b.l;
  const source={b,active,range:utilityRange(b.t,b.l),homes:0,businesses:0,
   credited:0,jobs:0,revenue:0,seats:0,capacity:places};
  providers.set(id,source);
  if(!active)continue;
  const d=(cellSize(b)-1)/2;
  catchments.push({source,x:b.x+d,y:b.y+d,r2:(source.range+.25)**2});
  if(places){
   source.nearby=[];
   capacity+=places;
   schools.push(source);
   if(b.t==='library')libraryXP=1;
  }
 }
 // Use stable coordinates as tie breakers, independent of build/save order.
 const byPosition=(a,b)=>a.b.x-b.b.x||a.b.y-b.b.y;
 schools.sort((a,b)=>a.range-b.range||byPosition(a,b));
 for(const b of targets){
  const beds=(types[b.t][3].beds||0)*b.l;
  const lot={b,beds,seats:0,services:[],jobs:0,revenue:0};
  lots.set(key(b.x,b.y),lot);
  const nearest=new Map();
  const d=(cellSize(b)-1)/2,cx=b.x+d,cy=b.y+d;
  for(const {source,x,y,r2} of catchments){
   if(source.capacity&&!beds)continue;
   const dx=x-cx,dy=y-cy,distance=dx*dx+dy*dy;
   if(distance>r2)continue;
   if(beds)source.homes++;else source.businesses++;
   if(source.capacity){source.nearby.push({lot,distance});continue}
   const t=source.b.t;
   const old=nearest.get(t);
   if(!old||distance<old.distance||distance===old.distance&&byPosition(source,old.source)<0){
    nearest.set(t,{source,distance});
   }
  }
  for(const [t,{source}] of nearest){
   const meta=utilityRangeMeta[t];
   const extraJobs=(beds?meta.homeJobs:meta.businessJobs)||0;
   const coins=meta.coins||(!beds&&meta.businessCoins)||0;
   if(meta.mood)coverage[t]++;
   source.credited++;
   source.jobs+=extraJobs;source.revenue+=coins;
   lot.jobs+=extraJobs;lot.revenue+=coins;
   lot.services.push({t,jobs:extraJobs,coins});
  }
  jobs+=lot.jobs;revenue+=lot.revenue;
 }
 // Compact catchments allocate first. Larger ones fill remaining beds,
 // nearest first. Each place and each bed can be counted only once.
 for(const school of schools){
  const nearby=school.nearby;
  delete school.nearby;
  nearby.sort((a,b)=>a.distance-b.distance||byPosition(a.lot,b.lot));
  for(const {lot} of nearby){
   if(school.seats===school.capacity)break;
   if(lot.seats===lot.beds)continue;
   const places=Math.min(lot.beds-lot.seats,school.capacity-school.seats);
   lot.seats+=places;school.seats+=places;seats+=places;
   school.credited++;
   lot.services.push({t:school.b.t,seats:places});
  }
 }
 let mood=0;
 for(const [t,count] of Object.entries(coverage)){
  moodByType[t]=Math.round(utilityRangeMeta[t].mood*count/Math.max(1,lots.size));
  mood+=moodByType[t];
 }
 return {providers,lots,coverage,moodByType,mood,jobs,revenue,seats,capacity,libraryXP};
}
function coverageStats(s,m,src){
 const source=m.areas.providers.get(key(src.x,src.y));
 if(source){
  const total=source.capacity?[...m.areas.lots.values()].filter(lot=>lot.beds).length:m.areas.lots.size;
  return {covered:source.homes+source.businesses,total,range:source.range};
 }
 const r=utilityRange(src.t,src.l,m.level);
 if(!r)return {covered:0,total:0,range:0};
 let covered=0,total=0;
 for(const b of Object.values(s.cells)){
  if(b===src||!needsService(b.t))continue;
  total++;
  if(supplyType(src.t)){
   if((src.t==='hall'&&m.v1||m.linked(src.x,src.y,cellSize(src)))&&m.linked(b.x,b.y,cellSize(b)))covered++;
  }else if(inRangeOf(src,b.x,b.y,cellSize(b),m.level))covered++;
 }
 return {covered,total,range:r};
}
const cellSize=b=>(b&&Number.isSafeInteger(b.w)&&b.w>=1&&b.w<=4)?b.w:1;
const newSize=t=>tileSizes[t]||1;
const hallTier=lvl=>lvl>=10?4:lvl>=6?3:lvl>=3?2:1;
// Tap coins per 1 in-game hour (max 3h stored), indexed by building level 1..3.
// Replaces part of automatic midnight tax (never double-counted).
const MAX_COIN_HOURS = 3;
const key=(x,y)=>x+','+y;
const river=(x,y)=>y===-4||y===-5;
const NORTH_BANK_LOCKED=true;
const NORTH_UNLOCK_LEVEL=3;
const isV1Save=s=>s?.cells?.['0,0']?.t==='hall'&&cellSize(s.cells['0,0'])===1;
const cityLevelOf=s=>1+Math.floor((s?.xp||0)/100);
const lockedLand=(x,y,s=state)=>NORTH_BANK_LOCKED&&y<=-6&&!isV1Save(s)&&cityLevelOf(s)<NORTH_UNLOCK_LEVEL;
const NORTH_LOCK_MSG='Across the river is still locked · Reach Level 3 & build a Bridge!';
const northLockMsg=()=>typeof tr==='function'?tr('Across the river is still locked · Reach Level 3 & build a Bridge!','Lahan seberang sungai masih terkunci · Capai Level 3 & bangun Jembatan!'):NORTH_LOCK_MSG;
function placedTreeYears(s){
 const years=new Set();
 for(const b of Object.values(s?.cells||{}))if(b.t==='xmas_tree')years.add(Number.isSafeInteger(b.year)?b.year:2026);
 return years;
}
function pendingTreeYear(s){
 const placed=placedTreeYears(s);
 const claims=Object.entries(s?.christmasTree||{}).filter(([,v])=>v===true).map(([k])=>Number(k)).filter(y=>Number.isSafeInteger(y)&&y>=2020&&y<=2100);
 if(Array.isArray(s?.claimed)){
  for(const cid of s.claimed){
   const m=/^natal-(\d{4})$/.exec(cid);
   if(m){const y=Number(m[1]);if(y>=2020&&y<=2100&&!claims.includes(y))claims.push(y)}
  }
 }
 claims.sort((a,b)=>a-b);
 return claims.find(y=>!placed.has(y))??null;
}
const inside=(x,y)=>x>=-15&&x<=15&&y>=-15&&y<=15;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const near=(x,y,fn)=>dirs.some(([a,b])=>fn(x+a,y+b));
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
const fmt=n=>Math.round(n).toLocaleString(typeof isEN==='function'&&isEN()?'en-US':'id-ID');
const cash=n=>(n>=0?'+':'−')+fmt(Math.abs(n));
const greeting='Hello, Mayor!\n\nWelcome to Happy Pixel. Start from an empty plot by the river, design roads, build homes, and grow your cozy dream city.\n\nHave fun building! ♡';
const GAME_TITLE='Happy Pixel';
const SAVE_VERSION=3;
// [escalation rate per extra active unit beyond starter grace, grace count, max multiplier]
const priceCurve={
 road:[0,0,1],
 park:[.03,1,2],fountain:[.05,1,2.5],love:[.1,1,3],
 home:[.1,3,2.6],flat:[.12,1,2.6],
 shop:[.1,1,3],cafe:[.1,1,3],office:[.12,1,3],
 family:[.1,1,2.6],stall:[.1,1,3],market:[.1,1,3],mart:[.1,1,3],
 power:[.06,2,2],water:[.06,2,2],solar:[.06,2,2],pump:[.06,2,2],
 clinic:[.06,2,2],school:[.06,2,2],kinder:[.06,2,2],library:[.06,2,2],
 police:[.06,2,2],fire:[.06,2,2],bus_stop:[.06,2,2],
 future_cherry_tree:[.03,1,2],future_bench:[.03,1,2],future_streetlight:[.03,1,2],future_flower_garden:[.03,1,2],
 future_playground:[.05,1,2.5],future_treehouse:[.05,1,2.5],future_gazebo:[.05,1,2.5],future_fish_pond:[.05,1,2.5],future_fishing_pier:[.05,1,2.5],future_statue:[.05,1,2.5],
 future_garden_home:[.1,1,2.6],future_boarding_house:[.1,1,2.6],future_flats:[.12,1,2.6],
 future_ice_cream_stand:[.1,1,3],future_florist:[.1,1,3],future_restaurant:[.1,1,3],future_bookstore:[.1,1,3],future_boutique:[.1,1,3],future_salon:[.1,1,3],future_garage:[.12,1,3],
 future_parking_lot:[.06,2,2],future_post_office:[.06,2,2]
};
function activeCount(s,t){
 let n=0;for(const b of Object.values(s.cells))if(b.t===t)n++;return n;
}
function activeUpgrades(s){
 let n=0;for(const b of Object.values(s.cells))if(b.l>1)n+=b.l-1;return n;
}
function initPeak(s){
 const p={};for(const b of Object.values(s.cells))p[b.t]=(p[b.t]||0)+1;return p;
}
function buildCost(s,t,offset=0,totals=null){
 const base=types[t]?.[1]||0;
 if(!base)return 0;
 const [rate,grace,maxMult]=priceCurve[t]||[0,0,1];
 if(!rate)return base;
 const count=(totals?(totals[t]||0):activeCount(s,t))+offset;
 const extra=count<grace?0:count-grace+1;
 if(!extra)return base;
 // After four increases use a linear slope, keeping large districts affordable.
 const multiplier=(1+rate)**Math.min(extra,4)+Math.max(0,extra-4)*rate*.65;
 return Math.min(Math.floor(base*maxMult),Math.round(base*multiplier/10)*10);
}
function cellPaid(b){
 if(!b)return 0;
 if(Number.isSafeInteger(b.paid)&&b.paid>=0)return b.paid;
 return Math.floor((types[b.t]?.[1]||0)*[0,1,1.75,3][b.l]);
}
function fresh({name=GAME_TITLE,mayor='',avatar='female',note=greeting}={}){
 return {version:SAVE_VERSION,name,mayor,avatar:avatar==='male'?'male':'female',note,named:false,cells:{},day:1,minute:480,money:5000,pop:0,
  tax:9,bizTax:11,pbbTax:2,bus:false,festival:false,xp:0,quest:0,built:{},peak:{},peakUpgrades:0,collected:{},
  claimed:[],christmasTree:{},read:false,readLetters:[],upgrades:0,grants:0,tutorial:'active',
  maxTime:0,offlineReward:null,offlineDay:null};
}
function taxRates(s){
 return {
  pph:Number.isSafeInteger(s.tax)?s.tax:9,
  biz:Number.isSafeInteger(s.bizTax)?s.bizTax:11,
  pbb:Number.isSafeInteger(s.pbbTax)?s.pbbTax:2
 };
}
function tapUnit(b,support=1){
 const r=tapRates[b?.t]?.[b.l]||0;
 return r?Math.max(1,Math.round(r*(.4+.6*support))):0;
}
// At higher rates, a smaller share of activity remains taxable.
function effectiveTax(rate,standard,scale){
 const excess=rate-standard;
 return excess<=0?rate:standard+excess/(1+excess/scale);
}
function taxHappiness(pph,biz,pbb){
 return [-3*(pph-9),Math.round(-1.2*(biz-11)),Math.round(-1.5*(pbb-2))];
}
function happinessFactors(s,m){
 const p=Math.max(1,s.pop),{pph,biz,pbb}=taxRates(s);
 const util=Math.round(14*m.support-32*(1-m.support));
 const work=Math.round(14*Math.min(1,m.jobs/(p*.65)));
 const green=Math.round(13*Math.min(1,m.green/p));
 const health=Math.round(10*Math.min(1,m.health/p));
 const edu=Math.round(10*Math.min(1,m.edu/p));
 const [pphDelta,bizDelta,pbbDelta]=taxHappiness(pph,biz,pbb);
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 const local=(en,id)=>typeof tr==='function'?tr(en,id):id;
 const list=[
  ...Object.entries(m.areas.coverage).map(([t,n])=>({
   label:typeof tName==='function'?tName(t):types[t][0],
   delta:m.areas.moodByType[t],max:utilityRangeMeta[t].mood,
   hint:n+' / '+m.areas.lots.size+local(' active homes and businesses covered.',' hunian dan bisnis aktif terjangkau.')
  })),
  {label:local('Local transport','Transportasi lokal'),delta:0,max:0,
   detail:'+'+fmt(m.areas.jobs)+local(' jobs',' lowongan'),
   hint:local('Bus stops and parking contribute to the jobs score.','Halte dan parkiran ikut menentukan nilai lapangan kerja.')},
  {label:_t('Power & water','Listrik & air'),delta:util,max:14,hint:m.use>m.power&&m.use>m.water?_t('Add a Wind Turbine and Water Tower.','Tambah PLTB dan Menara air.'):m.use>m.power?_t('Add a Wind Turbine for power.','Tambah PLTB untuk listrik.'):m.use>m.water?_t('Build a Water Tower.','Bangun Menara air.'):_t('Utilities supplied.','Pasokan terpenuhi.')},
  {label:_t('Jobs','Lapangan kerja'),delta:work,max:14,hint:work<14?_t('Open a Bakery, Cafe, or Office.','Buka Toko roti, Kafe, atau Perkantoran.'):_t('Plenty of jobs available.','Warga mudah bekerja.')},
  {label:_t('Parks & green space','Taman & ruang hijau'),delta:green,max:13,hint:green<13?_t('Add a Park or Fountain.','Tambah Taman atau Air mancur.'):_t('Shady and peaceful.','Lingkungan teduh & asri.')},
  {label:_t('Healthcare','Kesehatan'),delta:health,max:10,hint:health<10?_t('Add or upgrade a Clinic.','Tambah atau tingkatkan Klinik.'):_t('Clinics cover everyone.','Klinik mencukupi.')},
  {label:local('Education','Pendidikan'),delta:edu,max:10,
   hint:fmt(m.edu)+' / '+fmt(m.eduCapacity)+local(' places available to homes.',' tempat belajar menjangkau hunian.')},
  {label:_t('Income Tax ('+pph+'%)','PPh 21 Warga ('+pph+'%)'),delta:pphDelta,max:0,hint:pphDelta>0?_t('Low income tax keeps citizens happy.','PPh warga ringan, daya beli naik.'):pphDelta<0?_t('High income tax hurts mood.','PPh warga tinggi bikin mengeluh.'):_t('Balanced income tax rate.','Tarif PPh warga seimbang.')},
  {label:_t('Sales & Corp Tax ('+biz+'%)','PPN & PPh Badan ('+biz+'%)'),delta:bizDelta,max:0,hint:bizDelta>0?_t('Business-friendly rates.','Pajak usaha ramah, harga terjangkau.'):bizDelta<0?_t('High business tax raises prices.','Pajak bisnis tinggi menaikkan harga barang.'):_t('Fair business tax rate.','Tarif pajak bisnis wajar (standar PPN 11%).')},
  {label:_t('Property Tax ('+pbb+'%)','PBB-P2 Bangunan ('+pbb+'%)'),delta:pbbDelta,max:0,hint:pbbDelta>0?_t('Light property tax.','PBB properti ringan.'):pbbDelta<0?_t('High property tax burdens owners.','PBB tinggi membebani pemilik bangunan.'):_t('Balanced property tax.','Tarif PBB seimbang.')}
 ];
 if(s.bus)list.push({label:_t('Free transit bus','Bus gratis'),delta:4,max:4,hint:_t('Free public transit active.','Transportasi gratis aktif.')});
 if(s.festival)list.push({label:_t('City festival','Festival kota'),delta:6,max:6,hint:_t('Festive city mood.','Suasana kota meriah.')});
 if(m.inactive.size)list.push({label:local('Disconnected lots','Bangunan nonaktif'),delta:-Math.min(25,m.inactive.size*4),max:0,
  hint:local('Connect roads, power and water.','Hubungkan jalan, listrik, dan air.')});
 return list;
}
function calculate(s){
 const net=new Set(), q=[], count={}, totals={}, occ=new Map(), sum={beds:0,jobs:0,power:0,water:0,use:0,cost:0,tax:0,green:0,health:0,edu:0};
 const buildings=Object.values(s.cells);
 for(const b of buildings){
  totals[b.t]=(totals[b.t]||0)+1;
  const w=cellSize(b);
  for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++)occ.set(key(b.x+dx,b.y+dy),b);
 }
 // Old V1 cities keep their 1x1 town hall at 0,0 as road root. New cities start at the first road.
 const hallCell=buildings.find(b=>b.t==='hall')||null;
 const v1=s.cells['0,0']?.t==='hall'&&cellSize(s.cells['0,0'])===1;
 const root=v1?s.cells['0,0']:buildings.find(b=>isRoad(b.t));
 if(root){
  q.push([root.x,root.y]);
  if(!v1)net.add(key(root.x,root.y));
 }
 for(let i=0;i<q.length;i++){
  const [x,y]=q[i];
  for(const [a,b] of dirs){
   let k=key(x+a,y+b);
   if(!net.has(k)&&isRoad(s.cells[k]?.t)){net.add(k);q.push([x+a,y+b]);}
  }
 }
 const linked=(x,y,w=1)=>{
  for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
   if(near(x+dx,y+dy,(a,b)=>net.has(key(a,b))))return true;
  }
  return false;
 };
 const level=1+Math.floor(s.xp/100);
 // Roads in net form a single connected component. A service reaches a lot
 // when any tile of its footprint shares an edge with that component.
 const connected=b=>(v1&&b.t==='hall')||linked(b.x,b.y,cellSize(b));
 const liveSources=buildings.filter(b=>supplyType(b.t)&&connected(b));
 const hasPower=liveSources.some(b=>types[b.t][3].power);
 const hasWater=liveSources.some(b=>types[b.t][3].water);
 const powerCovered=new Set(),waterCovered=new Set(),inactive=new Set();
 let outOfPower=0,outOfWater=0;
 for(const b of buildings){
  if(!needsService(b.t))continue;
  const id=key(b.x,b.y),wired=connected(b);
  if(wired&&hasPower)powerCovered.add(id);else outOfPower++;
  if(wired&&hasWater)waterCovered.add(id);else outOfWater++;
  if(!wired||!hasPower||!hasWater)inactive.add(id);
 }
 let isolated=0,taxableUnits=0;
 const activeProducers=[];
 for(const b of buildings){
  const w=cellSize(b);
  if(!isRoad(b.t)&&!(b.t==='hall'&&v1)&&!linked(b.x,b.y,w)){isolated++;continue}
  count[b.t]=(count[b.t]||0)+1;
  if(inactive.has(key(b.x,b.y)))continue;
  if(tapRates[b.t]){activeProducers.push(b);taxableUnits+=b.l}
  if(b.t==='hall'){
   if(v1){sum.power+=30;sum.water+=30;sum.jobs+=12}
   else{
    const tier=hallTier(level);
    sum.power+=[0,10,20,35,55][tier];sum.water+=[0,10,20,35,55][tier];sum.jobs+=[0,8,14,22,32][tier];
   }
  }else{
   for(const [k,v] of Object.entries(types[b.t][3]))sum[k]+=v*b.l;
  }
 }
 const areas=calculateAreas(buildings,activeProducers,inactive);
 sum.jobs+=areas.jobs;
 // Bookstores retain their existing city-wide education contribution.
 const eduCapacity=sum.edu;
 sum.edu=eduCapacity-areas.capacity+areas.seats;
 let {use,power,water,green,beds,jobs,health,edu}=sum;
 const support=Math.min(1,power/Math.max(1,use),water/Math.max(1,use));
 const p=Math.max(1,s.pop),work=Math.min(1,jobs/(p*.65)),{pph,biz,pbb}=taxRates(s);
 const taxMood=taxHappiness(pph,biz,pbb).reduce((total,v)=>total+v,0);
 const serviceMood=areas.mood-Math.min(25,inactive.size*4);
 const happy=clamp(Math.round(33+serviceMood+14*work+13*Math.min(1,green/p)+10*Math.min(1,health/p)+10*Math.min(1,edu/p)+14*support-32*(1-support)+taxMood+(s.bus?4:0)+(s.festival?6:0)),5,100);
 const target=Math.floor(Math.min(beds,60+jobs*1.75)*support*Math.min(1,happy/84));
 let tapPerHour=0;
 for(const b of activeProducers)tapPerHour+=tapUnit(b,support);
 // Indonesian separated taxes (automatic midnight PAD; remaining income tapped per building).
 const eff=.4+.6*support;
 const pphRev=Math.round(Math.min(s.pop,beds)*.105*effectiveTax(pph,9,6)*eff);
 const hiBonus=count.bundaran_hi?1.08:1;
 const bizRev=Math.round(sum.tax*.37*(effectiveTax(biz,11,6)/10)*eff*hiBonus);
 const pbbRev=Math.round(taxableUnits*1.6*effectiveTax(pbb,2,2)*eff);
 const earn=pphRev+bizRev+pbbRev+areas.revenue;
 const spend=sum.cost+(s.bus?95:0)+(s.festival?140:0);
 const netIncome=earn-spend;
 const offlineDaily=Math.max(0,earn+tapPerHour*4-spend);
 return {...sum,count,totals,occ,net,linked,inactive,areas,eduCapacity,serviceMood,hasPower,hasWater,hall:!!hallCell,v1,isolated,support,happy,pphRev,bizRev,pbbRev,hiBonus:count.bundaran_hi>0,earn,spend,netIncome,tapPerHour,offlineDaily,target,level,powerCovered,waterCovered,outOfPower,outOfWater};
}
const missions=[
 ['Bangun 2 rumah','Pilih Hunian lalu letakkan dua rumah di lahan kosong dekat jalan.',2,500,s=>s.built.home||0,'home'],
 ['Tambah ruang hijau','Bangun satu taman sakura untuk warga.',1,400,s=>s.built.park||0,'park'],
 ['Buka usaha lokal','Bangun warung untuk menciptakan lapangan kerja.',1,550,s=>s.built.cafe||s.built.stall||0,'stall'],
 ['Perluas jaringan jalan','Tarik jalan sampai terpasang enam ruas baru.',6,600,s=>s.built.road||0,'road'],
 ['Tingkatkan bangunan','Ketuk bangunan, lalu tingkatkan dua kali. Bisa di dua lokasi.',2,750,s=>s.upgrades],
 ['Energi bersih','Dirikan satu PLTB dan satu menara air.',2,1200,s=>+!!s.built.power + +!!s.built.water,'power'],
 ['Kota yang peduli','Bangun sekolah dan klinik baru.',2,1500,s=>+!!s.built.school + +!!s.built.clinic,'school'],
 ['Warga bahagia','Atur pajak dan kebijakan agar kebahagiaan mencapai 95%.',95,850,(s,m)=>m.happy],
 ['Rumah untuk semua','Capai 650 warga. Tambah hunian dan bisnis, lalu biarkan waktu berjalan.',650,1600,s=>s.pop,'flat'],
 ['Hadiah untuk warga','Bangun Taman Cinta sebagai ikon kota yang asri.',1,2500,s=>s.built.love||0,'love'],
 ['Kota asri','Hiasi kota dengan 2 taman baru (Pohon sakura, Taman bunga, atau Taman bermain).',2,900,s=>(s.built.future_cherry_tree||0)+(s.built.future_flower_garden||0)+(s.built.future_playground||0),'future_cherry_tree'],
 ['Kawasan hunian baru','Bangun 2 hunian baru (Rumah dengan taman, Kos-kosan, atau Rumah susun).',2,1400,s=>(s.built.future_garden_home||0)+(s.built.future_boarding_house||0)+(s.built.future_flats||0),'future_garden_home'],
 ['Kuliner dan belanja','Buka 2 usaha baru (Kedai es krim, Toko bunga, Restoran, Toko buku, atau Butik).',2,1800,s=>(s.built.future_ice_cream_stand||0)+(s.built.future_florist||0)+(s.built.future_restaurant||0)+(s.built.future_bookstore||0)+(s.built.future_boutique||0),'future_ice_cream_stand'],
 ['Layanan kota berkembang','Bangun satu Parkiran dan satu Kantor pos untuk warga.',2,2000,s=>+!!s.built.future_parking_lot + +!!s.built.future_post_office,'future_parking_lot'],
 ['Kota maju','Capai 1.200 warga. Perluas kota ke seberang sungai dan kembangkan bisnis!',1200,3200,s=>s.pop,'future_flats']
];
const missionsEN=[
 ['Build 2 houses','Pick Homes and place two houses beside a road.'],
 ['Add green space','Build one cherry blossom park for citizens.'],
 ['Open a local shop','Build a food stall to create jobs.'],
 ['Expand road network','Drag roads to add six new road tiles.'],
 ['Upgrade buildings','Tap a building and upgrade it twice.'],
 ['Clean energy','Build one Wind Turbine and one Water Tower.'],
 ['Caring city','Build a School and a Clinic.'],
 ['Happy citizens','Balance taxes & policies to reach 95% happiness.'],
 ['Homes for everyone','Reach 650 residents. Add homes & jobs, then let time run.'],
 ['Gift for citizens','Build the Heart Park as a city landmark.'],
 ['Lush city','Decorate with 2 new parks (Cherry tree, Flower garden, or Playground).'],
 ['New residential district','Build 2 new homes (Garden home, Boarding house, or Flats).'],
 ['Dining & shopping','Open 2 new shops (Ice cream stand, Florist, Restaurant, Bookstore, or Boutique).'],
 ['Growing city services','Build one Parking lot and one Post office for citizens.'],
 ['Thriving city','Reach 1,200 residents. Expand across the river and grow your city!']
];
// The first three quests can already be complete when the tutorial ends.
function questXP(index){
 return index<4?20+index*5:index<8?40:50;
}
function objective(s,m){
 const xp=questXP(s.quest);
 const a=missions[s.quest];
 if(!a)return null;
 const [idName,idInfo,total,reward,get,tool]=a, progress=Math.min(total,get(s,m));
 const en=typeof isEN==='function'&&isEN();
 const name=en?(missionsEN[s.quest]?.[0]||idName):idName;
 const info=en?(missionsEN[s.quest]?.[1]||idInfo):idInfo;
 if(!m.net.size&&tool==='home'&&progress<total)
  return {name,info:en?'Build a road first, then place houses beside it.':'Buat jalan dahulu, lalu bangun rumah di petak di sampingnya.',total,reward,xp,progress,tool:'road',ready:false};
 return {name,info,total,reward,xp,progress,tool,ready:progress===total};
}
function advance(s,mins){
 const prevHour=Math.floor(s.minute/60);
 s.minute+=mins;
 const hoursCrossed=Math.floor(s.minute/60)-prevHour;
 while(s.minute>=1440){
  s.minute-=1440;s.day++;const m=calculate(s);
  s.money=Math.max(0,s.money+m.netIncome);s.xp+=5+m.areas.libraryXP;s.collected={};
  if(!s.money){s.bus=false;s.festival=false}
 }
 const m=calculate(s),delta=m.target-s.pop;
 if(delta)s.pop+=Math.sign(delta)*Math.min(Math.abs(delta),Math.ceil(Math.abs(delta)/18));
 if(hoursCrossed>0){
  for(const {b} of m.areas.lots.values())b.bank=Math.min(MAX_COIN_HOURS,(b.bank||0)+hoursCrossed);
 }
 // If population did not change the calculated city is still current.
 return delta?null:m;
}
function canPlacePreview(s,m,x,y,t){
 return !!(t&&!isDragRoad(t)&&t!=='future_bridge'&&t!=='clear'&&t!=='move'&&!lockedTeasers[t]&&!levelLocked(t,m.level)&&inside(x,y));
}
function footprintPreview(s,m,x,y,t){
 const w=newSize(t),out=[];
 const globalBad=reason(s,m,x,y,t);
 const locked=levelLocked(t,m.level)||!!lockedTeasers[t]||(t==='bundaran_hi'&&(m.level<3||activeCount(s,'bundaran_hi')>=1))||(t==='hall'&&activeCount(s,'hall')>=1)||(t==='love'&&s.quest<9);
 const cellOnlyBad=(cx,cy)=>locked||!inside(cx,cy)||(t==='future_bridge'?!river(cx,cy):river(cx,cy))||lockedLand(cx,cy,s)||m.occ.has(key(cx,cy));
 const anyCellBad=[];
 for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
  const cx=x+dx,cy=y+dy,bad=cellOnlyBad(cx,cy);
  anyCellBad.push(bad);
  out.push({x:cx,y:cy,ok:!bad});
 }
 if(globalBad&&!anyCellBad.some(Boolean)){
  for(const c of out)c.ok=false;
 }
 return out;
}
function reason(s,m,x,y,t){
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 if(lockedTeasers[t])return (typeof tName==='function'?tName(t):types[t][0])+(typeof isEN==='function'&&isEN()?' · Coming soon':' · Segera hadir');
 if(levelLocked(t,m.level))return (typeof isEN==='function'&&isEN()?'Unlocks at level ':'Terbuka di level ')+buildingById[t].level;
 if(t==='bridge')return typeof tName==='function'?tName('bridge'):_t('Bridge','Jembatan');
 if(s.tutorial==='active'&&!activeCount(s,'hall')&&!['hall','road','clear'].includes(t)&&!Object.values(s.cells).some(b=>!isRoad(b.t)))return typeof isEN==='function'&&isEN()?'Build City Hall first':'Bangun Kantor Wali Kota dahulu';
 if(t==='clear'){
  const b=m.occ.get(key(x,y));
  if(!inside(x,y))return _t('Outside city border','Di luar batas kota');
  if(river(x,y)&&b?.t!=='future_bridge')return _t('This river is protected','Sungai ini dilindungi');
  if(lockedLand(x,y,s))return northLockMsg();
  return !b?_t('Tile is already empty','Lahan sudah kosong'):b.t==='hall'?_t('City Hall is protected','Kantor Wali Kota dilindungi'):b.t==='bridge'?_t('Bridge is protected','Jembatan lama dilindungi'):b.t==='xmas_tree'?_t('Limited Christmas Tree — tap it and choose Store so it is never lost','Pohon Natal barang limited — ketuk lalu pilih Simpan agar tidak hilang'):'';
 }
 const w=newSize(t);
 for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
  const cx=x+dx,cy=y+dy;
  if(!inside(cx,cy))return _t('Outside city border','Di luar batas kota');
  if(t==='future_bridge'){if(!river(cx,cy))return _t('Place bridges on river tiles','Pasang jembatan di petak sungai')}
  else if(river(cx,cy))return _t('This river is protected','Sungai ini dilindungi');
  if(lockedLand(cx,cy,s))return northLockMsg();
  if(m.occ.has(key(cx,cy)))return _t('Tile is occupied','Lahan sudah terisi');
 }
 if(t==='hall'&&activeCount(s,'hall')>=1)return _t('City Hall is already built','Kantor Wali Kota sudah berdiri');
 if(t==='bundaran_hi'){
  if(m.level<3)return _t('Unlocks at Level 3','Terbuka di Level 3');
  if(activeCount(s,'bundaran_hi')>=1)return _t('Only one HI Roundabout allowed','Bundaran HI hanya bisa dipasang satu di kota');
 }
 if(t==='love'&&s.quest<9)return _t('Complete 9 quests to unlock','Selesaikan 9 misi untuk membukanya');
 if(t==='xmas_tree'){
  const yr=pendingTreeYear(s);
  if(!yr)return _t('Christmas Tree is earned 1× per year from the Holiday event or letter','Pohon Natal hanya didapat 1× per tahun dari event atau surat Natal');
 }
 if(s.money<buildCost(s,t,0,m.totals))return _t('Not enough coins','Koin belum cukup');
 return !isDragRoad(t)&&!m.linked(x,y,w)?(m.net.size?_t('Pick a tile next to a road','Pilih lahan di sisi jalan utama'):_t('Build a road first','Buat jalan dahulu')):'';
}
function price(b){return Math.floor(cellPaid(b)/2)}
function setCell(s,x,y,t){
 if(lockedTeasers[t])return;
 if(!s.peak||typeof s.peak!=='object')s.peak=initPeak(s);
 const k=key(x,y);
 if(t==='clear'){
  let b=s.cells[k];
  if(!b){
   for(const c of Object.values(s.cells)){
    const w=cellSize(c);
    if(x>=c.x&&x<c.x+w&&y>=c.y&&y<c.y+w){b=c;break}
   }
  }
  if(!b)return;
  s.money+=price(b);delete s.cells[key(b.x,b.y)];
 }else{
  const prevCount=activeCount(s,t);
  const cost=buildCost(s,t,0,{[t]:prevCount});
  const w=newSize(t);
  const entry={x,y,t,l:1,paid:cost};
  if(w>1)entry.w=w;
  if(t==='xmas_tree')entry.year=pendingTreeYear(s)||2026;
  s.money-=cost;s.cells[k]=entry;
  const nowCount=prevCount+1;
  if(nowCount>(s.peak[t]||0)){
   s.peak[t]=nowCount;
   s.built[t]=(s.built[t]||0)+1;
   s.xp+=isDragRoad(t)?1:decorTypes.has(t)&&nowCount>1?4:10;
  }
 }
}

