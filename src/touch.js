'use strict';
// Pointer positions and movement thresholds use CSS pixels, independent of camera zoom.
const pointers=new Map();
let gesture=null,holdTimer=0,pinchDirty=false;
const canvasPoint=([x,y])=>[x*screen.width/innerWidth,y*screen.height/innerHeight];
const cellAt=p=>unproject(...canvasPoint(p)).map(Math.round);
function touchPair(){
 const [a,b]=pointers.values();
 return {x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,span:Math.max(4,Math.hypot(a[0]-b[0],a[1]-b[1]))}
}
function startPinch(){
 clearTimeout(holdTimer);
 cursor=null;stroke=[];$('float').hidden=true;
 const {x,y,span}=touchPair();
 gesture={kind:'pinch',span,zoom:camera.zoom,
  anchorX:camera.x+(x/innerWidth-.5)*screen.width,
  anchorY:camera.y+(y/innerHeight-.5)*screen.height};
}
function applyPinch(){
 if(!pinchDirty||gesture?.kind!=='pinch'||pointers.size<2)return;
 pinchDirty=false;
 const {x,y,span}=touchPair();
 camera.zoom=clamp(gesture.zoom*span/gesture.span,.56,1.85);
 fit();
 // The original map point between the fingers follows their moving midpoint.
 camera.x=gesture.anchorX-(x/innerWidth-.5)*screen.width;
 camera.y=gesture.anchorY-(y/innerHeight-.5)*screen.height;
 bound()
}
function forgetGesture(){
 clearTimeout(holdTimer);
 gesture=null;pinchDirty=false;cursor=null;stroke=[];pointers.clear();
 $('float').hidden=true;screen.classList.remove('drag')
}
function panFrom(p){
 return {kind:'pan',start:p,cx:camera.x,cy:camera.y}
}
function onPendingFootprint(pt){
 if(!pending||!pending.points[0]||isDragRoad(pending.t)||pending.t==='clear'||pending.t==='move')return false;
 const [ax,ay]=pending.points[0],w=newSize(pending.t);
 return pt[0]>=ax-1&&pt[0]<=ax+w&&pt[1]>=ay-1&&pt[1]<=ay+w;
}
screen.addEventListener('pointerdown',e=>{
 if(!loaded||(panel&&!pending))return;
 try{screen.setPointerCapture(e.pointerId)}catch{}
 const pos=[e.clientX,e.clientY];
 pointers.set(e.pointerId,pos);
 $('float').hidden=true;
 if(pointers.size>=2){startPinch();return}
 const touch=e.pointerType==='touch',pt=cellAt(pos);
 if(pending&&e.button===0&&onPendingFootprint(pt)){
  gesture={...panFrom(pos),kind:'pendingDrag',pt,touch};
  return
 }
 if(!mode&&!panel&&e.button===0){
  const cpos=canvasPoint(pos);
  if(findCollectBubble(...cpos,20)){
   gesture={kind:'collect',streak:0};
   const got=collectBubbleAt(...cpos,20,0);
   if(got)gesture.streak=1
   return
  }
 }
 const road=isDragRoad(mode)&&!panel&&!city.occ.has(key(...pt))&&e.button===0;
 const mvHit=mode==='move'&&!panel&&e.button===0?hit(...canvasPoint(pos)):null;
 const moveSrc=mvHit&&canMoveBuilding(city,mvHit)&&(!moving||mvHit===moving)?mvHit:null;
 gesture={...panFrom(pos),kind:pending||e.button!==0?'pan':'tap',pt,road,moveSrc,touch};
 if(road&&touch){
  holdTimer=setTimeout(()=>{
   if(gesture?.kind!=='tap'||pointers.size!==1||!isDragRoad(mode)||panel)return;
   gesture.kind='road';stroke=[pt];cursor=pt;
   if(navigator.vibrate)navigator.vibrate(14)
  },320)
 }else if(touch&&e.button===0&&!panel&&mode&&!isDragRoad(mode)&&mode!=='clear'&&mode!=='move'){
  holdTimer=setTimeout(()=>{
   if(gesture?.kind!=='tap'||pointers.size!==1||!mode||panel)return;
   gesture.kind='buildDrag';cursor=pt;sfx('pick');
   if(navigator.vibrate)navigator.vibrate(10)
  },220)
 }
});
function movePointer(pos){
 const m=gesture;if(!m)return;
 if(m.kind==='pinch'){pinchDirty=true;return}
 if(m.kind==='collect'){
  const got=collectBubbleAt(...canvasPoint(pos),24,m.streak);
  if(got)m.streak++
  return
 }
 if(m.kind==='pendingDrag'&&pending){
  const nextPt=cellAt([pos[0],pos[1]+(m.touch?-20:0)]);
  const cur=pending.points[0];
  if(inside(...nextPt)&&(!cur||nextPt[0]!==cur[0]||nextPt[1]!==cur[1])){
   pending.points=[nextPt];
   updateReviewDialog();
  }
  return
 }
 if(m.kind==='buildDrag'&&mode){
  cursor=cellAt([pos[0],pos[1]+(m.touch?-30:0)]);
  return
 }
 const dx=pos[0]-m.start[0],dy=pos[1]-m.start[1];
 if(m.kind==='tap'){
  if(Math.hypot(dx,dy)<(m.touch?14:4))return;
  clearTimeout(holdTimer);
  if(m.moveSrc){
   if(moving!==m.moveSrc){moving=m.moveSrc;choose('move')}
   m.kind='moveDrag';
  }else m.kind=m.road&&!m.touch?'road':'pan';
 }
 if(m.kind==='moveDrag'){
  cursor=cellAt(pos);return
 }
 if(m.kind==='road'){
  cursor=cellAt(pos);stroke=route(m.pt,cursor);return
 }
 screen.classList.add('drag');cursor=null;
 camera.x=m.cx-dx*screen.width/innerWidth;
 camera.y=m.cy-dy*screen.height/innerHeight;
 bound()
}
screen.addEventListener('pointermove',e=>{
 const p=[e.clientX,e.clientY];
 if(pointers.has(e.pointerId)){
  pointers.set(e.pointerId,p);movePointer(p);return
 }
 if(e.pointerType==='touch'||!mode||panel||pointers.size)return;
 cursor=cellAt(p);
 const msg=mode==='move'?(moving?moveReason(state,city,moving,...cursor):''):reason(state,city,...cursor,mode);
 $('float').hidden=!msg||mode==='clear';
 $('float').textContent=msg;
 $('float').style.left=clamp(e.clientX,98,innerWidth-98)+'px';
 $('float').style.top=Math.max(64,e.clientY-20)+'px'
});
function endPointer(e){
 if(!pointers.has(e.pointerId))return;
 clearTimeout(holdTimer);
 const up=e.type==='pointerup',pos=[e.clientX,e.clientY];
 if(up){pointers.set(e.pointerId,pos);movePointer(pos)}
 applyPinch();
 pointers.delete(e.pointerId);
 if(pointers.size>=2){startPinch();return}
 if(pointers.size===1){
  // A remaining finger may continue panning but must never generate a tap.
  gesture=panFrom(pointers.values().next().value);return
 }
 const last=gesture;
 gesture=null;
 if(last?.kind==='collect'){
  return
 }
 if(last?.kind==='pendingDrag'){
  if(up)updateReviewDialog();
  return
 }
 if(up&&!panel&&last?.kind==='tap')tap(...canvasPoint(last.start));
 if(up&&!panel&&last?.kind==='road'&&isDragRoad(mode))buildPrompt(stroke,mode);
 if(up&&!panel&&last?.kind==='buildDrag'&&mode){
  const dest=cursor||cellAt(pos);
  if(inside(...dest))buildPrompt([dest],mode);
 }
 if(up&&!panel&&last?.kind==='moveDrag'&&mode==='move'&&moving){
  const dest=cellAt(pos);
  if(dest[0]!==moving.x||dest[1]!==moving.y)movePrompt(moving,dest);
 }
 stroke=[];screen.classList.remove('drag');
 if(e.pointerType==='touch'||pending)cursor=null
}
// Bind pointerup/pointercancel only (NOT lostpointercapture) so iOS Safari never drops taps.
for(const name of ['pointerup','pointercancel'])screen.addEventListener(name,endPointer);
screen.addEventListener('pointerleave',()=>{if(!pointers.size){cursor=null;$('float').hidden=true}});
screen.addEventListener('contextmenu',e=>e.preventDefault());
// Prevent iOS Safari page-level pinch-zoom while keeping in-game gestures smooth (touch-action handles double-tap).
for(const ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>=2)e.preventDefault()},{passive:false});

