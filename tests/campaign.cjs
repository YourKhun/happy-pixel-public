const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('src/buildings.js','utf8')+'\n'+fs.readFileSync('src/model.js','utf8');
const {fresh,calculate,advance,reason,objective,setCell,price,key,missions}=vm.runInNewContext(source+';({fresh,calculate,advance,reason,objective,setCell,price,key,missions})');
// New games must never inherit the pre-built city of older saves.
const empty=fresh();
assert.equal(empty.version,2);
assert.equal(empty.pop,0);
assert.equal(empty.money,5000);
assert.equal(Object.keys(empty.cells).length,0);
assert.equal(calculate(empty).net.size,0);
assert.equal(reason(empty,calculate(empty),-5,6,'road'),'');
setCell(empty,-5,6,'road');
assert(calculate(empty).linked(-4,6));
assert(!calculate(empty).linked(0,0));
setCell(empty,-5,6,'clear');
assert.equal(calculate(empty).net.size,0);
// Regression test the existing campaign on the preserved V1 starter layout.
const previous=fs.readFileSync('Kota Amora.html','utf8');
const legacyModel=previous.split('<script>').find(s=>s.includes('function fresh(')).split('</script>')[0];
const s=vm.runInNewContext(legacyModel+';fresh()');
const stats=()=>calculate(s);
const eligible=(x,y,t)=>reason(s,stats(),x,y,t)==='';
const find=t=>{
 for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++)if(eligible(x,y,t))return [x,y];
 throw Error('No plot for '+t)
};
function place(t,xy=find(t)){
 assert(eligible(...xy,t),t+': '+reason(s,stats(),...xy,t));
 setCell(s,...xy,t);
 return s.cells[key(...xy)]
}
function claim(){
 const q=objective(s,stats());
 assert(q.ready,q.name+' '+q.progress+'/'+q.total);
 s.money+=q.reward;s.quest++;s.xp+=40;
}
assert.equal(stats().isolated,0);
assert(!eligible(0,0,'clear'));
assert(!eligible(2,-5,'clear'));
assert(!eligible(11,11,'home'));
assert(!eligible(-3,3,'love'));
const a=place('home'),b=place('home');claim();
place('park');claim();place('cafe');claim();
for(let i=0;i<6;i++)place('road',[9+i,2]);claim();
for(const home of [a,b]){s.upgrades++;s.money-=Math.floor(350*.75);home.l++}claim();
place('power');place('water');claim();
place('school');place('clinic');claim();
s.tax=7;s.bus=true;claim();
place('flat');
for(let i=0;i<100&&s.pop<650;i++)advance(s,5);
claim();
const love=place('love',[12,3]);claim();
assert.equal(s.quest,missions.length);assert.equal(objective(s,stats()),null);
assert.equal(stats().isolated,0);
const refund=price(s.cells['9,2']),money=s.money,green=stats().green;
place('clear',[9,2]);assert.equal(s.money,money+refund);
assert.equal(stats().isolated,1);assert.equal(stats().green,green-170);
place('road',[9,2]);assert.equal(stats().isolated,0);
const target=stats().target;
for(const b of Object.values(s.cells))if(b.t==='power')place('clear',[b.x,b.y]);
assert(stats().target<target);assert(stats().power<stats().use);
const before=s.pop;
for(let i=0;i<20;i++)advance(s,5);
assert(s.pop<before);assert(s.money>=0);
console.log('PASS: '+missions.length+' missions, unlocking '+love.t+', city capacity, road access, refunds, utility shortage');
