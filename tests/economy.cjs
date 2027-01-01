'use strict';
// Run the actual model without the browser. All cities here are synthetic.
const assert=require('node:assert/strict'),fs=require('node:fs');
const src=['buildings','model'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n');
const {fresh,calculate,advance,buildCost,setCell,key,objective,price,reason,tapUnit,cellPaid,cityLevelOf,types,buildingById,happinessFactors}=
 new Function(src+'\nreturn {fresh,calculate,advance,buildCost,setCell,key,objective,price,reason,tapUnit,cellPaid,cityLevelOf,types,buildingById,happinessFactors}')();
function make(){
 return {...fresh(),named:true,tutorial:'done'};
}
const put=(s,x,y,t)=>{
 const why=reason(s,calculate(s),x,y,t);
 assert.equal(why,'',t+' at '+[x,y]+' '+why);
 setCell(s,x,y,t);
};
function starter(){
 const s=make();
 for(let x=-3;x<=2;x++)put(s,x,0,'road');
 for(const [x,y,t] of [[-3,-2,'hall'],[-1,-1,'home'],[0,-1,'home'],[1,-1,'home'],
  [-3,1,'power'],[-2,1,'pump'],[-1,1,'stall'],[0,1,'park'],[1,1,'clinic']])put(s,x,y,t);
 s.money+=1000;
 return s;
}
function daily(s,days,collect=true){
 const report=[];
 for(let day=1;day<=days;day++){
  for(let tick=1;tick<=288;tick++){
   advance(s,5);
   if(collect&&tick%36===0){
    const m=calculate(s);
    for(const b of Object.values(s.cells))if(b.bank&&!m.inactive.has(key(b.x,b.y))){
     s.money+=b.bank*tapUnit(b,m.support);b.bank=0;
    }
   }
  }
  const m=calculate(s);
  assert.ok(Number.isSafeInteger(s.money)&&s.money>=0&&m.happy<=100&&s.pop<=m.beds);
  if([1,7,30,60].includes(day))report.push([day,s.money,s.pop,m.level,m.happy,m.netIncome]);
 }
 return report;
}
function growth(){
 const s=starter(),levels=[];
 function claim(){
  const q=objective(s,calculate(s));
  assert.ok(q.ready,'Quest '+(s.quest+1));
  s.money+=q.reward;s.xp+=q.xp;s.quest++;
  levels.push(cityLevelOf(s));
 }
 for(let i=0;i<4;i++)claim();
 for(const id of ['-1,-1','0,-1']){
  const b=s.cells[id],cost=Math.floor(types.home[1]*.75);
  s.money-=cost;b.paid=cellPaid(b)+cost;b.l++;s.xp+=15;s.upgrades++;
 }
 claim();put(s,2,-1,'water');claim();
 put(s,3,0,'road');put(s,4,0,'road');put(s,3,1,'school');claim();
 return [levels,s.money,s.xp];
}
function district(){
 const s={...make(),xp:800,money:500000,pop:1200};
 for(const y of [0,4])for(let x=-12;x<=12;x++)setCell(s,x,y,'road');
 for(const y of [1,2,3])setCell(s,0,y,'road');
 for(let x=-12;x<=10;x+=2)if(x!==0){
  setCell(s,x,-2,'future_flats');s.cells[key(x,-2)].l=2;
  setCell(s,x,5,'office');s.cells[key(x,5)].l=2;
 }
 for(const [i,t] of ['solar','solar','solar','water','water','water','water','water','water','solar','water','water'].entries()){
  const x=i-12;setCell(s,x,1,t);s.cells[key(x,1)].l=3;
 }
 for(let x=1;x<=12;x++){
  setCell(s,x,1,'park');s.cells[key(x,1)].l=3;
 }
 for(let x=-12;x<=10;x+=2)if(x!==0){
  setCell(s,x,2,x%4?'school':'clinic');s.cells[key(x,2)].l=3;
 }
 const m=calculate(s);
 assert.ok(!m.inactive.size&&m.support===1&&m.target>=1200);
 return s;
}
const normal=daily(starter(),60),withoutTaps=daily(starter(),7,false);
const town=district();
function taxes(s,pph,biz,pbb){
 const test={...s,tax:pph,bizTax:biz,pbbTax:pbb};
 const m=calculate(test);
 return [m.happy,m.target,m.earn,m.netIncome];
}
const rates=[[4,4,1],[9,11,2],[12,14,3],[18,18,5]].map(r=>taxes(town,...r));
const prices=Object.fromEntries(['home','flat','stall','water','solar','pump','future_flats'].map(t=>[t,[0,4,9,19,39].map(i=>buildCost(make(),t,i))]));
console.log('START [day,money,pop,level,happy,net]',JSON.stringify(normal),'no taps',JSON.stringify(withoutTaps));
console.log('QUEST 1-7 [levels,balance,xp]',JSON.stringify(growth()),'TAX [happy,target,earn,net]',JSON.stringify(rates));
console.log('PRICE 1/5/10/20/40',JSON.stringify(prices));
assert.deepEqual(normal.map(r=>r.slice(0,4)),[[1,1732,54,2],[7,2524,54,2],[30,5560,54,3],[60,9520,54,4]]);
assert.ok(withoutTaps.every(r=>r[5]>0));
assert.deepEqual(growth(),[[2,2,2,3,3,4,4],4376,378]);
assert.ok(rates[0][3]<0&&rates[1][3]>0);
assert.ok(rates[3][0]<rates[1][0]&&rates[3][1]<rates[1][1]);
assert.ok(rates[3][2]<rates[1][2]*1.4);
for(const [tax,top] of [['tax',18],['bizTax',18],['pbbTax',5]]){
 const start=town[tax],income=[];
 for(let rate=start;rate<=top;rate++){
  const sim={...town,[tax]:rate};
  const m=calculate(sim);
  assert.ok(m.earn>=income.at(-1)||!income.length);
  income.push(m.earn);
  assert.ok(happinessFactors(sim,m).every(f=>Number.isFinite(f.delta)));
 }
 assert.ok(income.at(-1)-income.at(-2)<income[1]-income[0]);
}
const late=structuredClone(town);
late.money=10000;
const long=daily(late,60,false);
assert.ok(long.every(r=>r[2]>=1200&&r[5]>0&&r[4]>=75));
console.log('LARGE 60 days without taps',JSON.stringify(long));
for(const [t,b] of Object.entries(buildingById)){
 if(!b.price||b.wave>2)continue;
 const list=Array.from({length:100},(_,i)=>buildCost(town,t,i));
 assert.ok(list.every((v,i)=>Number.isSafeInteger(v)&&v>=b.price&&v<=3*b.price&&(!i||v>=list[i-1])),t+' price curve');
}
assert.deepEqual(prices.home,[350,420,580,810,910]);
assert.deepEqual(prices.water,[850,1010,1210,1540,1700]);
const rebuild=make();setCell(rebuild,0,0,'road');setCell(rebuild,0,1,'home');
const firstXP=rebuild.xp;
for(let i=0;i<5;i++){
 const balance=rebuild.money;
 setCell(rebuild,0,1,'clear');setCell(rebuild,0,1,'home');
 assert.equal(rebuild.xp,firstXP);assert.equal(rebuild.built.home,1);
 assert.ok(rebuild.money<balance);
}
assert.equal(price({...rebuild.cells['0,1'],paid:1230}),615,'pre-update purchase retains original refund');
setCell(rebuild,1,1,'park');setCell(rebuild,2,1,'park');
assert.equal(rebuild.xp-firstXP,14);
for(let i=0;i<15;i++){
 const q=objective({...town,quest:i},calculate(town));
 assert.equal(q.xp,[20,25,30,35,40,40,40,40,50,50,50,50,50,50,50][i]);
}
console.log('PASS price caps, refund, rebuild limits, 15 XP awards and 60-day tax scenarios');
// A playable route from the 5,000-coin start through all 15 missions.
// No grants, timers skipped, offline money or injected construction funds.
function journey(){
 const s=starter(),milestones=[];
 const day=()=>{assert.ok(s.day<=120,'progress stalled at quest '+(s.quest+1));daily(s,1)};
 const fund=n=>{while(s.money<n)day()};
 const upgrade=(x,y)=>{
  const b=s.cells[key(x,y)];
  assert.ok(b.l<buildingById[b.t].max);
  const fee=Math.floor(types[b.t][1]*(b.l===1?.75:1.25));fund(fee);
  b.paid=cellPaid(b)+fee;b.l++;s.money-=fee;
  s.upgrades++;s.peakUpgrades++;s.xp+=15;
 };
 const buy=(x,y,t,l=1)=>{
  fund(buildCost(s,t));put(s,x,y,t);
  while(s.cells[key(x,y)].l<l)upgrade(x,y);
 };
 const claim=()=>{
  const m=calculate(s),q=objective(s,m);
  assert.ok(q?.ready,'Quest '+(s.quest+1)+' '+q?.progress+'/'+q?.total);
  s.money+=q.reward;s.xp+=q.xp;s.quest++;
  if([4,8,9,15].includes(s.quest))milestones.push([s.quest,s.day,s.pop,s.money,cityLevelOf(s)]);
 };
 for(let i=0;i<4;i++)claim();
 upgrade(-1,-1);upgrade(0,-1);claim();
 buy(2,-1,'water');claim();
 buy(3,0,'road');buy(4,0,'road');buy(3,1,'school');claim();
 buy(-4,0,'road');buy(-5,0,'road');buy(-5,1,'office');
 upgrade(0,1);s.tax=8;day();claim();s.tax=9;
 // Grow occupied housing alongside offices instead of buying all capacity upfront.
 for(let x=5;x<=6;x++)buy(x,0,'road');
 upgrade(-3,1);upgrade(2,-1);
 buy(5,1,'flat',2);upgrade(-5,1);upgrade(5,1);
 for(let x=-6;x>=-9;x--)buy(x,0,'road');
 upgrade(-3,1);upgrade(2,-1);upgrade(-5,1);
 buy(-7,1,'flat',2);buy(-9,-2,'office',2);
 buy(5,-1,'solar',2);buy(6,-1,'water',2);
 upgrade(-7,1);buy(-9,1,'flat',3);
 buy(-4,-1,'park',3);buy(-5,-1,'park',3);
 buy(-7,-2,'library',2);upgrade(1,1);upgrade(1,1);
 while(s.pop<650)day();claim();
 for(let x=-10;x>=-14;x--)buy(x,0,'road');
 for(let x=7;x<=14;x++)buy(x,0,'road');
 upgrade(-9,-2);upgrade(5,-1);upgrade(6,-1);upgrade(-7,-2);
 buy(-11,-1,'love');claim();
 buy(-10,-1,'future_cherry_tree');buy(7,-1,'future_flower_garden');claim();
 buy(-11,1,'office',3);buy(-13,1,'office',3);
 buy(7,1,'future_flats',3);buy(9,1,'future_flats',3);claim();
 buy(10,-1,'future_ice_cream_stand');buy(11,-1,'future_bookstore');claim();
 buy(-13,-2,'future_parking_lot');buy(-14,-1,'future_post_office');claim();
 buy(11,1,'future_flats',3);buy(8,-1,'park',3);buy(9,-1,'park',3);
 buy(13,1,'clinic',3);upgrade(3,1);upgrade(3,1);
 if(calculate(s).power<calculate(s).use)buy(12,-1,'solar');
 if(calculate(s).water<calculate(s).use)buy(13,-1,'water');
 day();
 while(s.pop<1200)day();claim();
 const m=calculate(s);
 console.log('Supply use/power/water',m.use,m.power,m.water,m.netIncome,m.inactive.size);
 assert.ok(!m.inactive.size&&m.support===1&&m.netIncome>0&&!objective(s,m));
 console.log('PASS journey [quest,day,pop,balance,level]',JSON.stringify(milestones));
}
journey();