// Drag directly from a build menu item card onto the map (works on iOS touch & desktop mouse).
let trayDrag=null;
function trayToolFromEvent(target){
 const el=target?.closest?.('.item[data-do^="tool-"]');
 if(!el||el.classList.contains('locked')||el.classList.contains('owned'))return null;
 const tool=el.dataset.do.slice(5);
 return canPlacePreview(state,city,0,0,tool)?{el,tool}:null;
}
function finishTrayDrag(x,y,touch,cancel=false){
 const td=trayDrag;trayDrag=null;
 if(!td)return;
 $('hud').classList.remove('draggingBuild');
 $('float').hidden=true;
 if(!td.active||cancel)return;
 const pt=cellAt([x,y+(touch?-34:0)]);
 cursor=null;
 if(inside(...pt))buildPrompt([pt],td.tool);
}
function updateTrayDrag(x,y,touch,e){
 const td=trayDrag;if(!td)return;
 const dx=x-td.sx,dy=y-td.sy;
 if(!td.active){
  const top=$('build').getBoundingClientRect().top;
  // Truly sideways drag keeps .items scrolling naturally; any upward/diagonal pull drags the building onto the map.
  if(Math.abs(dx)>16&&dy>-10&&y>=top){trayDrag=null;return}
  if(dy<-12||y<top-2){
   td.active=true;hudPress=null;
   if(mode!==td.tool)choose(td.tool);
   $('hud').classList.add('draggingBuild');
   sfx('pick');
  }else return;
 }
 if(e?.cancelable)e.preventDefault();
 const pt=cellAt([x,y+(touch?-34:0)]);
 cursor=pt;
 const msg=reason(state,city,...pt,td.tool);
 $('float').hidden=!msg;
 $('float').textContent=msg;
 $('float').style.left=clamp(x,98,innerWidth-98)+'px';
 $('float').style.top=Math.max(64,y-48)+'px';
}
$('build').addEventListener('touchstart',e=>{
 if(panel||e.touches.length!==1)return;
 const hitTool=trayToolFromEvent(e.target);
 if(!hitTool)return;
 const t=e.touches[0];
 trayDrag={...hitTool,sx:t.clientX,sy:t.clientY,touch:true,active:false};
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(!trayDrag?.touch||!e.touches.length)return;
 if(e.touches.length>=2){finishTrayDrag(0,0,true,true);return}
 const t=e.touches[0];
 updateTrayDrag(t.clientX,t.clientY,true,e);
},{passive:false});
document.addEventListener('touchend',e=>{
 if(!trayDrag?.touch||!e.changedTouches.length)return;
 const t=e.changedTouches[0];
 finishTrayDrag(t.clientX,t.clientY,true,false);
},{passive:false});
document.addEventListener('touchcancel',()=>{if(trayDrag?.touch)finishTrayDrag(0,0,true,true)});
$('build').addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button!==0||panel)return;
 const hitTool=trayToolFromEvent(e.target);
 if(!hitTool)return;
 trayDrag={...hitTool,sx:e.clientX,sy:e.clientY,touch:false,active:false};
});
document.addEventListener('pointermove',e=>{
 if(!trayDrag||trayDrag.touch)return;
 updateTrayDrag(e.clientX,e.clientY,false,e);
});
document.addEventListener('pointerup',e=>{
 if(!trayDrag||trayDrag.touch)return;
 finishTrayDrag(e.clientX,e.clientY,false,false);
});
screen.addEventListener('wheel',e=>{
 e.preventDefault();
 if(!pointers.size)zoom(camera.zoom*(e.deltaY<0?1.12:1/1.12),...canvasPoint([e.clientX,e.clientY]))
},{passive:false});
$('build').addEventListener('wheel',e=>{
 const list=$('build').querySelector('.items');
 if(!list||list.scrollWidth<=list.clientWidth+2)return;
 const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
 if(!delta)return;
 e.preventDefault();
 const step=e.deltaMode===1?delta*28:e.deltaMode===2?delta*list.clientWidth:delta;
 list.scrollLeft+=step;
},{passive:false});
window.addEventListener('blur',forgetGesture);
document.addEventListener('visibilitychange',()=>{if(document.hidden)forgetGesture()});

