'use strict';
const screen=document.querySelector('#view');
let state=fresh(),city=calculate(state),camera={x:0,y:-6,zoom:1},time=0;
let cursor=null,mode=null,stroke=[],selected=null,badPreview=null,moving=null;
const coords=(x,y)=>[(x-y)*S,(x+y)*S/2];
function project(x,y){
 const [a,b]=coords(x,y);
 return [Math.round(screen.width/2-camera.x+a),Math.round(screen.height/2-camera.y+b)];
}
function unproject(x,y){
 const a=(x-screen.width/2+camera.x)/(S*2),b=(y-screen.height/2+camera.y)/S;
 return [a+b,b-a];
}
// Keep user pan and zoom intact when the service inspector closes.
let inspectionCamera=null;
function restoreInspection(){
 if(!inspectionCamera)return;
 $('shade').classList.remove('areaView');
 camera=inspectionCamera;inspectionCamera=null;fit();
}
function focusArea(){
 inspectionCamera=camera;
 $('shade').classList.add('areaView');
 camera={...camera};fit();
}
function fit(){
 const base=clamp(Math.min(innerWidth/710,innerHeight/395),1.45,3.25);
 let scale=base*camera.zoom;
 if(inspectionCamera&&selected){
  const box=$('dialog'),bottom=matchMedia('(max-width:650px) and (orientation:portrait)').matches;
  const width=bottom?0:box.offsetWidth+20,height=bottom?box.offsetHeight+20:0;
  const extent=(utilityRange(selected.t,selected.l)+1)*Math.SQRT2*S;
  scale=clamp(Math.min((innerWidth-width-16)/(2*extent),(innerHeight-height-16)/extent),.32,1.45);
  const d=(cellSize(selected)-1)/2,[x,y]=coords(selected.x+d,selected.y+d);
  camera={x:x+width/(2*scale),y:y+height/(2*scale)-12,zoom:scale/base};
 }
 const w=Math.round(innerWidth/scale),h=Math.round(innerHeight/scale);
 if(screen.width!==w)screen.width=w;
 if(screen.height!==h)screen.height=h;
}
const groundCache=new Map(),objCache=new Map(),vehicles=[];
let tileCity=null;
const visibleTiles=new Map();
function imageOf(w,h,x,y,fn){
 const prev=g,cv=surface(w,h),orig=seed;
 drawOn(cv,x,y);fn();g=prev;seed=orig;return cv;
}
function spriteOf(W,H,ax,ay,fn){
 const prev=g,prevMask=hitMask,cv=surface(W,H),orig=seed;
 const mask={W,H,ax,ay,start:H,arr:new Uint8Array(W*H)};
 hitMask=mask;drawOn(cv,ax,ay);fn();
 hitMask=prevMask;g=prev;seed=orig;
 return {cv,start:mask.start,mask:mask.arr,W,H,ax,ay};
}
function spriteBox(w){
 return w>=4?[396,360,198,254]:w===3?[300,310,150,228]:w===2?[204,264,102,208]:[104,202,52,174];
}
function tile(x,y){
 const occ=city.occ.get(key(x,y)),b=state.cells[key(x,y)]||null;
 const t=occ?.t||(river(x,y)?'river':'empty'),l=b?.l||occ?.l||1,w=b?cellSize(b):1;
 const mask=isDragRoad(t)?dirs.reduce((n,[a,d],i)=>n|(isRoad(state.cells[key(x+a,y+d)]?.t)<<i),0):isBridge(t)?y+5:0;
 const bare=t==='empty'&&!city.v1;
 const groundType=bare?'grass':t;
 const k=hash(x,y),id=groundType+'.'+mask+'.'+k%6;
 if(!groundCache.has(id))groundCache.set(id,imageOf(104,76,52,46,()=>{seed=17+9173*(k%6);ground(groundType,mask)}));
 const tier=b&&b.t==='hall'?hallTier(city.level):1;
 const yr=b&&b.t==='xmas_tree'?(b.year||2026):0;
 const drawSprite=(t==='empty'&&!bare)||(b&&(!isRoad(b.t)||b.t==='future_traffic_light'));
 let pic;
 if(drawSprite){
  const [W,H,ax,ay]=spriteBox(w);
  const uid=t+'.'+l+'.'+w+'.'+tier+'.'+yr+'.'+(t==='empty'?(Math.abs(x)>6||y<-5||y>7?'w':'e')+k%36:key(x,y));
  // One sprite and hit mask per occupied anchor, including after upgrades.
  const slotId=b?key(x,y):uid;
  let cached=objCache.get(slotId);
  if(!cached||cached.uid!==uid){
   cached={uid,pic:spriteOf(W,H,ax,ay,()=>{seed=t==='empty'?3723*(k%36)+11:k;objectTile(t,l,x,y,w,tier,yr||2026)})};
   objCache.set(slotId,cached);
  }
  pic=cached.pic;
 }
 return {x,y,t,b,occ,l,w,floor:groundCache.get(id),pic};
}
let hits=[],bubbles=[],cachedSeason='',cachedEvent='';
function render(pilot=false){
 const curSeason=typeof activeSeason==='function'?activeSeason():'normal';
 const curEv=typeof activeEvent==='function'?(activeEvent()?.kind||''):'';
 if(curSeason!==cachedSeason){
  cachedSeason=curSeason;groundCache.clear();objCache.clear();tileCity=null;previewSprite=null;
  if(typeof icons==='object')delete icons.president;
 }
 if(curEv!==cachedEvent){
  cachedEvent=curEv;
  if(typeof icons==='object')delete icons.president;
 }
 if(city!==tileCity){
  visibleTiles.clear();tileCity=city;
  for(const anchor of objCache.keys()){
   if(anchor.includes(',')&&!state.cells[anchor])objCache.delete(anchor);
  }
 }
 drawOn(screen);rect(0,0,screen.width,screen.height,curSeason==='snow'?'#dff0fa':'#99d969');
 lights.length=0;
 const w=screen.width,h=screen.height,tiles=[],items=[],shore=[],waves=[];
 hits=[];bubbles=[];
 const [a,b]=unproject(w/2,h/2);
 let r=Math.ceil((w+2*h)/S/4)+7;
 for(let d=Math.floor(a+b)-r*2;d<=a+b+r*2;d++)for(let i=Math.floor(a-r);i<=a+r;i++){
  let j=d-i;
  const [x,y]=project(i,j);
  if(x<-210||x>w+210||y<-170||y>h+240)continue;
  const id=key(i,j);
  let cell=visibleTiles.get(id);
  if(!cell){
   cell=tile(i,j);
   if(inside(i,j))visibleTiles.set(id,cell);
  }
  const [cx,cy]=cell.w>1?project(i+(cell.w-1)/2,j+(cell.w-1)/2):[x,y];
  Object.assign(cell,{X:x,Y:y,cx,cy});
  const onScreen=x>=-56&&x<=w+56&&y>=-28&&y<=h+175;
  if(onScreen){
   tiles.push(cell);
   g.drawImage(cell.floor,x-52,y-46);
   if(typeof lockedLand==='function'&&inside(i,j)&&lockedLand(i,j,state)&&cell.t==='empty'){
    poly([[x,y-23],[x+46,y],[x,y+23],[x-46,y]],'rgba(42,64,96,.18)');
   }
   if((j===-3||j===-6)&&!isBridge(state.cells[key(i,j===-3?-4:-5)]?.t))shore.push(cell);
   if(cell.t==='river')waves.push(cell);
   if(cell.t==='road'||cell.t==='future_asphalt_road'||cell.t==='future_sidewalk'){
    for(const [di,dj] of [[0,1],[1,0],[0,-1],[-1,0]]){
     const nb=city.occ.get(key(i+di,j+dj));
     if(!nb||isRoad(nb.t))continue;
     let treeID=hash(i+di*31,j+dj*31);
     if(treeID%7<2||nb.t==='hall'||nb.t==='bundaran_hi')continue;
     const [sx,sy]=iso(di*20+dj*(treeID%2?9:-9),dj*20+di*(treeID%2?9:-9));
     const id='tree'+treeID%24;
     if(!groundCache.has(id))groundCache.set(id,imageOf(38,52,18,45,()=>{
       seed=111+1281*(treeID%24);oval(0,0,7,4,'#7d9375');oval(0,0,6,3,'#86c653');
       tree(0,0,pick([0,1,1,0,2,3,0,1,2,1]),7+rand(4))
     }));
     items.push({y:y+sy,run:()=>g.drawImage(groundCache.get(id),x+sx-18,y+sy-45)});
    }
   }
   if((cell.t==='road'||cell.t==='future_asphalt_road'||cell.t==='future_highway')&&(hash(i,j)%4===1||i===-1&&j===2)){
    if(!isRoad(state.cells[key(i,j+1)]?.t))items.push({y:y+10,run:()=>{lamp(x-21,y+10);lights.push([x-21,y-5])}});
    else if(!isRoad(state.cells[key(i+1,j)]?.t))items.push({y:y+10,run:()=>{lamp(x+21,y+10);lights.push([x+21,y-5])}})
   }
  }
  if(cell.pic&&cx>=-cell.pic.W&&cx<=w+cell.pic.W&&cy>=-110&&cy<=h+cell.pic.H)items.push({y:cy,cell});
 }
 for(let c of shore){
  const img='shore'+c.y+city.v1;
  if(!groundCache.has(img))groundCache.set(img,imageOf(104,64,52,32,()=>bank(c.y===-6,!city.v1)));
  g.drawImage(groundCache.get(img),c.X-52,c.Y-32)
 }
 for(let c of waves){
  seed=hash(c.x,c.y);
  for(let j=0;j<7;j++){
   const x=c.X+rand(36)-18,y=c.Y+rand(23)-12,p=(j+Math.floor(time*7)+rand(12))%16;
   if(p>6)continue;
   const v=p>3?6-p:p;
   rect(x-v,y,2*v+1,1,'#cbfffb');if(j%2===1)rect(x,y-v+1,1,v*2-1,'#f8ffff')
  }
 }
 const [bx,by]=project(.12+Math.sin(time*.08)*.72,-4.48);
 if(city.v1)boat(bx,by+Math.round(Math.sin(time*2)));
 for(const ob of items){
  const c=ob.cell;
  if(!c?.b||isRoad(c.t)||decorTypes.has(c.t))continue;
  const sw=c.w,L=(c.t==='office'||c.t==='flat'?23:13)*sw;
  const shadowId='shadow-'+sw+'-'+L;
  if(!groundCache.has(shadowId)){
   groundCache.set(shadowId,imageOf(90*sw,48*sw,33*sw,31*sw,()=>{
    poly([[-32*sw,0],[0,15*sw],[30*sw+L,2*sw],[L+30*sw,-L*.55],[6*sw,-17*sw-L*.5]],'#27366436');
   }));
  }
  g.drawImage(groundCache.get(shadowId),c.cx-33*sw,c.cy-31*sw);
 }
  const drawTileBox=(tx,ty,fill,edge,strokeCol)=>{
   const [x,y]=project(tx,ty);
   const dm=[[x,y-23],[x+46,y],[x,y+23],[x-46,y]];
   poly(dm,fill,edge);
   if(strokeCol)path([...dm,dm[0]],strokeCol,2);
  };
  const areaBoundary=[],sides=[[0,-1],[1,0],[0,1],[-1,0]];
  let areaColor,areaEdge;
  const drawRangeOverlay=(ox,oy,w,t,l=1)=>{
   const meta=utilityRangeMeta[t];
   if(!meta)return;
   const r=utilityRange(t,l,city.level);
   if(!r)return;
   const cx=ox+(w-1)/2,cy=oy+(w-1)/2;
   const isFlow=supplyType(t);
   const onlineSource=city.linked(ox,oy,w)||(t==='hall'&&city.v1);
   const enabled=!meta.area||onlineSource&&city.hasPower&&city.hasWater;
   const color=enabled?meta.color:'#b9b0b2',outline=enabled?meta.edge:'#79535b';
   if(meta.area){areaColor=color;areaEdge=outline}
   const flowStep=Math.floor(time*6);
   for(const c of tiles){
    if(!inside(c.x,c.y))continue;
    const dist=Math.hypot(c.x-cx,c.y-cy);
    if(isFlow?(!onlineSource||!city.net.has(key(c.x,c.y))&&!city.linked(c.x,c.y)):dist>r+.25)continue;
    const edge=isFlow?!isRoad(c.t):dist>r-.75;
    const [tx,ty]=project(c.x,c.y);
    const dm=[[tx,ty-23],[tx+46,ty],[tx,ty+23],[tx-46,ty]];
    poly(dm,color+(edge?'66':'26'),edge?outline+'cc':color+'40');
    if(meta.area&&edge){
     const corners=[...dm,dm[0]];
     for(let side=0;side<4;side++){
      const [dx,dy]=sides[side];
      if(!inside(c.x+dx,c.y+dy)||Math.hypot(c.x+dx-cx,c.y+dy-cy)>r+.25)areaBoundary.push([corners[side],corners[side+1]]);
     }
    }
    if(isFlow&&isRoad(c.t)&&((Math.round(dist*2)-flowStep)%4+4)%4===0){
     oval(tx,ty,4,3,meta.edge);oval(tx,ty,3,2,meta.color);dot(tx,ty-1,'#ffffff');
    }
   }
  };
  // Draw utility/service coverage radius when placing, moving, or inspecting
  if(pending?.t==='move'&&pending.from&&pending.points[0]&&utilityRangeMeta[pending.from.t]){
   drawRangeOverlay(pending.points[0][0],pending.points[0][1],cellSize(pending.from),pending.from.t,pending.from.l);
  }else if(pending&&!isDragRoad(pending.t)&&pending.t!=='future_bridge'&&pending.t!=='clear'&&pending.t!=='move'&&pending.points[0]&&utilityRangeMeta[pending.t]){
   drawRangeOverlay(pending.points[0][0],pending.points[0][1],newSize(pending.t),pending.t,1);
  }else if(mode==='move'&&moving&&utilityRangeMeta[moving.t]){
   const pv=cursor||[moving.x,moving.y];
   drawRangeOverlay(pv[0],pv[1],cellSize(moving),moving.t,moving.l);
  }else if(mode&&!isDragRoad(mode)&&mode!=='future_bridge'&&mode!=='clear'&&mode!=='move'&&utilityRangeMeta[mode]){
   const pv=cursor||(badPreview&&badPreview.t===mode&&Date.now()<badPreview.until?badPreview.pt:null);
   if(pv)drawRangeOverlay(pv[0],pv[1],newSize(mode),mode,1);
  }else if(!mode&&!pending&&selected&&utilityRangeMeta[selected.t]){
   drawRangeOverlay(selected.x,selected.y,cellSize(selected),selected.t,selected.l);
  }
 const marked=new Set((pending?.points||stroke).map(([i,j])=>key(i,j)));
 if(cursor&&isDragRoad(mode))marked.add(key(...cursor));
 for(const c of tiles){
  const {x:i,y:j,X:x,Y:y,t}=c;
  const allowRiver=mode==='future_bridge'||pending?.t==='future_bridge';
  if(!inside(i,j)||(river(i,j)&&!allowRiver))continue;
  if(pending){
   if(isDragRoad(pending.t)&&marked.has(key(i,j))){
    const mask=dirs.reduce((n,[a,b],d)=>{
     const k=key(i+a,j+b);
     return n|((marked.has(k)||isRoad(state.cells[k]?.t))<<d)
    },0);
    const id='preview-'+pending.t+'-'+mask;
    if(!groundCache.has(id))groundCache.set(id,imageOf(104,76,52,46,()=>ground(pending.t,mask)));
    g.drawImage(groundCache.get(id),x-52,y-46);
    drawTileBox(i,j,'#ffef732e','#965324','#ffe959');
   }else if(pending.t==='future_bridge'&&marked.has(key(i,j))){
    const id='preview-bridge-'+(j+5);
    if(!groundCache.has(id))groundCache.set(id,imageOf(104,76,52,46,()=>ground('future_bridge',j+5)));
    g.drawImage(groundCache.get(id),x-52,y-46);
    drawTileBox(i,j,'#ffef732e','#965324','#ffe959');
   }
   continue
  }
  if(mode&&mode!=='clear'&&mode!=='move'){
   const active=isDragRoad(mode)&&marked.has(key(i,j));
   const ok=!reason(state,city,i,j,mode);
   if(active||ok){
    const col=active?(ok?'#6ae86a':'#ff665c'):'#fffcdc';
    poly([[x,y-23],[x+46,y],[x,y+23],[x-46,y]],active?col+'99':'#faffca2b',active?col:'#f5ffbfad');
    if(ok&&(t==='empty'||(mode==='future_bridge'&&t==='river'))&&!active){
     oval(x,y,8,8,'#458758');oval(x,y,7,7,'#66be56');
     rect(x-5,y-1,11,3,'#ffffdd');rect(x-1,y-5,3,11,'#ffffdd')
    }
   }
  }else if(mode==='move'&&moving&&!pending){
   if(!moveReason(state,city,moving,i,j)){
    poly([[x,y-23],[x+46,y],[x,y+23],[x-46,y]],'#d8ffe02c','#9cf7b3ad');
    if(t==='empty'||c.occ===moving){
     oval(x,y,7,7,'#2c7e6a');oval(x,y,6,6,'#4ec7d8');
     rect(x-4,y-1,9,2,'#ffffff');rect(x-1,y-4,2,9,'#ffffff')
    }
   }
  }
 }
 // Multi-tile green/red footprint preview & selection highlights
 if(pending){
  if(pending.t==='clear'&&selected){
   const sw=cellSize(selected);
   for(let dx=0;dx<sw;dx++)for(let dy=0;dy<sw;dy++)drawTileBox(selected.x+dx,selected.y+dy,'#ff413f88','#e83742','#ff7476');
  }else if(pending.t==='move'&&pending.from&&pending.points[0]){
   const sw=cellSize(pending.from);
   for(let dx=0;dx<sw;dx++)for(let dy=0;dy<sw;dy++)drawTileBox(pending.from.x+dx,pending.from.y+dy,'#ffd86b44','#b87b24');
   const cells=moveFootprintPreview(state,city,pending.from,pending.points[0][0],pending.points[0][1]);
   for(const c of cells)drawTileBox(c.x,c.y,c.ok?'#4be36666':'#ff413f88',c.ok?'#1f7a38':'#b82534',c.ok?'#9cff9c':'#ff7476');
  }else if(!isDragRoad(pending.t)&&pending.points[0]){
   const cells=footprintPreview(state,city,pending.points[0][0],pending.points[0][1],pending.t);
   for(const c of cells)drawTileBox(c.x,c.y,c.ok?'#4be36666':'#ff413f88',c.ok?'#1f7a38':'#b82534',c.ok?'#9cff9c':'#ff7476');
  }
 }else if(mode==='move'){
  if(moving){
   const sw=cellSize(moving);
   for(let dx=0;dx<sw;dx++)for(let dy=0;dy<sw;dy++)drawTileBox(moving.x+dx,moving.y+dy,'#ffd86b55','#b87b24','#ffe88c');
   const pv=cursor||(badPreview&&badPreview.t==='move'&&Date.now()<badPreview.until?badPreview.pt:null);
   if(pv){
    const cells=moveFootprintPreview(state,city,moving,pv[0],pv[1]);
    for(const c of cells)drawTileBox(c.x,c.y,c.ok?'#4be36675':'#ff413f88',c.ok?'#1f7a38':'#a61d2e',c.ok?'#9dff9c':'#ff8587');
   }
  }else if(cursor){
   const b=city.occ.get(key(...cursor));
   if(canMoveBuilding(city,b)){
    const sw=cellSize(b);
    for(let dx=0;dx<sw;dx++)for(let dy=0;dy<sw;dy++)drawTileBox(b.x+dx,b.y+dy,'#4ec7d866','#1c6d7a','#9ef6ff');
   }else if(b)drawTileBox(cursor[0],cursor[1],'#ff765f55','#ff765f');
  }
 }else if(mode&&!isDragRoad(mode)&&cursor){
  if(mode==='clear'){
   const b=city.occ.get(key(...cursor));
   if(b){
    const sw=cellSize(b);
    for(let dx=0;dx<sw;dx++)for(let dy=0;dy<sw;dy++)drawTileBox(b.x+dx,b.y+dy,'#ff413f88','#b82534','#ff7476');
   }else if(inside(...cursor)&&!river(...cursor))drawTileBox(cursor[0],cursor[1],'#ff765f55','#ff765f');
  }else{
   const cells=footprintPreview(state,city,cursor[0],cursor[1],mode);
   for(const c of cells)drawTileBox(c.x,c.y,c.ok?'#4be36675':'#ff413f88',c.ok?'#1f7a38':'#a61d2e',c.ok?'#9dff9c':'#ff8587');
  }
 }else if(mode&&!isDragRoad(mode)&&mode!=='clear'&&badPreview&&badPreview.t===mode&&Date.now()<badPreview.until){
  const cells=footprintPreview(state,city,badPreview.pt[0],badPreview.pt[1],mode);
  for(const c of cells)drawTileBox(c.x,c.y,c.ok?'#4be36675':'#ff413f88',c.ok?'#1f7a38':'#a61d2e',c.ok?'#9dff9c':'#ff8587');
 }else if(!mode&&selected){
  const sw=cellSize(selected);
  for(let dx=0;dx<sw;dx++)for(let dy=0;dy<sw;dy++)drawTileBox(selected.x+dx,selected.y+dy,'#faffca3b','#fffcdc','#fff8c4');
 }
 if(!pilot&&state.pop>0)addTraffic(items);
 items.sort((a,b)=>a.y-b.y);
 for(const ob of items){
  if(ob.run){ob.run();continue}
  const {x:i,y:j,cx,cy,t,pic,b:building,w:bw}=ob.cell;
  if(pic.start>=pic.H)continue;
  const empty=t==='empty',ghost=mode&&empty&&inside(i,j);
  const beingMoved=building&&((pending?.t==='move'&&pending.from===building)||(mode==='move'&&moving===building));
  if(ghost)g.globalAlpha=.22;
  else if(beingMoved)g.globalAlpha=.38;
  const focus=pending?.points[0]||cursor;
  if((mode||pending)&&focus&&!empty&&!beingMoved){
   const [fx,fy]=project(...focus);
   if(fy<cy&&fy>cy-pic.ay+pic.start-12&&Math.abs(fx-cx)<50*bw)g.globalAlpha=.38;
  }
  g.drawImage(pic.cv,cx-pic.ax,cy-pic.ay);
  g.globalAlpha=1;
  if(t==='power')wind(cx,cy-42,time*1.1+i);
  if(!empty)hits.push(ob.cell);
  const roofY=cy+pic.start-pic.ay;
  if(building&&!(t==='hall'&&city.v1)&&(!city.linked(i,j,bw)||city.inactive.has(key(i,j))))bubbles.push({x:cx,y:roofY-10,type:'warn',id:key(i,j)});
  else if(!pilot&&!mode&&!pending&&building&&state.cells[key(i,j)]===building&&tapRates[t]&&building.bank>=1){
   const dy=pic.start-pic.ay-15+Math.round(Math.sin(time*2.6+i+j)*2);
   bubbles.push({x:cx,y:cy+dy,dy,offset:(bw-1)/2,owner:building,type:'collect',id:key(i,j),bank:building.bank});
  }else if(!pilot&&!mode&&!pending&&building&&i===0&&j===0&&t==='hall'&&city.v1&&!state.read){
   bubbles.push({x:cx,y:roofY-17+Math.round(Math.sin(time*2+i)*2),type:'heart',id:key(i,j)});
  }
 }
 if(city.v1&&!mode&&!pending&&!pilot){
  const [x,y]=project(-5.3,-.3);
  const ax=x+Math.round(Math.sin(time*.12)*22),ay=y+63+Math.round(Math.cos(time*.45)*6);
  balloon(ax,ay);
  if(!state.collected.balloon)bubbles.push({type:'balloon',id:'balloon',x:ax,y:ay-35});
 }
 if(!pilot){
  finishWorld();
  // Paint the boundary above the night tint so it remains legible after dark.
  if(areaBoundary.length){
   g.save();g.beginPath();
   for(const [a,b] of areaBoundary){g.moveTo(...a);g.lineTo(...b)}
   g.lineCap='round';g.lineWidth=4;g.strokeStyle=areaEdge;g.stroke();
   g.lineWidth=2;g.strokeStyle=areaColor;g.stroke();g.restore();
  }
  if(inspectionCamera&&selected){
   const cell=hits.find(c=>c.b===selected);
   if(cell){
    const {cx:x,cy,pic}=cell,y=cy+pic.start-pic.ay-6;
    poly([[x-16,y-18],[x+16,y-18],[x,y]],ink,ink);
    poly([[x-11,y-15],[x+11,y-15],[x,y-4]],'#fff9d9');
    poly([[x-7,y-13],[x+7,y-13],[x,y-6]],areaColor);
   }
  }
  drawGuideTarget();
 }
}

