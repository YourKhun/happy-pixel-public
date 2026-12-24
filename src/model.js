'use strict';
const types = {
 road: ['Jalan',50,'Hubungkan lahan dengan jaringan jalan utama.',{cost:1}],
 home: ['Rumah',350,'Rumah mungil dengan kebun untuk 18 warga.',{beds:18,use:2,cost:3}],
 flat: ['Apartemen',1200,'Hunian bertingkat untuk 70 warga.',{beds:70,use:8,cost:18}],
 shop: ['Toko roti',480,'Buka 15 lowongan dan jual roti hangat.',{jobs:15,use:2,tax:54}],
 cafe: ['Kafe',680,'Buka 22 lowongan dan tempat nongkrong cozy.',{jobs:22,use:3,tax:76}],
 office: ['Perkantoran',1500,'Beri pekerjaan untuk 65 warga.',{jobs:65,use:8,tax:144}],
 power: ['PLTB',920,'Kincir angin memberi 35 unit listrik.',{power:35,jobs:4,cost:16}],
 water: ['Menara air',850,'Sediakan 35 unit air bersih.',{water:35,jobs:4,cost:14}],
 clinic: ['Klinik',1100,'Layani kesehatan 250 warga.',{health:250,jobs:15,use:4,cost:22}],
 school: ['Sekolah',1250,'Pendidikan untuk kawasan berisi 250 warga.',{edu:250,jobs:20,use:4,cost:28}],
 park: ['Taman',250,'Teduhkan jalan dengan pohon sakura.',{green:70,cost:4}],
 fountain: ['Air mancur',450,'Ruang bermain dengan kolam bertingkat.',{green:110,use:1,cost:10}],
 love: ['Taman cinta',800,'Taman berbentuk hati untuk memperindah kota.',{green:170,cost:14}],
 xmas_tree: ['Pohon Natal',0,'Hadiah kenangan Natal tahunan (tidak bisa dibeli). Gratis dipindah, 0 biaya & 0 koin.',{green:140,cost:0}],
 bundaran_hi: ['Bundaran HI',4500,'Landmark ikonik 3×3. Bonus +8% pemasukan bisnis & +120 ruang hijau.',{green:120,cost:20}],
 hall: ['Kantor Wali Kota',0,'Pusat pemerintahan kota (gratis). Tampilannya naik mengikuti level kota.',{power:10,water:10,jobs:8}],
 factory_s: ['Pabrik',1800,'Industri berpenghasilan besar (segera hadir setelah Natal).',{}],
 pltn: ['PLTN',35000,'Pembangkit listrik kapasitas raksasa (terbuka Level 8, segera hadir).',{}],
 monas: ['Monas',75000,'Landmark nasional 3×3 (terbuka Level 8, segera hadir).',{}],
 istana_presiden: ['Istana Presiden',180000,'Landmark puncak 4×4 (terbuka Level 10, segera hadir).',{}],
 bridge: ['Jembatan',0,'Penghubung dua sisi sungai.',{}],
 move:['Pindah',0,'Pindahkan bangunan ke lokasi baru tanpa mereset level atau koin.',{}],
 clear:['Bongkar',0,'Kembalikan 50% dari biaya konstruksi.',{}]
};
const decorTypes=new Set(['park','fountain','love','xmas_tree']);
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
 power:{base:6,step:1,color:'#ffd84d',edge:'#c99214',label:'Listrik'},
 water:{base:6,step:1,color:'#4dd9ff',edge:'#1678a8',label:'Air bersih'},
 clinic:{base:7,step:1,color:'#ff7a8a',edge:'#b8324a',label:'Kesehatan'},
 school:{base:7,step:1,color:'#88a8ff',edge:'#3954b5',label:'Pendidikan'},
 park:{base:4,step:1,color:'#66e67a',edge:'#288743',label:'Ruang hijau'},
 fountain:{base:5,step:1,color:'#5ee6c8',edge:'#1e8a78',label:'Ruang hijau'},
 love:{base:6,step:0,color:'#ff85b3',edge:'#b53b6e',label:'Ruang hijau'},
 bundaran_hi:{base:8,step:0,color:'#ffe066',edge:'#b88614',label:'Bonus landmark'},
 hall:{base:5,step:0,color:'#78f0d8',edge:'#1f8a7a',label:'Pemerintahan'}
};
function utilityRange(t,l=1,cityLevel=1){
 const meta=utilityRangeMeta[t];
 if(!meta)return 0;
 if(t==='hall')return meta.base+hallTier(cityLevel);
 return meta.base+Math.max(0,(l||1)-1)*meta.step;
}
function inRangeOf(src,tx,ty,tw=1,cityLevel=1){
 const r=utilityRange(src.t,src.l,cityLevel);
 if(!r)return false;
 const sw=cellSize(src);
 const sx=src.x+(sw-1)/2,sy=src.y+(sw-1)/2;
 const dx=tx+(tw-1)/2,dy=ty+(tw-1)/2;
 return Math.hypot(dx-sx,dy-sy)<=r+.25;
}
function coverageStats(s,m,src){
 const r=utilityRange(src.t,src.l,m.level);
 if(!r)return {covered:0,total:0,range:0};
 let covered=0,total=0;
 const needsUtil=t=>['home','flat','shop','cafe','office','clinic','school'].includes(t);
 for(const b of Object.values(s.cells)){
  if(b===src||!needsUtil(b.t))continue;
  total++;
  if(inRangeOf(src,b.x,b.y,cellSize(b),m.level))covered++;
 }
 return {covered,total,range:r};
}
const tileSizes = {
 road:1,bridge:1,move:1,clear:1,
 home:1,shop:1,cafe:1,power:1,water:1,park:1,fountain:1,love:1,xmas_tree:1,
 hall:2,flat:2,office:2,clinic:2,school:2,factory_s:2,
 bundaran_hi:3,pltn:3,monas:3,
 istana_presiden:4
};
const lockedTeasers = {
 factory_s:{lvl:3,note:'Segera hadir setelah Natal'},
 pltn:{lvl:8,note:'Level 8 · Segera hadir'},
 monas:{lvl:8,note:'Level 8 · Segera hadir'},
 istana_presiden:{lvl:10,note:'Level 10 · Segera hadir'}
};
const cellSize=b=>(b&&Number.isSafeInteger(b.w)&&b.w>=1&&b.w<=4)?b.w:1;
const newSize=t=>tileSizes[t]||1;
const hallTier=lvl=>lvl>=10?4:lvl>=6?3:lvl>=3?2:1;
// Tap coins per 1 in-game hour (max 3h stored), indexed by building level 1..3.
// Replaces part of automatic midnight tax (never double-counted).
const tapRates = {
 home:[0,1,2,3], flat:[0,3,5,8], shop:[0,3,5,8], cafe:[0,4,7,11], office:[0,8,14,22]
};
const MAX_COIN_HOURS = 3;
const groups = {
 Jalan:['road'], Hunian:['home','flat'], Bisnis:['shop','cafe','office','factory_s'],
 Layanan:['hall','power','water','clinic','school','pltn'],
 Taman:['park','fountain','love','bundaran_hi','monas','istana_presiden'],
 Pindah:['move'],
 Bongkar:['clear']
};
const key=(x,y)=>x+','+y;
const isRoad=t=>t==='road'||t==='bridge';
const river=(x,y)=>y===-4||y===-5;
const NORTH_BANK_LOCKED=true;
const isV1Save=s=>s?.cells?.['0,0']?.t==='hall'&&cellSize(s.cells['0,0'])===1;
const lockedLand=(x,y,s=state)=>NORTH_BANK_LOCKED&&y<=-6&&!isV1Save(s);
const NORTH_LOCK_MSG='Across the river is still locked · Coming in the next update!';
const northLockMsg=()=>typeof tr==='function'?tr('Across the river is still locked · Coming in the next update!','Lahan seberang sungai masih terkunci · Tunggu update berikutnya ya ♡'):NORTH_LOCK_MSG;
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
const SAVE_VERSION=2;
// [escalation rate per extra active unit beyond starter grace, grace count, max multiplier]
const priceCurve={
 road:[0,0,1],
 park:[.03,1,2],fountain:[.05,1,2.5],love:[.1,1,3],
 home:[.1,3,3.5],flat:[.12,1,3.5],
 shop:[.1,1,3.5],cafe:[.1,1,3.5],office:[.12,1,3.5],
 power:[.1,1,3.5],water:[.1,1,3.5],clinic:[.1,1,3.5],school:[.1,1,3.5]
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
function buildCost(s,t,offset=0){
 const base=types[t]?.[1]||0;
 if(!base)return 0;
 const [rate,grace,maxMult]=priceCurve[t]||[0,0,1];
 if(!rate)return base;
 const count=activeCount(s,t)+offset;
 const extra=count<grace?0:count-grace+1;
 if(!extra)return base;
 const raw=Math.min(base*maxMult,base*Math.pow(1+rate,extra));
 return Math.round(raw/10)*10;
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
function happinessFactors(s,m){
 const p=Math.max(1,s.pop),{pph,biz,pbb}=taxRates(s);
 const util=Math.round(14*m.support-32*(1-m.support));
 const work=Math.round(14*Math.min(1,m.jobs/(p*.65)));
 const green=Math.round(13*Math.min(1,m.green/p));
 const health=Math.round(10*Math.min(1,m.health/p));
 const edu=Math.round(10*Math.min(1,m.edu/p));
 const pphDelta=-3*(pph-9);
 const bizDelta=Math.round(-1.2*(biz-11));
 const pbbDelta=Math.round(-1.5*(pbb-2));
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 const list=[
  {label:_t('Power & water','Listrik & air'),delta:util,max:14,hint:m.use>m.power&&m.use>m.water?_t('Add a Wind Turbine and Water Tower.','Tambah PLTB dan Menara air.'):m.use>m.power?_t('Add a Wind Turbine for power.','Tambah PLTB untuk listrik.'):m.use>m.water?_t('Build a Water Tower.','Bangun Menara air.'):_t('Utilities supplied.','Pasokan terpenuhi.')},
  {label:_t('Jobs','Lapangan kerja'),delta:work,max:14,hint:work<14?_t('Open a Bakery, Cafe, or Office.','Buka Toko roti, Kafe, atau Perkantoran.'):_t('Plenty of jobs available.','Warga mudah bekerja.')},
  {label:_t('Parks & green space','Taman & ruang hijau'),delta:green,max:13,hint:green<13?_t('Add a Park or Fountain.','Tambah Taman atau Air mancur.'):_t('Shady and peaceful.','Lingkungan teduh & asri.')},
  {label:_t('Healthcare','Kesehatan'),delta:health,max:10,hint:health<10?_t('Add or upgrade a Clinic.','Tambah atau tingkatkan Klinik.'):_t('Clinics cover everyone.','Klinik mencukupi.')},
  {label:_t('Education','Pendidikan'),delta:edu,max:10,hint:edu<10?_t('Build a School for citizens.','Bangun Sekolah untuk warga.'):_t('Schools cover everyone.','Sekolah mencukupi.')},
  {label:_t('Income Tax ('+pph+'%)','PPh 21 Warga ('+pph+'%)'),delta:pphDelta,max:0,hint:pphDelta>0?_t('Low income tax keeps citizens happy.','PPh warga ringan, daya beli naik.'):pphDelta<0?_t('High income tax hurts mood.','PPh warga tinggi bikin mengeluh.'):_t('Balanced income tax rate.','Tarif PPh warga seimbang.')},
  {label:_t('Sales & Corp Tax ('+biz+'%)','PPN & PPh Badan ('+biz+'%)'),delta:bizDelta,max:0,hint:bizDelta>0?_t('Business-friendly rates.','Pajak usaha ramah, harga terjangkau.'):bizDelta<0?_t('High business tax raises prices.','Pajak bisnis tinggi menaikkan harga barang.'):_t('Fair business tax rate.','Tarif pajak bisnis wajar (standar PPN 11%).')},
  {label:_t('Property Tax ('+pbb+'%)','PBB-P2 Bangunan ('+pbb+'%)'),delta:pbbDelta,max:0,hint:pbbDelta>0?_t('Light property tax.','PBB properti ringan.'):pbbDelta<0?_t('High property tax burdens owners.','PBB tinggi membebani pemilik bangunan.'):_t('Balanced property tax.','Tarif PBB seimbang.')}
 ];
 if(s.bus)list.push({label:_t('Free transit bus','Bus gratis'),delta:4,max:4,hint:_t('Free public transit active.','Transportasi gratis aktif.')});
 if(s.festival)list.push({label:_t('City festival','Festival kota'),delta:6,max:6,hint:_t('Festive city mood.','Suasana kota meriah.')});
 if(m.isolated)list.push({label:_t('Road access','Akses jalan'),delta:-1,max:0,hint:m.isolated+_t(' building(s) disconnected from roads.',' bangunan belum terhubung jalan.')});
 return list;
}
function calculate(s){
 const net=new Set(), q=[], count={}, occ=new Map(), sum={beds:0,jobs:0,power:0,water:0,use:0,cost:0,tax:0,green:0,health:0,edu:0};
 const buildings=Object.values(s.cells);
 for(const b of buildings){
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
 let isolated=0,taxableUnits=0;
 const activeProducers=[];
 for(const b of buildings){
  const w=cellSize(b);
  if(!isRoad(b.t)&&!(b.t==='hall'&&v1)&&!linked(b.x,b.y,w)){isolated++;continue}
  count[b.t]=(count[b.t]||0)+1;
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
 let {use,power,water,green,beds,jobs,health,edu}=sum;
 const support=Math.min(1,power/Math.max(1,use),water/Math.max(1,use));
 const p=Math.max(1,s.pop),work=Math.min(1,jobs/(p*.65)),{pph,biz,pbb}=taxRates(s);
 const taxMood=Math.round(-3*(pph-9)-1.2*(biz-11)-1.5*(pbb-2));
 const happy=clamp(Math.round(33+14*work+13*Math.min(1,green/p)+10*Math.min(1,health/p)+10*Math.min(1,edu/p)+14*support-32*(1-support)+taxMood+(s.bus?4:0)+(s.festival?6:0)),5,100);
 const target=Math.floor(Math.min(beds,60+jobs*1.75)*support*Math.min(1,happy/84));
 let tapPerHour=0;
 for(const b of activeProducers)tapPerHour+=tapUnit(b,support);
 // Indonesian separated taxes (automatic midnight PAD; remaining income tapped per building).
 const eff=.4+.6*support;
 const pphRev=Math.round(Math.min(s.pop,beds)*.105*pph*eff);
 const hiBonus=count.bundaran_hi?1.08:1;
 const bizRev=Math.round(sum.tax*.37*(biz/10)*eff*hiBonus);
 const pbbRev=Math.round(taxableUnits*1.6*pbb*eff);
 const earn=pphRev+bizRev+pbbRev;
 const spend=sum.cost+(s.bus?95:0)+(s.festival?140:0);
 const netIncome=earn-spend;
 const powerSources=buildings.filter(b=>b.t==='power'||b.t==='hall');
 const waterSources=buildings.filter(b=>b.t==='water'||b.t==='hall');
 const powerCovered=new Set(),waterCovered=new Set();
 let outOfPower=0,outOfWater=0;
 const needsUtil=t=>['home','flat','shop','cafe','office','clinic','school'].includes(t);
 for(const b of buildings){
  if(!needsUtil(b.t))continue;
  const w=cellSize(b),bk=key(b.x,b.y);
  const pOk=powerSources.some(src=>inRangeOf(src,b.x,b.y,w,level));
  const wOk=waterSources.some(src=>inRangeOf(src,b.x,b.y,w,level));
  if(pOk)powerCovered.add(bk);else if(powerSources.length)outOfPower++;
  if(wOk)waterCovered.add(bk);else if(waterSources.length)outOfWater++;
 }
 const offlineDaily=Math.max(0,earn+tapPerHour*4-spend);
 return {...sum,count,occ,net,linked,hall:!!hallCell,v1,isolated,support,happy,pphRev,bizRev,pbbRev,hiBonus:count.bundaran_hi>0,earn,spend,netIncome,tapPerHour,offlineDaily,target,level,powerCovered,waterCovered,outOfPower,outOfWater};
}
const missions=[
 ['Bangun 2 rumah','Pilih Hunian lalu letakkan dua rumah di lahan kosong dekat jalan.',2,500,s=>s.built.home||0,'home'],
 ['Tambah ruang hijau','Bangun satu taman sakura untuk warga.',1,400,s=>s.built.park||0,'park'],
 ['Buka usaha lokal','Bangun kafe untuk menciptakan lapangan kerja.',1,550,s=>s.built.cafe||0,'cafe'],
 ['Perluas jaringan jalan','Tarik jalan sampai terpasang enam ruas baru.',6,600,s=>s.built.road||0,'road'],
 ['Tingkatkan bangunan','Ketuk bangunan, lalu tingkatkan dua kali. Bisa di dua lokasi.',2,750,s=>s.upgrades],
 ['Energi bersih','Dirikan satu PLTB dan satu menara air.',2,1200,s=>+!!s.built.power + +!!s.built.water,'power'],
 ['Kota yang peduli','Bangun sekolah dan klinik baru.',2,1500,s=>+!!s.built.school + +!!s.built.clinic,'school'],
 ['Warga bahagia','Atur pajak dan kebijakan agar kebahagiaan mencapai 95%.',95,850,(s,m)=>m.happy],
 ['Rumah untuk semua','Capai 650 warga. Tambah hunian dan bisnis, lalu biarkan waktu berjalan.',650,1600,s=>s.pop,'flat'],
 ['Hadiah untuk warga','Bangun Taman Cinta sebagai ikon kota yang asri.',1,2500,s=>s.built.love||0,'love']
];
const missionsEN=[
 ['Build 2 houses','Pick Homes and place two houses beside a road.'],
 ['Add green space','Build one cherry blossom park for citizens.'],
 ['Open a local shop','Build a cafe to create jobs.'],
 ['Expand road network','Drag roads to add six new road tiles.'],
 ['Upgrade buildings','Tap a building and upgrade it twice.'],
 ['Clean energy','Build one Wind Turbine and one Water Tower.'],
 ['Caring city','Build a School and a Clinic.'],
 ['Happy citizens','Balance taxes & policies to reach 95% happiness.'],
 ['Homes for everyone','Reach 650 residents. Add homes & jobs, then let time run.'],
 ['Gift for citizens','Build the Heart Park as a city landmark.']
];
function objective(s,m){
 const a=missions[s.quest];
 if(!a)return null;
 const [idName,idInfo,total,reward,get,tool]=a, progress=Math.min(total,get(s,m));
 const en=typeof isEN==='function'&&isEN();
 const name=en?(missionsEN[s.quest]?.[0]||idName):idName;
 const info=en?(missionsEN[s.quest]?.[1]||idInfo):idInfo;
 if(!m.net.size&&tool==='home'&&progress<total)
  return {name,info:en?'Build a road first, then place houses beside it.':'Buat jalan dahulu, lalu bangun rumah di petak di sampingnya.',total,reward,progress,tool:'road',ready:false};
 return {name,info,total,reward,progress,tool,ready:progress===total};
}
function advance(s,mins){
 const prevHour=Math.floor(s.minute/60);
 s.minute+=mins;
 const hoursCrossed=Math.floor(s.minute/60)-prevHour;
 while(s.minute>=1440){
  s.minute-=1440;s.day++;const m=calculate(s);
  s.money=Math.max(0,s.money+m.netIncome);s.xp+=5;s.collected={};
  if(!s.money){s.bus=false;s.festival=false}
 }
 const m=calculate(s),delta=m.target-s.pop;
 if(delta)s.pop+=Math.sign(delta)*Math.min(Math.abs(delta),Math.ceil(Math.abs(delta)/18));
 if(hoursCrossed>0){
  for(const b of Object.values(s.cells)){
   if(tapRates[b.t]&&m.linked(b.x,b.y,cellSize(b)))b.bank=Math.min(MAX_COIN_HOURS,(b.bank||0)+hoursCrossed);
  }
 }
}
function canPlacePreview(s,m,x,y,t){
 return !!(t&&t!=='road'&&t!=='clear'&&t!=='move'&&!lockedTeasers[t]&&inside(x,y));
}
function footprintPreview(s,m,x,y,t){
 const w=newSize(t),out=[];
 const globalBad=reason(s,m,x,y,t);
 const locked=!!lockedTeasers[t]||(t==='bundaran_hi'&&(m.level<3||activeCount(s,'bundaran_hi')>=1))||(t==='hall'&&activeCount(s,'hall')>=1)||(t==='love'&&s.quest<9);
 const cellOnlyBad=(cx,cy)=>locked||!inside(cx,cy)||river(cx,cy)||lockedLand(cx,cy,s)||m.occ.has(key(cx,cy));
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
 if(lockedTeasers[t])return (typeof tName==='function'?tName(t):types[t][0])+_t(' is coming soon!',' segera hadir!');
 if(t==='clear'){
  const b=m.occ.get(key(x,y));
  if(!inside(x,y))return _t('Outside city border','Di luar batas kota');
  if(river(x,y))return _t('This river is protected','Sungai ini dilindungi');
  if(lockedLand(x,y,s))return northLockMsg();
  return !b?_t('Tile is already empty','Lahan sudah kosong'):b.t==='hall'?_t('City Hall is protected','Kantor Wali Kota dilindungi'):b.t==='xmas_tree'?_t('Limited Christmas Tree — tap it and choose Store so it is never lost','Pohon Natal barang limited — ketuk lalu pilih Simpan agar tidak hilang'):'';
 }
 const w=newSize(t);
 for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
  const cx=x+dx,cy=y+dy;
  if(!inside(cx,cy))return _t('Outside city border','Di luar batas kota');
  if(river(cx,cy))return _t('This river is protected','Sungai ini dilindungi');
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
 if(s.money<buildCost(s,t))return _t('Not enough coins','Koin belum cukup');
 return t!=='road'&&!m.linked(x,y,w)?(m.net.size?_t('Pick a tile next to a road','Pilih lahan di sisi jalan utama'):_t('Build a road first','Buat jalan dahulu')):'';
}
function price(b){return Math.floor(cellPaid(b)/2)}
function setCell(s,x,y,t){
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
  const cost=buildCost(s,t);
  const w=newSize(t);
  const entry={x,y,t,l:1,paid:cost};
  if(w>1)entry.w=w;
  if(t==='xmas_tree')entry.year=pendingTreeYear(s)||2026;
  s.money-=cost;s.cells[k]=entry;
  const nowCount=prevCount+1;
  if(nowCount>(s.peak[t]||0)){
   s.peak[t]=nowCount;
   s.built[t]=(s.built[t]||0)+1;
   s.xp+=t==='road'?1:10;
  }
 }
}

