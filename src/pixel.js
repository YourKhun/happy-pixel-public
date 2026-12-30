'use strict';
// Raster primitives. The projection uses two screen pixels for every vertical step.
const S=48, ink='#382e41', deep='#253447', rim='#506077';
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
let g,seed=1,hitMask=null;
function rand(n){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
function pick(a){return a[rand(a.length)]}
function hash(x,y){let v=(Math.imul(x+6577,74237)^Math.imul(y+9721,3241619));v=Math.imul(v^(v>>>16),0x45d9f3b);return (v^(v>>>16))>>>0}
function drawOn(cv,dx=0,dy=0){
 g=cv.getContext('2d',{willReadFrequently:false});g.imageSmoothingEnabled=false;
 g.setTransform(1,0,0,1,dx,dy);
}
function rect(x,y,w,h,c){
 if(w<=0||h<=0)return;
 const rx=Math.round(x),ry=Math.round(y),rw=Math.round(w),rh=Math.round(h);
 g.fillStyle=c;g.fillRect(rx,ry,rw,rh);
 if(hitMask&&typeof c==='string'&&!c.startsWith('rgba(')&&!(c.startsWith('#')&&c.length===9)){
  const x0=Math.max(0,rx+hitMask.ax),y0=Math.max(0,ry+hitMask.ay);
  const x1=Math.min(hitMask.W,rx+rw+hitMask.ax),y1=Math.min(hitMask.H,ry+rh+hitMask.ay);
  if(x1>x0&&y1>y0){
   if(y0<hitMask.start)hitMask.start=y0;
   const m=hitMask.arr,W=hitMask.W;
   for(let j=y0;j<y1;j++)m.fill(1,j*W+x0,j*W+x1);
  }
 }
}
function dot(x,y,c){rect(x,y,1,1,c)}
function line(x,y,X,Y,c,w=1){
 const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
 for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,c);
}
function path(pts,c,w=1){for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],c,w)}
function poly(pts,c,edge){
 const ys=pts.map(p=>p[1]);
 const low=Math.round(Math.min(...ys)),high=Math.round(Math.max(...ys));
 for(let y=low;y<high;y++){
  const cuts=[];
  for(let j=0;j<pts.length;j++){
   const [x1,y1]=pts[j],[x2,y2]=pts[(j+1)%pts.length],a=y+.5;
   if((y1<=a&&y2>a)||(y2<=a&&y1>a))cuts.push(x1+(x2-x1)*(a-y1)/(y2-y1));
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i+1<cuts.length;i+=2)rect(Math.round(cuts[i]),y,Math.round(cuts[i+1])-Math.round(cuts[i]),1,c);
 }
 if(edge)path([...pts,pts[0]],edge);
}
function oval(x,y,w,h,c){
 for(let i=-h;i<=h;i++){
  const a=Math.round(w*Math.sqrt(1-i*i/(h+.35)**2));
  rect(x-a,y+i,a*2+1,1,c);
 }
}
function shadow(x,y,w,h){oval(x+2,y,w,h,'rgba(26,58,74,.26)')}
function iso(u,v,z=0){return [u-v,Math.floor((u+v)/2)-z]}
function plane(u,v,w,d,z,c,e){
 poly([iso(u,v,z),iso(u+w,v,z),iso(u+w,v+d,z),iso(u,v+d,z)],c,e)
}
function box(u,v,w,d,z,h,top,left,right,e=ink){
 const a=iso(u,v+d,z),b=iso(u+w,v+d,z),c=iso(u+w,v,z);
 const up=([x,y])=>[x,y-h];
 poly([a,b,up(b),up(a)],left,e);poly([b,c,up(c),up(b)],right,e);
 if(top)plane(u,v,w,d,z+h,top,e);
}
const grass=['#94d45e','#a0d960','#a8db65','#99d761','#9edb68'];
const snowGrass=['#e9f5fc','#dff0fa','#edf7fd','#d8ebf8','#e3f2fb'];
const flowers=['#fff5aa','#fff7df','#ffd2dc','#ff9990'];
function tuft(x,y){
 if(typeof isSnow==='function'&&isSnow()){
  rect(x-1,y,3,1,'#bfd8eb');dot(x,y-1,'#ffffff');dot(x+2,y-1,'#d5e8f7');return;
 }
 rect(x-1,y,3,1,'#70b957');dot(x,y-1,'#6dba51');dot(x+2,y-1,'#bdec68')
}
function flower(x,y,c=pick(flowers)){
 rect(x,y,1,2,'#43894b');dot(x-1,y+1,'#5fab46');rect(x-1,y-1,3,1,c);dot(x,y-2,c);dot(x,y-1,'#ffbd3b');
}
const leaves=[
 ['#234d42','#287450','#319557','#61b93e','#96d84b','#c7ed69'],
 ['#1d5142','#207459','#239a66','#45b85c','#79d758','#b3ee74'],
 ['#374933','#477737','#6aa339','#93c33c','#b3e453','#e4f478'],
 ['#723852','#b74874','#e86a93','#ff99b1','#ffc6c4','#ffe0cd'],
 ['#654134','#ad4b2c','#e97735','#ffa237','#ffd851','#fff797']
];
function crown(x,y,r,n=0){
 const p=leaves[n],a=Math.ceil(r*.68);
 function blob(x,y,w,h,i){
  oval(x,y,w,h,p[i]);
  if(i<5&&w>2)oval(x-1,y-1,w-1,h-1,p[i+1]);
 }
 oval(x,y+1,r,r-1,p[0]);
 for(let i=0;i<10;i++){
  const t=i*.628,bx=x+Math.round(Math.cos(t)*a),by=y+Math.round(Math.sin(t)*a);
  blob(bx,by,Math.ceil(r*.4),Math.ceil(r*.41),0);
 }
 oval(x,y,r-1,r-1,p[1]);oval(x-1,y-1,r-1,r-2,p[2]);
 for(let i=0;i<r*2;i++){
  const u=rand(2*r-3)-r+1,v=rand(2*r-3)-r+1;
  if(u*u+v*v>r*r*.7)continue;
  const k=clamp(Math.floor(2.6-(u*.6+v*1.45)/r)+rand(2),1,4);
  oval(x+u,y+v,rand(3)+1,rand(2)+1,p[k]);
  if(rand(3))rect(x+u-1,y+v-1,2,1,p[k+1]);
 }
 for(let i=0;i<r;i++){
  const u=rand(r+1)-r*.65,v=rand(r)-r*.8;
  if(u*u+v*v<r*r*.7){rect(x+u,y+v,2,1,p[4]);dot(x+u+1,y+v-1,p[5]);}
 }
 if(typeof isSnow==='function'&&isSnow()&&r>=4){
  oval(x,y-Math.ceil(r*.52),Math.max(2,Math.round(r*.72)),Math.max(2,Math.round(r*.34)),'#d6eaf8');
  oval(x-1,y-Math.ceil(r*.6),Math.max(2,Math.round(r*.58)),Math.max(1,Math.round(r*.24)),'#f6fcff');
 }
}
function tree(x,y,n=0,r=9){
 shadow(x,y,Math.round(r*.95),Math.round(r*.36));
 rect(x-2,y-r-2,4,r+3,'#47323d');rect(x-1,y-r,2,r,'#965335');
 rect(x-1,y-r,1,r-1,'#c88146');line(x-1,y-4,x-6,y-10,'#533945',2);
 crown(x,y-r-6,r,n);
}
function pine(x,y,r=9){
 shadow(x,y,r,3);rect(x-2,y-10,4,11,ink);rect(x-1,y-10,2,10,'#995838');
 const p=pick([['#17484a','#1d6957','#28925d','#4abd6e','#92dc67'],['#204856','#227065','#2b9277','#48ba78','#84d87b']]);
 for(let i=0;i<3;i++){
  let a=r-2*i,b=y-5-i*7;
  poly([[x,b-a*2],[x+a,b-2],[x+a-2,b-2],[x+a,b],[x+1,b+3],[x-2,b+1],[x-a,b+1],[x-a+1,b-2],[x-a,b-2]],p[1],p[0]);
  poly([[x,b-a*2+1],[x+2,b-1],[x,b+1],[x-1,b-1],[x-a+1,b]],p[2+i%2]);
  for(let j=0;j<a;j+=2)rect(x-j,b-2*a+2*j+1,2,2,p[3+rand(2)]);
  if(typeof isSnow==='function'&&isSnow()){
   poly([[x,b-a*2+1],[x+Math.ceil(a*.5),b-a+1],[x,b-a+3],[x-Math.ceil(a*.5),b-a+1]],'#f2faff');
   rect(x-Math.ceil(a*.6),b-1,Math.ceil(a*1.2),2,'#d9edf9');
  }
 }
}
function bush(x,y,n=0){
 shadow(x,y,5,2);crown(x,y-3,4,n);
}
function lamp(x,y){
 shadow(x,y,3,1);rect(x-2,y-2,5,3,deep);rect(x-1,y-15,3,14,deep);
 rect(x,y-13,1,11,'#698392');rect(x-2,y-17,5,6,ink);rect(x-1,y-16,3,4,'#ffbe59');
 rect(x-1,y-16,2,3,'#ffffcd');rect(x-3,y-18,7,2,deep);rect(x-1,y-19,3,1,deep)
}
function seat(x,y){
 for(let a=-5;a<=5;a++){
  const b=y+Math.floor(a/2);
  rect(x+a,b-5,1,6,'#774132');rect(x+a,b-4,1,2,'#e58b4e');rect(x+a,b-1,1,1,'#ffbe6b');
  if(Math.abs(a)===4)rect(x+a,b,1,3,ink)
 }
}
function heart(x,y,s=1){
 const a=['.oo.oo.','oroorro','owrrrro','orrrrdo','.orrdo.','..odo..','...o...'];
 a.forEach((l,j)=>[...l].forEach((k,i)=>{if(k!=='.')rect(x+(i-3)*s,y+(j-3)*s,s,s,({o:'#7c324a',r:'#ff5872',d:'#dc3054',w:'#fff2d5'})[k])}));
}
function pavement(){
 plane(-24,-24,48,48,0,'#c0c1b9');
 for(let i=-24;i<=24;i+=8){
  line(...iso(-24,i),...iso(24,i),'#b0b6b0');line(...iso(i,-24),...iso(i,24),'#b5bbb8');
 }
 for(let i=0;i<26;i++)dot(...iso(rand(44)-22,rand(44)-22),'#dbdbcb')
}
function street(mask){streetStyled(mask,'road')}
function streetStyled(mask,style='road'){
 const m=[0,1,2,3].map(i=>!!(mask&(1<<i))),junction=m.filter(Boolean).length>=3;
 const snowy=typeof isSnow==='function'&&isSnow();
 if(style==='future_sidewalk'){
  plane(-24,-24,48,48,0,snowy?'#cce0ec':'#7fbb57');
  const set=[[15,snowy?'#b5cade':'#a0957f'],[13,snowy?'#e3eef6':'#e6dcc4'],[12,snowy?'#d4e3ee':'#d7c29e']];
  for(const [w,c] of set){
   const left=m[2]?-25:-w,top=m[3]?-25:-w;
   plane(left,-w,(m[0]?25:w)-left,2*w,0,c);
   plane(-w,top,2*w,(m[1]?25:w)-top,0,c);
  }
  for(let i=-24;i<=24;i+=8){
   if(m[0]||m[2]){line(...iso(i,-11),...iso(i,11),snowy?'#c4d7e6':'#cfc09e')}
   if(m[1]||m[3]){line(...iso(-11,i),...iso(11,i),snowy?'#c4d7e6':'#cfc09e')}
  }
  for(let i=0;i<18;i++)dot(...iso(rand(22)-11,rand(22)-11),pick(['#efe5ce','#bfa882']));
  for(const [u,v] of [[-12,-12],[12,-12],[-12,12],[12,12]]){
   if((u<0&&m[2])||(u>0&&m[0])||(v<0&&m[3])||(v>0&&m[1]))continue;
   const [bx,by]=iso(u,v);rect(bx-1,by-4,3,4,ink);rect(bx,by-3,1,2,'#f2e6c8');
  }
  return;
 }
 pavement();
 if(style==='future_highway'){
  for(const [w,c] of [[21,'#6d7a88'],[20,'#eef0e4'],[19,'#2f394a'],[17,'#3f4c60']]){
   const left=m[2]?-25:-w,top=m[3]?-25:-w;
   plane(left,-w,(m[0]?25:w)-left,2*w,0,c);
   plane(-w,top,2*w,(m[1]?25:w)-top,0,c);
  }
  for(let i=0;i<42;i++)dot(...iso(rand(32)-16,rand(32)-16),pick(['#4d5a6d','#364253']));
  for(let i=0;i<4;i++){
   if(!m[i])continue;
   const d=i<2?1:-1,uv=(a,b)=>i%2?iso(b,d*a):iso(d*a,b);
   for(const w of [-15,15])line(...uv(17,w),...uv(24,w),'#f5f7ec');
   for(const w of [-8,8])for(const a of [5,15])line(...uv(a,w),...uv(a+5,w),'#e4eef2');
   for(const w of [-1,1])line(...uv(3,w),...uv(24,w),'#ffcf48');
   for(const w of [-15,15])if(m[(i+2)%4])line(...uv(0,w),...uv(17,w),'#f5f7ec');
  }
  return;
 }
 const isAsphalt=style==='future_asphalt_road',isSignal=style==='future_traffic_light';
 const layers=isAsphalt||isSignal?[[16,'#626d7a'],[15,'#ecebe1'],[14,'#36404f'],[13,'#495567']]:[[16,'#75818c'],[15,'#ede8ce'],[14,'#414f68'],[13,'#657286']];
 for(const [w,c] of layers){
  const left=m[2]?-25:-w,top=m[3]?-25:-w;
  plane(left,-w,(m[0]?25:w)-left,2*w,0,c);
  plane(-w,top,2*w,(m[1]?25:w)-top,0,c);
 }
 for(let i=0;i<36;i++)dot(...iso(rand(25)-12,rand(25)-12),isAsphalt||isSignal?pick(['#556173','#3e4a5c']):pick(['#747f8c','#606f81']));
 for(let i=0;i<4;i++){
  if(!m[i])continue;
  const d=i<2?1:-1,uv=(a,b)=>i%2?iso(b,d*a):iso(d*a,b);
  for(const w of [-11,11])line(...uv(14,w),...uv(24,w),isAsphalt||isSignal?'#e4e9ec':'#bac1bd');
  if(junction||isSignal){
   for(let k=-10;k<11;k+=4)poly([uv(15,k),uv(21,k),uv(21,k+2),uv(15,k+2)],'#fff9e2');
  }else if(isAsphalt){
   for(const a of [3,15]){line(...uv(a,-1),...uv(a+6,-1),'#ffd454');line(...uv(a,1),...uv(a+6,1),'#ffd454')}
   for(const w of [-11,11])if(m[(i+2)%4])line(...uv(0,w),...uv(14,w),'#e4e9ec');
  }else{
   for(const a of [3,15])line(...uv(a,0),...uv(a+6,0),'#ffedab');
   for(const w of [-11,11])if(m[(i+2)%4])line(...uv(0,w),...uv(14,w),'#bac1bd');
  }
 }
}
function archBridge(part){
 for(const u of [-17,16]){
  if(u>0)continue;
  box(u,-24,2,48,0,6,'#ffd289','#ac392e','#d34831');
 }
 plane(-16,-25,32,50,0,'#5e697c');for(let k=-24;k<24;k+=12)line(...iso(0,k),...iso(0,k+6),'#fff1b6');
 for(let u of [-17,16]){
  for(let j=-24;j<=24;j++){
   const t=part*48+j+24,h=Math.round(5+16*Math.sin(t*Math.PI/96));
   const [x,y]=iso(u,j);
   rect(x,y-4,1,6,'#8c3543');rect(x,y-4,1,3,'#f2723f');
   if(j%6===0){rect(x,y-h,2,h-3,'#97333b');rect(x,y-h,1,h-4,'#e95035')}
   rect(x,y-h-1,1,4,'#893039');rect(x,y-h,1,2,'#fa5836');dot(x,y-h-1,'#ffb956')
  }
 }
}
function ground(kind,mask){
 const snowy=typeof isSnow==='function'&&isSnow();
 if(kind==='river'||isBridge(kind)){
  plane(-25,-25,50,50,0,snowy?'#2aa1ca':'#2ebada');
  for(let i=0;i<95;i++){
   let [x,y]=iso(rand(44)-22,rand(47)-23);
   rect(x,y,1+rand(6),1,pick(snowy?['#8ce2f0','#49bce0','#35aed4','#bfeff8','#65cbe6']:['#50d6e3','#28acd0','#23afd8','#40c8e0','#41c9e2']));
  }
  if(isBridge(kind))archBridge(mask);return;
 }
 if(isDragRoad(kind)){streetStyled(mask,kind);return}
 plane(-25,-25,50,50,0,pick(snowy?snowGrass:grass));
 for(let j=0;j<78;j++){
  let [x,y]=iso(rand(45)-22,rand(45)-22);
  rect(x,y,rand(3)+1,1,pick(snowy?['#ffffff','#cee4f4','#dfeffa','#c4dcf0']:['#b2e769','#84c752','#98d059','#a9e363']));
  if(!rand(10))tuft(x,y);
 }
 if(kind==='empty'&&!snowy){
  for(let i=0;i<rand(5);i++)flower(...iso(rand(39)-20,rand(39)-20));
 }
 if(['office','flat','cafe','shop','hall','clinic','school','fountain','bundaran_hi','future_flats','future_restaurant','future_bookstore','future_boutique','future_salon','future_garage','future_parking_lot','future_post_office','future_statue'].includes(kind))pavement();
 if(kind==='home')plane(-3,7,10,17,0,snowy?'#dce8f2':'#e8d4aa',snowy?'#aec4d6':'#b8aa84');
 if(['future_garden_home','future_boarding_house'].includes(kind))plane(-10,4,20,20,0,snowy?'#dce8f2':'#e5d6b1',snowy?'#aec4d6':'#bda983');
 if(['park','love','xmas_tree','future_flower_garden','future_gazebo'].includes(kind)){
  plane(-24,-4,48,8,0,snowy?'#e3eff8':'#f8dfac',snowy?'#b5cce0':'#d2b681');
  plane(-4,-24,8,48,0,snowy?'#e3eff8':'#f8dfac',snowy?'#b5cce0':'#d2b681')
 }
}
function bank(far,natural=false){
 const snowy=typeof isSnow==='function'&&isSnow();
 for(let j=-24;j<=24;j++){
  const [x,y]=iso(j,far?24:-24),d=far?1:-1;
  if(natural){
   const h=hash(j,far?5:4);
   rect(x,y-2,1,4,snowy?(far?'#b8d3e6':'#e6f4fc'):(far?'#5f9b4f':'#74c859'));
   rect(x,y+(far?2:-6),1,4,snowy?'#88e0f0':'#5bdedb');
   dot(x,y+4*d+h%2,snowy?'#e3faff':'#abf8dc');
   if(h%5===0)tuft(x,y-d*4);
   continue;
  }
  rect(x,y-2,1,5,snowy?'#89b0c7':'#56967e');rect(x,y+(far?3:-7),1,4,snowy?'#8ae2f2':'#5ddedb');dot(x,y+rand(4)*d+4*d,'#acfae2');
  rect(x,y-2,1,3,pick(['#808783','#697885','#86938e']));rect(x,y-3,1,2,snowy?'#f0f9ff':'#e4d6aa');
  if(j%5===0)rect(x,y-3,1,3,'#637174');
 }
}