// A browser may suppress the synthetic click after a touch drag/swipe.
// Accept a deliberate lift on the same button in #hud or review #dialog, never a slide onto it.
let hudPress=null;
$('hud').addEventListener('touchstart',e=>{
 const button=e.target.closest('button[data-do]');
 hudPress=!panel&&button&&!button.disabled&&e.touches.length===1?
  {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
$('hud').addEventListener('touchcancel',()=>{hudPress=null});
$('hud').addEventListener('touchend',e=>{
 const press=hudPress;
 hudPress=null;
 if(!press||panel||e.touches.length||!e.changedTouches.length)return;
 const {clientX:x,clientY:y}=e.changedTouches[0];
 if(Math.hypot(x-press.x,y-press.y)<14&&press.button.contains(document.elementFromPoint(x,y))){
  if(e.cancelable)e.preventDefault();
  handle(press.button.dataset.do);
 }
},{passive:false});
let reviewPress=null;
$('dialog').addEventListener('touchstart',e=>{
 const button=e.target.closest('button[data-do]');
 reviewPress=pending&&button&&!button.disabled&&e.touches.length===1?
  {button,x:e.touches[0].clientX,y:e.touches[0].clientY}:null;
},{passive:true});
$('dialog').addEventListener('touchcancel',()=>{reviewPress=null});
$('dialog').addEventListener('touchend',e=>{
 if(!pending)return;
 if(e.cancelable)e.preventDefault();
 const press=reviewPress;
 reviewPress=null;
 if(!press||e.touches.length||!e.changedTouches.length)return;
 const {clientX:x,clientY:y}=e.changedTouches[0];
 if(Math.hypot(x-press.x,y-press.y)<14&&press.button.contains(document.elementFromPoint(x,y))){
  handle(press.button.dataset.do);
 }
},{passive:false});

function landscapeLabel(){
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 const wide=innerWidth>innerHeight;
 const label=document.fullscreenElement?_t('Exit fullscreen','Keluar layar penuh'):wide?_t('Fullscreen','Layar penuh'):_t('Landscape mode','Main mendatar');
 $('landscape').title=label;
 $('landscape').setAttribute('aria-label',label);
 $('orientationLabel').textContent=document.fullscreenElement?_t('Exit','Keluar'):_t('Landscape','Mendatar');
 $('landscape').classList.toggle('full',!!document.fullscreenElement)
}
async function toggleLandscape(){
 const _t=(en,id)=>typeof tr==='function'?tr(en,id):en;
 const orientation=window.screen.orientation;
 if(document.fullscreenElement){
  try{orientation?.unlock?.()}catch{}
  try{await document.exitFullscreen()}catch{}
  return
 }
 if(document.documentElement.requestFullscreen){
  try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}
 }
 if(orientation?.lock){
  try{await orientation.lock('landscape');return}catch{}
 }
 if(innerHeight>innerWidth)toast(_t('Rotate your phone sideways for landscape view.','Putar HP ke samping untuk tampilan mendatar.'));
 else if(!document.fullscreenElement)toast(_t('Landscape view active. Fullscreen is unavailable in this browser.','Tampilan mendatar aktif. Layar penuh tidak tersedia di browser ini.'))
}
function resizeGame(){
 forgetGesture();fit();landscapeLabel();
 if(typeof syncTrayArrows==='function')syncTrayArrows();
 if(guideTarget&&!panel)focusGuideSpot(guideTarget)
}
document.addEventListener('fullscreenchange',resizeGame);
window.addEventListener('resize',resizeGame);
landscapeLabel();

