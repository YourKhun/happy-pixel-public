'use strict';
let network=null,routes=[];
const lights=[],coinFx=[],popFx=[],fwRockets=[],fwSparks=[];
const FW_PALETTES=[
 ['#ffd84d','#fff6b8','#ff9d3b'],
 ['#ff6fae','#ffc2df','#fff5fa'],
 ['#5ee7ff','#c7f9ff','#ffffff'],
 ['#b68cff','#e7d6ff','#ff9de2'],
 ['#ff6b57','#ffd166','#fff6d6']
];
let fireworksUntil=0,fwSpawnClock=0,fwNightMix=0,lastFwSfx=0;
function startFireworks(durationSec=20){
 fireworksUntil=Math.max(fireworksUntil,Date.now()+durationSec*1000);
 spawnFireworkRocket(.28);
 spawnFireworkRocket(.72);
 fwSpawnClock=.45;
}
const fireworksActive=()=>Date.now()<fireworksUntil||fwRockets.length>0||fwSparks.length>0;
function spawnFireworkRocket(xFrac=null){
 const lite=(typeof weatherFx!=='undefined'&&!weatherFx)||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cap=lite?2:5;
 if(fwRockets.length>=cap)return;
 const W=screen.width||360,H=screen.height||240;
 const fx=xFrac!==null?clamp(xFrac,.12,.88):(.14+Math.random()*.72);
 const x=W*fx,y=H+4;
 const ty=H*(.12+Math.random()*.28);
 const pal=FW_PALETTES[Math.floor(Math.random()*FW_PALETTES.length)];
 fwRockets.push({x,y,vx:(Math.random()-.5)*14,vy:-(110+Math.random()*45),ty,pal,trail:[]});
}
function burstFirework(x,y,pal){
 const lite=(typeof weatherFx!=='undefined'&&!weatherFx)||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const maxPool=lite?40:140;
 const roll=Math.random();
 const add=(vx,vy,color,d,sz=2)=>{
  if(fwSparks.length>=maxPool)fwSparks.shift();
  fwSparks.push({x,y,vx,vy,c:color,t:0,d,sz});
 };
 if(roll<.25){
  // Pixel heart burst (bold & romantic)
  const n=lite?12:22;
  for(let i=0;i<n;i++){
   const a=(i/n)*Math.PI*2;
   const hx=16*Math.pow(Math.sin(a),3);
   const hy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));
   add(hx*2.9,hy*2.9,i%3===0?pal[2]:pal[0],1.35+Math.random()*.25,3);
  }
 }else if(roll<.6){
  // Double peony
  const n=lite?14:24;
  for(let i=0;i<n;i++){
   const a=(i/n)*Math.PI*2+(Math.random()-.5)*.12;
   const spd=40+Math.random()*18;
   add(Math.cos(a)*spd,Math.sin(a)*spd,i%2?pal[0]:pal[1],1.2+Math.random()*.32,3);
  }
  const inner=lite?6:12;
  for(let i=0;i<inner;i++){
   const a=(i/inner)*Math.PI*2;
   add(Math.cos(a)*21,Math.sin(a)*21,'#fff9d8',.95+Math.random()*.22,2);
  }
 }else{
  // Classic starburst ring
  const n=lite?14:24;
  for(let i=0;i<n;i++){
   const a=(i/n)*Math.PI*2+(Math.random()-.5)*.1;
   const spd=34+Math.random()*28;
   add(Math.cos(a)*spd,Math.sin(a)*spd,pal[i%pal.length],1.15+Math.random()*.35,i%3===0?3:2);
  }
 }
 // Flash center glow
 add(0,0,'#ffffff',.28,5);
 const now=Date.now();
 if(now-lastFwSfx>=180){lastFwSfx=now;if(typeof sfx==='function')sfx('firework')}
}
function drawFireworks(dt){
 const now=Date.now();
 if(now<fireworksUntil){
  fwSpawnClock-=dt;
  if(fwSpawnClock<=0){
   spawnFireworkRocket();
   fwSpawnClock=.55+Math.random()*.4;
  }
 }
 for(let i=fwRockets.length-1;i>=0;i--){
  const r=fwRockets[i];
  r.trail.push([r.x,r.y]);
  if(r.trail.length>5)r.trail.shift();
  r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=18*dt;
  g.save();
  for(let k=0;k<r.trail.length;k++){
   const [tx,ty]=r.trail[k];
   g.globalAlpha=(k+1)/(r.trail.length+1)*.75;
   rect(Math.round(tx),Math.round(ty),1,2,'#ffd86b');
  }
  g.globalAlpha=1;
  rect(Math.round(r.x),Math.round(r.y),2,2,'#fff9d6');
  g.restore();
  if(r.y<=r.ty||r.vy>=0){
   burstFirework(r.x,r.y,r.pal);
   fwRockets.splice(i,1);
  }
 }
 for(let i=fwSparks.length-1;i>=0;i--){
  const s=fwSparks[i];
  s.t+=dt;
  if(s.t>=s.d){fwSparks.splice(i,1);continue}
  const p=s.t/s.d;
  if(s.sz===5){
   g.save();g.globalAlpha=(1-p)*.85;glow(s.x,s.y,68);g.restore();continue;
  }
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  s.vx*=Math.pow(.36,dt);
  s.vy=s.vy*Math.pow(.42,dt)+26*dt;
  const alpha=p<.6?1:(1-p)/.4;
  const twinkle=(Math.floor(s.t*16+i)%3===0&&p>.42)?alpha*.6:alpha;
  const sz=p<.5?s.sz:Math.max(1,s.sz-1);
  const rx=Math.round(s.x),ry=Math.round(s.y);
  g.save();
  // Short trailing ember streak
  g.globalAlpha=clamp(twinkle*.45,0,1);
  rect(Math.round(rx-s.vx*.045),Math.round(ry-s.vy*.045),Math.max(1,sz-1),Math.max(1,sz-1),s.c);
  // Crisp outer spark + bright white-gold core
  g.globalAlpha=clamp(twinkle,0,1);
  rect(rx,ry,sz,sz,s.c);
  if(sz>=2&&p<.55)rect(rx,ry,1,1,'#fffef0');
  g.restore();
 }
}
function spawnCoinFx(x,y,amount,bank=1,n=Math.min(6,2+bank)){
 const el=$('stat0')?.parentElement||$('stat0');
 const r=el?el.getBoundingClientRect():{left:innerWidth*.4,top:24,width:40,height:30};
 const tx=(r.left+20)*screen.width/innerWidth,ty=(r.top+r.height/2)*screen.height/innerHeight;
 for(let i=0;i<n;i++){
  if(coinFx.length>=30)coinFx.shift();
  const a=-Math.PI*.85+Math.random()*Math.PI*.7,spd=24+Math.random()*26;
  coinFx.push({x,y,sx:x+Math.cos(a)*spd,sy:y+Math.sin(a)*spd-10,tx,ty,t:0,d:.72+Math.random()*.18});
 }
 if(popFx.length>=16)popFx.shift();
 popFx.push({x,y:y-6,text:'+'+fmt(amount),t:0,d:.9});
}
function drawCoinFx(dt){
 for(let i=coinFx.length-1;i>=0;i--){
  const c=coinFx[i];c.t+=dt;
  if(c.t>=c.d){coinFx.splice(i,1);continue}
  const p=c.t/c.d;
  let cx,cy;
  if(p<.32){
   const u=1-Math.pow(1-p/.32,2);
   cx=c.x+(c.sx-c.x)*u;cy=c.y+(c.sy-c.y)*u;
  }else{
   const u=(p-.32)/.68,e=u*u*(3-2*u);
   const mx=(c.sx+c.tx)/2,my=Math.min(c.sy,c.ty)-24;
   cx=(1-e)*(1-e)*c.sx+2*(1-e)*e*mx+e*e*c.tx;
   cy=(1-e)*(1-e)*c.sy+2*(1-e)*e*my+e*e*c.ty;
  }
  const rx=Math.round(cx),ry=Math.round(cy);
  oval(rx,ry,4,4,'#8f4318');oval(rx,ry,3,3,'#ffd234');rect(rx-1,ry-2,2,4,'#fff8a6');
 }
 for(let i=popFx.length-1;i>=0;i--){
  const f=popFx[i];f.t+=dt;
  if(f.t>=f.d){popFx.splice(i,1);continue}
  const p=f.t/f.d,fy=Math.round(f.y-p*20);
  g.save();g.globalAlpha=p<.7?1:(1-p)/.3;
  g.font='900 10px Nunito,sans-serif';g.textAlign='center';
  g.fillStyle='#452b38';g.fillText(f.text,Math.round(f.x)+1,fy+1);g.fillText(f.text,Math.round(f.x)-1,fy);
  g.fillStyle='#ffea78';g.fillText(f.text,Math.round(f.x),fy);
  g.restore();
 }
}
const lightSprite=imageOf(40,40,20,20,()=>{
 for(let i=19;i>=3;i-=3)oval(0,0,i,i,'#ffbd490f');
 oval(0,0,4,4,'#ffcb5b55');oval(0,0,2,2,'#ffed93');rect(-1,-1,3,3,'#fff9cc')
});
function glow(x,y,w=40){
 g.drawImage(lightSprite,x-w/2,y-w/2,w,w)
}
function updateRoutes(){
 network=city.net;routes=[];
 for(let d=0;d<2;d++){
  const roadAt=(a,b)=>network.has(d?key(b,a):key(a,b));
  for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){
   if(!roadAt(i,j))continue;
   let k=i;
   while(roadAt(i+1,j))i++;
   if(i-k>1)routes.push({d,j,k,len:i-k});
  }
 }
}
function addTraffic(items){
 if(city.net!==network)updateRoutes();
 for(const {d,j,k,len} of routes){
  const n=Math.ceil(len/4.6);
  for(let m=0;m<n*2;m++){
   const foot=m>=n,q=hash(j*3+d,m),sign=(foot?q%2:hash(j,d)%2)?1:-1;
   const a=foot?((time*.22+q%77)/len+(m%n)/n)%1:
    ((time*.73+(hash(j,d)%77)*.21)/len+m/n)%1;
   const i=k+len*(sign===1?a:1-a),lane=j+(foot?.39:.12)*sign*(d?-1:1);
   if(foot&&d&&i<-3&&i>-6)continue;
   const [x,y]=d?project(lane,i):project(i,lane);
   if(x<-22||x>screen.width+22||y<-5||y>screen.height+20)continue;
   items.push({y,run:()=>{
    if(foot)walker(x,y,q%5,Math.floor(time*5+q)%2);
    else{
     if(!vehicles[q%5])vehicles[q%5]=imageOf(34,30,17,19,()=>car(q%5));
     if(d){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(vehicles[q%5],-17,-19);g.restore()}
     else g.drawImage(vehicles[q%5],x-17,y-19);
    }
   }})
  }
 }
}
function finishWorld(){
 const dt=frameDt||.033;
 fwNightMix=clamp(fwNightMix+(Date.now()<fireworksUntil?1.5:-1.1)*dt,0,1);
 const hour=state.minute/60;
 const dark=clamp(Math.max((hour-17)/3,(7-hour)/2,fwNightMix*.72),0,1);
 const warm=clamp(1-Math.abs(hour-17.7)/1.8,0,1);
 if(warm)rect(0,0,screen.width,screen.height,'rgba(255,125,49,'+warm*.24+')');
 if(dark){
  rect(0,0,screen.width,screen.height,'rgba(22,27,84,'+dark*.59+')');
  for(const c of hits){
   g.globalAlpha=dark;
   if(c.t==='hall'){
    if(c.w>=2){
     for(const [u,v] of [[-33,34],[33,34]]){const [lx,ly]=iso(u,v);lights.push([c.cx+lx,c.cy+ly-15])}
     glow(c.cx,c.cy-10,48);
     if(hallTier(city.level)>=3)glow(c.cx-4,c.cy-68,52);
    }else{
     glow(c.X-9,c.Y-50,58);
     for(const dx of [-12,1,13])glow(c.X+dx,c.Y-7,28)
    }
   }
   if(c.t==='bundaran_hi'){
    for(const [u,v] of [[-54,-54],[54,-54],[-54,54],[54,54]]){const [lx,ly]=iso(u,v);lights.push([c.cx+lx,c.cy+ly-15])}
    oval(c.cx,c.cy-3,44,20,'#64fff930');
    glow(c.cx,c.cy-68,54);
   }
   if(c.t==='park'||c.t==='love')lights.push([c.X-17,c.Y-10]);
   if(c.t==='xmas_tree'){
    lights.push([c.X-24,c.Y-11]);
    glow(c.X,c.Y-54,36);
    if(typeof weatherFx==='undefined'||weatherFx){
     const cols=['#ff5a67','#ffd84d','#69e88a','#74d8ff'];
     for(let k=0;k<6;k++){
      const ox=c.X+((k%2?1:-1)*(4+k*2)),oy=c.Y-12-k*6;
      rect(ox,oy,2,2,cols[(k+Math.floor(time*3))%cols.length]);
     }
    }
   }
   if(c.t==='fountain'){
    const k=Math.round(Math.sin(time*3)*2);
    oval(c.X,c.Y-4,20,9,'#64fff938');rect(c.X-1,c.Y-24+k,3,18,'#aaffff9a');
    glow(c.X,c.Y-25+k,26)
   }
   if(c.t==='future_streetlight'){
    lights.push([c.X,c.Y-12]);
    if(c.l>=2)lights.push([c.X-12,c.Y-17]);
    if(c.l>=3)lights.push([c.X+12,c.Y-17]);
   }
   if(c.t==='future_gazebo')lights.push([c.X,c.Y-19]);
   if(c.t==='future_playground')glow(c.cx,c.cy-12,42);
   if(c.t==='future_fishing_pier'&&c.l>=2)lights.push([c.cx-12,c.cy-10]);
   if(c.t==='future_traffic_light'){
    glow(c.X+20,c.Y-44,18);
   }
   if(['future_garden_home','future_boarding_house','future_flats','future_restaurant','future_bookstore','future_boutique','future_salon','future_garage','future_post_office','future_ice_cream_stand','future_florist'].includes(c.t)){
    g.globalAlpha=.85*dark;
    glow(c.cx,c.cy-(c.w>=2?18:10),c.w>=2?48:28);
    if(c.t==='future_flats'){
     for(let f=0;f<3;f++)for(const [u,v] of [[-26,18],[-12,18],[12,22]]){
      const [wx,wy]=iso(u,v,10+f*12);
      rect(c.cx+wx,c.cy+wy,3,3,'#ffbd4e');rect(c.cx+wx,c.cy+wy,2,2,'#fff6b8');
     }
    }
    g.globalAlpha=1;continue;
   }
   g.globalAlpha=1;
   if(!['home','flat','cafe','shop','office','clinic','school'].includes(c.t))continue;
   if(c.w>=2){
    g.globalAlpha=.8*dark;
    const rows=c.t==='office'?4:c.t==='flat'?3:2;
    for(let f=0;f<rows;f++)for(const dx of [-22,-8,8,22]){
     if(hash(c.x+f+dx,c.y)%4===0)continue;
     rect(c.cx+dx,c.cy-14-f*12,3,3,'#ffbd4e');rect(c.cx+dx,c.cy-14-f*12,2,2,'#fff6b8');
    }
    glow(c.cx,c.cy-8,36);
    g.globalAlpha=1;continue;
   }
   const home=c.t==='home',tall=c.t==='office',store=c.t==='shop'||c.t==='cafe';
   const N=tall?5:home?c.l:store?c.l:c.t==='flat'?3:2;
   for(let f=0;f<N;f++){
    const u=home?10:tall||store?14:17;
    for(let a of (home?[-12,5]:tall?[-10,-5,5,10]:store?[-12,-2,8]:[-13,-5,3,11])){
     if(hash(c.x+f+a,c.y)%4===0)continue;
     const [x,y]=iso(a,u,(store?20:8)+f*(home||store?12:11));
     g.globalAlpha=.85*dark;rect(x+c.X,y+c.Y,3,3,'#ffbd4e');rect(x+c.X,y+c.Y,2,2,'#fff6b8');
     if(home||store||a%2===0){
      const [u,v]=iso(home?12:store?16:tall?14:17,a,(store?20:8)+f*(home||store?12:11));
      rect(c.X+u-2,c.Y+v,2,3,'#ffb54b');dot(c.X+u-1,c.Y+v,'#fffbd8')
     }
     if(home&&f===0)glow(c.X+x+1,c.Y+y+1,20);
     g.globalAlpha=1
    }
   }
  }
 g.globalAlpha=dark;
  for(const [x,y] of lights)glow(x,y);
  if(typeof isChristmas==='function'&&isChristmas()&&(typeof weatherFx==='undefined'||weatherFx)){
   const cols=['#ff5a67','#ffd84d','#69e88a','#74d8ff'];
   const phase=Math.floor(time*2.6);
   g.globalAlpha=Math.min(1,dark+.25);
   for(let i=0;i<lights.length;i++){
    const [lx,ly]=lights[i];
    rect(lx-2,ly-2,2,2,cols[(i+phase)%cols.length]);
    rect(lx+2,ly-1,2,2,cols[(i+phase+2)%cols.length]);
   }
  }
  g.globalAlpha=1;
 }
 if(typeof isSnow==='function'&&isSnow()&&(typeof weatherFx==='undefined'||weatherFx)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const W=screen.width,H=screen.height;
  for(let i=0;i<32;i++){
   const h=hash(i*17,91);
   const spd=11+(h%12);
   const sy=(h%H+time*spd)%H;
   const sx=((h>>5)%W+Math.sin(time*(.7+(h%5)*.15)+i)*12+time*4+W)%W;
   const big=i%5===0;
   rect(sx,sy,big?2:1,big?2:1,big?'#ffffff':'#e4f4ff');
  }
 }
 if(fireworksActive())drawFireworks(dt);
 if(!mode&&!pending)for(const {x,y,type,bank} of bubbles){
  if(type==='balloon')continue;
  const full=type==='collect'&&bank>=MAX_COIN_HOURS;
  const edge=full?'#a34d14':'#453042',fill=full?'#fff3b0':'#fffce6';
  oval(x,y,12,11,edge);rect(x-3,y+9,7,4,edge);rect(x-1,y+12,3,3,edge);
  oval(x,y,11,10,fill);rect(x-2,y+9,5,3,fill);dot(x,y+12,fill);
  if(type==='heart')heart(x-1,y-1,2);
  else if(type==='coin'||type==='collect'){
   oval(x,y,7,7,'#a14c22');oval(x,y-1,6,6,'#ffce25');oval(x,y-1,4,5,'#f99514');
   rect(x-1,y-5,3,9,'#fff488');rect(x-5,y-5,3,2,'#fff6af');
   if(type==='collect'&&bank>1){
    for(let k=0;k<bank;k++){
     const dx=x-(bank-1)*3+k*6;
     rect(dx-1,y+7,3,2,'#7c3b1d');dot(dx,y+7,full?'#fff69b':'#ffca40');
    }
   }
   if(full&&Math.floor(time*6)%2===0){
    rect(x+8,y-8,3,1,'#fffbe0');rect(x+9,y-9,1,3,'#fffbe0');
   }
  }else{rect(x-1,y-7,4,8,'#ee4845');rect(x-1,y+3,4,3,'#ee4845')}
 }
 if(pending?.t==='clear'){
  const sw=selected?cellSize(selected):1;
  const pt=selected?[selected.x+(sw-1)/2,selected.y+(sw-1)/2]:pending.points[0];
  const [x,y]=project(...pt);
  const dy=isRoad(selected.t)?0:14;
  oval(x,y-dy,10,10,'#762938');oval(x,y-dy,9,9,'#f45452');
  for(const sign of [-1,1])line(x-5,y-dy-1-4*sign,x+3,y-dy-1+4*sign,'#fffad9',3)
 }
 const rawAt=pending?.points[0]||cursor;
 const badAt=(!pending&&!cursor&&badPreview&&badPreview.t===mode&&Date.now()<badPreview.until)?badPreview.pt:null;
 const at=rawAt||badAt,tool=pending?.t||mode;
 const isMovePreview=pending?.t==='move'||(mode==='move'&&moving&&at);
 if(isMovePreview&&at){
  const src=pending?.t==='move'?pending.from:moving;
  if(src&&inside(...at)){
   const moveErr=pending?.t==='move'?'':moveReason(state,city,src,...at);
   const pw=cellSize(src),ptier=src.t==='hall'?hallTier(city.level):1,pyr=src.t==='xmas_tree'?(src.year||2026):2026;
   const [W,H,ax,ay]=spriteBox(pw);
   const [x,y]=pw>1?project(at[0]+(pw-1)/2,at[1]+(pw-1)/2):project(...at);
   const id='move.'+src.t+'.'+src.l+'.'+pw+'.'+ptier+'.'+pyr+'.'+key(src.x,src.y);
   if(previewSprite?.id!==id){
    const cv=imageOf(W,H,ax,ay,()=>{seed=hash(src.x,src.y);objectTile(src.t,src.l,src.x,src.y,pw,ptier,pyr);if(src.t==='power')wind(0,-42,.5)});
    previewSprite={id,cv,ax,ay};
   }
   g.globalAlpha=pending?.t==='move'?.92:(moveErr?.55:.76);
   g.drawImage(previewSprite.cv,x-previewSprite.ax,y-previewSprite.ay);g.globalAlpha=1;
  }
 }else if(at&&canPlacePreview(state,city,at[0],at[1],tool)){
  const err=reason(state,city,...at,tool);
  const pw=newSize(tool),ptier=tool==='hall'?hallTier(city.level):1;
  const pyr=tool==='xmas_tree'?(pendingTreeYear(state)||2026):2026;
  const [W,H,ax,ay]=spriteBox(pw);
  const [x,y]=pw>1?project(at[0]+(pw-1)/2,at[1]+(pw-1)/2):project(...at);
  const id=tool+'.'+pw+'.'+ptier+'.'+pyr+'.'+key(...at);
  if(previewSprite?.id!==id){
   const cv=imageOf(W,H,ax,ay,()=>{seed=hash(...at);objectTile(tool,1,...at,pw,ptier,pyr);if(tool==='power')wind(0,-42,.5)});
   previewSprite={id,cv,ax,ay};
  }
  g.globalAlpha=pending?(err?.68:.9):(err?.56:.76);
  g.drawImage(previewSprite.cv,x-previewSprite.ax,y-previewSprite.ay);g.globalAlpha=1;
 }
 if(typeof lockedLand==='function'&&lockedLand(0,-8,state)){
  const [lx,ly]=project(0,-8);
  if(lx>-100&&lx<screen.width+100&&ly>-40&&ly<screen.height+40){
   const bw=164,bh=31,bx=Math.round(lx-bw/2),by=Math.round(ly-bh/2);
   rect(bx-2,by+2,bw+4,bh,'rgba(26,42,68,.24)');
   rect(bx,by,bw,bh,'#492f36');rect(bx+2,by+2,bw-4,bh-4,'#fff4d5');rect(bx+2,by+bh-5,bw-4,3,'#e3b57d');
   rect(bx+bw/2-2,by+bh,4,10,'#492f36');rect(bx+bw/2-1,by+bh,2,9,'#9f6b43');
   // Mini golden padlock icon on the left side of signboard
   oval(bx+14,by+12,4,4,'#492f36');oval(bx+14,by+12,2,2,'#fff4d5');
   rect(bx+9,by+13,11,9,'#492f36');rect(bx+10,by+14,9,7,'#ffca43');rect(bx+14,by+16,2,3,'#492f36');
   g.save();g.textAlign='left';
   g.font='900 8.5px Nunito,sans-serif';g.fillStyle='#492f36';
   g.fillText(typeof tr==='function'?tr('Across the River · Locked','Seberang Sungai · Terkunci'):'Across the River · Locked',bx+25,by+13);
   g.font='800 7.2px Nunito,sans-serif';g.fillStyle='#7f523d';
   g.fillText(typeof tr==='function'?tr('Unlocks at Level 3 (Bridge)','Terbuka di Level 3 (Jembatan)'):'Unlocks at Level 3 (Bridge)',bx+25,by+22.5);
   g.restore();
  }
 }
 if(coinFx.length||popFx.length)drawCoinFx(frameDt||.033);
}
let previewSprite=null,frameDt=.033;

