'use strict';
function readyToCollect(b){
 return !!(b?.bank && !city.inactive.has(key(b.x,b.y)) && tapRates[b.t] && city.linked(b.x,b.y,cellSize(b)));
}
function refreshHarvest(){
 const button=$('collectAll');
 if(!button)return;
 const count=Object.values(state.cells).filter(readyToCollect).length;
 button.disabled=!count || storageBlocked;
 $('readyCount').textContent=count;
 $('readyCount').hidden=!count;
 button.setAttribute('aria-label',button.firstElementChild.textContent+' ('+count+')');
}
function takeCoins(b){
 if(!readyToCollect(b)||storageBlocked)return 0;
 const gain=b.bank*tapUnit(b,city.support);
 b.bank=0;
 state.money+=gain;
 return gain;
}
function finishHarvest(){
 // Construction undo contains a pre-purchase balance. It must never rewind a harvest.
 historyList=[];
 bubbles=bubbles.filter(p=>p.type!=='collect'||readyToCollect(state.cells[p.id]));
 $('stat0').textContent=fmt(state.money);
 refreshHarvest();
 save();
}
function collectAll(){
 if(!loaded||panel||storageBlocked)return;
 let total=0,count=0;
 for(const building of Object.values(state.cells)){
  const amount=takeCoins(building);
  if(amount){total+=amount;count++}
 }
 if(!total)return;
 finishHarvest();
 spawnCoinFx(screen.width/2,screen.height*.46,total,1,Math.min(30,6+count*2));
 dingCoin(count-1);
 toast('+'+fmt(total));
}
function findCollectBubble(x,y,radius=20){
 // A pointer event can arrive between a camera change and the next rendered frame.
 return bubbles.find(p=>{
  if(p.type!=='collect'||p.owner!==state.cells[p.id]||!readyToCollect(p.owner))return false;
  const [cx,cy]=project(p.owner.x+p.offset,p.owner.y+p.offset);
  return Math.hypot(cx-x,cy+p.dy-y)<radius;
 })||null;
}
function collectBubbleAt(x,y,radius=20,streak=0){
 const p=findCollectBubble(x,y,radius);
 if(!p)return 0;
 const bank=p.owner.bank,gain=takeCoins(p.owner);
 if(!gain)return 0;
 finishHarvest();
 spawnCoinFx(p.x,p.y,gain,bank);
 dingCoin(streak);
 return gain;
}
