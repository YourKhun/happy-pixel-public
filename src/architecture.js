'use strict';
const roofs=[
 ['#ff9c61','#f05e42','#bb3b3b','#803040'],
 ['#77d9db','#3799b5','#3b638d','#37446b'],
 ['#ffd261','#f7943d','#d35631','#8a3340'],
 ['#9cda9b','#32a789','#217980','#384963'],
 ['#ffaeb2','#f26485','#b8476a','#753658']
];
const wallColors=[
 ['#fff2cf','#da9978'],['#fff3de','#d8ab92'],['#ffdd89','#cf8264'],['#ffd2b4','#cb8372'],
 ['#bde8dc','#6ea6b1'],['#ffd6dc','#ca9196']
];
// A facade in local coordinates. f=0 is the sunny face, f=1 is in shade.
function facade(f,a,b,horizontal,z,w,h,c){
 for(let j=0;j<w;j++){
  const [x,y]=f?iso(b,a+j,z):iso(a+j,b,z);
  rect(x,y-h+1,1,h,c);
 }
}
function pane(f,a,b,z,w,h,style=0){
 const draw=(i,j,v,k,c)=>facade(f,a+i,b,0,z+j,v,k,c);
 draw(0,-1,w,1,f?'#776579':'#c38b75');
 draw(0,0,w,h,deep);
 draw(1,1,w-2,h-2,f?'#326183':'#377b9d');
 draw(1,1,w-2,Math.ceil((h-2)*.5),f?'#4f91ac':'#7dc7d0');
 draw(1,1,1,h-3,f?'#5f9fb1':'#b8ede0');
 if(w>=5){
  draw(w-2,h-3,1,1,'#e2f5ec');draw(w-3,h-4,1,1,'#9bd7e0');
 }
 if(style===1||w>=8)draw(Math.floor(w/2),0,1,h,deep);
 if(style===2)draw(0,h-3,w,1,deep);
 if(style!==3)draw(-1,-1,w+2,1,f?'#cbb6a8':'#fff9df');
}
function door(a,b,z,w,h){
 facade(0,a-1,b,0,z,w+2,h+1,'#85463e');
 pane(0,a,b,z,w,h,2);
 let [x,y]=iso(a+w-2,b,z+4);rect(x,y,1,2,'#ffca4c');
}
function ridgeRoof(u,v,w,d,z,h,n){
 const [light,mid,shade,dark]=roofs[n],r=w/2;
 poly([iso(u,v+d,z),iso(u+r,v+d,z+h),iso(u+w,v+d,z)],'#fff3ce',ink);
 poly([iso(u,v,z),iso(u+r,v,z+h),iso(u+r,v+d,z+h),iso(u,v+d,z)],mid,ink);
 poly([iso(u+r,v,z+h),iso(u+w,v,z),iso(u+w,v+d,z),iso(u+r,v+d,z+h)],shade,ink);
 for(let i=1;i<r;i++){
  const H=z+Math.round(h*i/r);
  if(i%3===0){
   line(...iso(u+i,v+1,H),...iso(u+i,v+d-1,H),shade);
   line(...iso(u+w-i,v+1,H),...iso(u+w-i,v+d-1,H),dark);
  }
  for(let a=0;a<2;a++){
   let k=rand(d-4)+2;
   line(...iso(u+i,v+k,H),...iso(u+i,v+k+rand(3),H),i%3===0?mid:light);
   dot(...iso(u+w-i,v+k,H),i%3===0?shade:mid)
  }
 }
 const p=iso(u+r,v+d,z+h),q=iso(u+r,v,z+h);
 if(typeof isSnow==='function'&&isSnow()){
  const sr=Math.max(2,Math.round(r*.58)),sh=Math.round(h*(r-sr)/r);
  poly([iso(u+r-sr,v,z+sh),iso(u+r,v,z+h),iso(u+r,v+d,z+h),iso(u+r-sr,v+d,z+sh)],'#f5fcff');
  poly([iso(u+r,v,z+h),iso(u+r+sr,v,z+sh),iso(u+r+sr,v+d,z+sh),iso(u+r,v+d,z+h)],'#d6e9f7');
  line(...q,...p,'#b6cfe3',3);line(...q,...p,'#ffffff',2);
 }else{
  line(...q,...p,ink,3);line(...q,...p,light,2);
 }
 for(let i=0;i<2;i++){
  const s=iso(u+w*i,v+d,z);
  line(...s,...p,ink,3);line(...s,...p,mid,2);line(...s,...p,light)
 }
 if(h>8){
  const [x,y]=iso(u+r,v+d,z+4);oval(x,y,2,2,dark);oval(x,y,1,1,'#73cbd5');
 }
}
function hip(u,v,w,d,z,hh,t,n){
 const [light,mid,shade,dark]=roofs[n];
 const a=iso(u,v+d,z),b=iso(u+w,v+d,z),c=iso(u+w,v,z);
 const A=iso(u+t,v+d-t,z+hh),B=iso(u+w-t,v+d-t,z+hh),C=iso(u+w-t,v+t,z+hh);
 poly([a,b,B,A],mid,ink);poly([b,c,C,B],shade,ink);
 for(let i=2;i<hh;i+=2){
  let l=Math.round(i*t/hh);
  line(...iso(u+l,v+d-l,z+i),...iso(u+w-l,v+d-l,z+i),shade);
  line(...iso(u+w-l,v+d-l,z+i),...iso(u+w-l,v+l,z+i),dark)
 }
 line(...a,...A,light);line(...b,...B,light);line(...c,...C,mid);
 if(typeof isSnow==='function'&&isSnow()){
  plane(u+t-1,v+t-1,w-2*t+2,d-2*t+2,z+hh,'#f5fcff','#b4cde2');
  line(...a,...A,'#ffffff');line(...b,...B,'#d9ebf8');
 }else plane(u+t,v+t,w-2*t,d-2*t,z+hh,light,ink)
}
function chimney(u,v,z){
 box(u,v,4,4,z,8,'#ffd5a9','#dc7156','#973e3c');box(u-1,v-1,6,6,z+7,2,'#ffca84','#cc5341','#b64540');
 plane(u,v,3,3,z+9,ink)
}
function house(l,x,y){
 const n=({ "3,0":1,"3,-2":3,"4,1":2,"0,3":1,"1,-2":4,"1,-3":0,"-3,1":3,"3,3":4,"-2,3":0 })[key(x,y)]??pick([0,0,1,1,2,3,4]),[sun,dark]=pick(wallColors);
 const H=l*12+3;
 shadow(-1,0,30,12);
 box(-16,-16,28,26,0,3,'#e0cbad','#ad8072','#7d6476');
 box(-16,-16,28,26,3,H,'#fff0d2',sun,dark);
 for(let i=0;i<l;i++){
  const h=3+i*12;
  pane(0,-13,10,h+3,6,7);pane(0,4,10,h+3,6,7);
  for(let j=-13;j<6;j+=8)pane(1,j,12,h+3,5,7);
  if(i)pane(0,-5,10,h+3,6,7);
  facade(1,-15,12,0,h+11,25,2,'#925a58');
 }
 door(-5,10,2,6,11);box(-6,11,9,4,0,2,'#ffeacc','#d1a58d','#ba8572');
 box(-17,-17,30,28,H+2,2,'#f8e9c9','#fff1d3','#c6a18c');
 ridgeRoof(-18,-18,32,30,H+5,11,n);
 if(rand(3))chimney(4,-10,H+9);
 hip(-8,11,12,5,14,3,2,n);
 bush(...iso(-12,13));bush(...iso(8,14));
 for(let i=0;i<5;i++)flower(...iso(6+i*2,18));
 for(let i=-20;i<20;i++){
  if(i>-7&&i<5)continue;
  let [x,y]=iso(i,21);rect(x,y-3,1,2,'#b58b65');dot(x,y-3,'#fff6d6');
  if(i%4===0){rect(x,y-4,2,5,'#c6a682');rect(x,y-5,1,5,'#fffade')}
 }
}
function cup(x,y){
 rect(x+3,y-8,7,6,ink);rect(x+5,y-7,4,4,'#ffdfbe');
 oval(x,y,9,3,ink);oval(x,y-1,8,2,'#fff2ca');
 rect(x-6,y-9,13,9,ink);rect(x-5,y-9,11,8,'#f3bd91');rect(x-5,y-8,8,7,'#fffbda');
 oval(x,y-9,7,3,ink);oval(x,y-9,6,2,'#fff3cd');oval(x,y-9,5,1,'#873e32');rect(x-3,y-10,4,1,'#b86739')
}
function storeBuilding(t,l){
 const cafe=t==='cafe',H=15+12*l,n=cafe?3:0;
 const [sun,dark]=cafe?['#ffce81','#c9795c']:['#ffd9af','#d98774'];
 shadow(0,0,35,13);box(-16,-16,32,30,0,H,'#e7d7b6',sun,dark);
 for(let i=0;i<l;i++){
  for(let a=-13;a<14;a+=10){
   pane(0,a,14,17+i*12,6,7,1);pane(1,a,16,17+i*12,6,7,1);
   if(i===0)pane(1,a,16,4,6,8)
  }
  for(let f=0;f<2;f++)facade(f,-15,f?16:14,0,14+i*12,30,2,f?'#bb7e68':'#fffade');
 }
 door(-3,14,0,7,12);pane(0,-14,14,3,9,9,1);pane(0,6,14,3,9,9,1);
 box(-17,-17,34,32,H-1,2,'#ffe7ac','#fff1cf','#c6a796');
 hip(-18,-18,36,34,H+2,7,6,n);
 for(let j=-16;j<16;j++){
  let col=(j+16)%8<4?roofs[n]:['#fffadf','#fff5d2','#edbe85','#c4866c'];
  const [x,y]=iso(j,20,11);
  rect(x,y,1,4,ink);rect(x,y,1,3,col[2]);line(...iso(j,14,15),x,y,col[1],2);
  line(...iso(j,14,15),...iso(j,15,14),col[0]);dot(x,y+1,col[1]);
 }
 if(cafe)cup(-4,-H-9);
 else{
  oval(-4,-H-14,10,5,ink);oval(-4,-H-14,9,4,'#d47027');oval(-5,-H-15,8,3,'#ffbd45');
  for(let j=-9;j<=2;j+=4)line(j,-H-17,j+2,-H-14,'#fff0a5',2);
 }
 bush(...iso(13,19),1);bush(...iso(-13,19),0)
}
function ac(u,v,z){
 box(u,v,7,5,z,4,'#eae7cf','#afbab8','#798999',deep);plane(u+1,v+1,5,3,z+4,'#819199');
 for(let i=0;i<3;i++)facade(0,u+1,v+5,0,z+i+1,5,1,i===1?'#acbebd':'#5d7283')
}
function block(t,l){
 const tall=t==='office',clinic=t==='clinic',school=t==='school';
 const n=clinic?2:school?2:tall?5+rand(3):3+rand(2);
 const floors=n+(l-1)*(tall?2:1);
 const [sun,dark]=tall?pick([['#b5ebee','#6299b6'],['#aadcd9','#4e95a1'],['#f7e6c3','#b1947b']]):
  clinic?['#fff8eb','#cbcad0']:school?['#ffc88a','#bc7056']:pick([['#ff9b74','#ae5961'],['#fff0b6','#de9967'],['#ffba9a','#c37666']]);
 const size=tall?14:17,h=floors*11+5;
 shadow(0,0,36,14);box(-18,-18,36,36,0,3,'#e3dbc5','#868893','#536577');
 box(-size,-size,2*size,2*size,3,h-3,'#9aabb3',sun,dark);
 for(let f=0;f<=1;f++){
  const strip=(z,w,c)=>facade(f,-size+1,size,0,z,size*2-1,w,c);
  for(let i=0;i<floors;i++){
   const z=4+i*11;
   if(tall){
    strip(z,9,f?'#334963':'#375980');strip(z+2,6,f?'#397c9a':'#54adc8');
    strip(z+1,3,f?'#448eaa':'#80d0de');
    for(let a=-size+2;a<size;a+=5){
     facade(f,a,size,0,z+1,1,8,f?'#304765':'#286483');
     if(rand(4)===1)facade(f,a+1,size,0,z+2,3,5,f?'#315270':'#4286af');
    }
    for(let a=-size+1;a<size;a+=12)facade(f,a,size,0,z,2,10,f?dark:sun);
   }else{
    for(let a=-size+3;a<size-4;a+=8)pane(f,a,size,z+1,5,7,0);
    strip(z+9,1,f?'#89666a':'#c27a5a');
    strip(z+10,1,f?'#e0b498':'#ffe8bb');
   }
  }
 }
 door(-5,size,1,10,11);box(-7,size,14,4,11,2,clinic?'#fa4b64':'#f8d689','#fffaee','#bc956d');
 box(-size-1,-size-1,size*2+2,size*2+2,h-1,3,'#ffedca','#fff4d8','#d5b19b');
 if(school){
  hip(-19,-19,38,38,h+3,10,10,1);
  box(-6,-5,12,10,h+11,7,'#ffc861','#ffe7ad','#dc9170');
  hip(-7,-6,14,12,h+18,5,5,1);
 }else{
  plane(-size+1,-size+1,size*2-2,size*2-2,h+2,(typeof isSnow==='function'&&isSnow())?'#eaf5fd':'#9fabb6',rim);
  if(tall){
   box(-9,-9,18,18,h+2,8,'#c5d2ce',sun,dark);
   for(let f=0;f<2;f++)facade(f,-8,9,0,h+4,17,4,f?'#326280':'#36869f');
   ac(-6,-3,h+10);
   rect(3,-h-25,2,16,deep);rect(3,-h-25,1,14,'#eae7df');rect(3,-h-27,2,3,'#ec4143');
  }else{
   ac(-10,-9,h+2);ac(-10,-1,h+2);ac(2,-10,h+2);
   if(!clinic)for(let z=19;z<h;z+=11){
    box(-14,17,14,3,z-3,2,'#faddac','#ffe4c2','#a86557');
    for(let i=-14;i<=0;i+=2)facade(0,i,20,0,z-1,1,3,deep);
    facade(0,-14,20,0,z+2,15,1,ink)
   }
  }
 }
 if(clinic){
  let x=-14,y=-h-1;
  oval(x,y,9,9,ink);oval(x,y,8,8,'#fffbed');rect(x-2,y-6,5,13,'#f34056');rect(x-6,y-2,13,5,'#f34056');
 }
 bush(-28,2);bush(21,8,1)
}
function hall(l){
 shadow(0,1,39,17);
 box(-20,-19,38,37,0,4,'#e8dbc4','#bca695','#857580');
 box(-18,-16,34,30,4,26,'#fff3cb','#ffecbd','#d1916c');
 for(let f=0;f<=1;f++)for(let a=-14;a<13;a+=8){
  pane(f,a,f?16:14,8,5,10,1);pane(f,a,f?16:14,21,5,6)
 }
 door(-5,14,4,9,14);
 for(let j=0;j<4;j++)box(-12,19-j*2,24,2,0,1+j,'#fff0d1','#ce9e71','#a27460');
 for(let a=-16;a<=15;a+=10){
  box(a,15,3,3,4,15,'#fff1d1','#ffface','#e5b991','#86564d');
  box(a-1,14,5,5,18,2,'#ffe5a3','#fff7da','#bf8756','#9b6048')
 }
 box(-18,14,36,6,20,2,'#fff3c5','#ffe2ac','#d59267');
 poly([iso(-18,20,22),iso(18,20,22),iso(0,20,32)],'#fff2b9',ink);
 for(let a of [-18,18])line(...iso(a,20,22),...iso(0,20,32),'#bd5341',2);
 oval(-20,-16,2,2,'#f3ac33');
 box(-20,-18,38,34,29,3,'#fff1b5','#ffdb91','#d58855');
 hip(-21,-19,40,36,32,10,9,0);
 box(-10,-10,18,18,40,17,'#ffc783','#ffebaf','#d58054');
 for(let a=-8;a<=4;a+=5)pane(1,a,8,45,3,9);
 box(-11,-11,20,20,56,3,'#fb8c46','#fff9ce','#dda26b');
 hip(-12,-12,22,22,59,10,9,0);
 const x=-9,y=-50;
 oval(x,y,8,8,ink);oval(x,y,7,7,'#bd6535');oval(x,y,6,6,'#fff6d1');
 for(let a=0;a<4;a++)dot(x+Math.sin(a*1.57)*5,y+Math.cos(a*1.57)*5,ink);
 rect(x,y-4,1,5,ink);line(x,y,x+3,y-2,ink);rect(x-1,y-1,2,2,ink);
 rect(-1,-85,2,15,ink);rect(-1,-87,2,3,'#ffd734');
 for(let a=0;a<12;a++){
  const yy=Math.round(Math.sin(a*.5));
  rect(a+1,-84+yy,1,9,'#aa3841');rect(a+1,-84+yy,1,4,'#ff354d');rect(a+1,-80+yy,1,4,'#fffced')
 }
}
function flagPole(x,y,h=18){
 rect(x,y-h,2,h,ink);rect(x,y-h-2,2,3,'#ffd734');
 for(let a=0;a<12;a++){
  const yy=Math.round(Math.sin(a*.5));
  rect(x+2+a,y-h+1+yy,1,9,'#aa3841');rect(x+2+a,y-h+1+yy,1,4,'#ff354d');rect(x+2+a,y-h+5+yy,1,4,'#fffced');
 }
}
function clockFace(x,y,r=7){
 oval(x,y,r+1,r+1,ink);oval(x,y,r,r,'#bd6535');oval(x,y,r-1,r-1,'#fff6d1');
 for(let a=0;a<4;a++)dot(x+Math.round(Math.sin(a*1.57)*(r-2)),y+Math.round(Math.cos(a*1.57)*(r-2)),ink);
 rect(x,y-r+3,1,r-2,ink);line(x,y,x+Math.max(2,r-4),y-2,ink);rect(x-1,y-1,2,2,ink);
}
function hall2x2(tier=1){
 const snowy=typeof isSnow==='function'&&isSnow();
 const gold=tier>=4;
 // 2x2 paved civic plaza
 plane(-45,-45,90,90,0,snowy?'#dce7ef':'#dcd5c0','#8c7f72');
 plane(-41,-41,82,82,0,snowy?'#edf5fb':'#ebe3cc','#c4b59c');
 if(tier>=3){tree(...iso(-40,-34),3,8);tree(...iso(38,-34),1,8)}
 shadow(0,2,56,24);
 // Raised marble/stone plinth
 box(-38,-34,76,62,0,4,'#f0e4cc','#c6b099','#8f7b80');
 // Front grand staircase
 for(let j=0;j<4;j++)box(-15,34-j*2,30,2,0,1+j,'#fff4d8','#d6ab80','#a57966');
 if(gold){
  plane(-8,28,16,14,0,'#da3f4a','#8d2834');
  plane(-5,28,10,14,0,'#f65a5e');
 }
 // Side wings for Tier 2+
 if(tier>=2){
  const wh=tier>=4?26:20;
  box(-38,-18,14,34,4,wh,'#fff2cc','#ffe8b4','#cfa07a');
  box(24,-18,14,34,4,wh,'#fff2cc','#ffe8b4','#cfa07a');
  for(const wx of [-35,27])for(let f=0;f<2;f++){
   if(f&&tier<4)continue;
   pane(0,wx,16,7+f*11,7,7,1);
  }
  pane(1,-10,38,7,7,8,1);pane(1,2,38,7,7,8,1);
  hip(-39,-19,16,36,4+wh,7,5,gold?2:0);
  hip(23,-19,16,36,4+wh,7,5,gold?2:0);
 }
 // Main civic hall body
 const bw=tier===1?54:56,bd=tier===1?42:46,bh=tier===1?24:tier===2?34:tier===3?38:42;
 const u0=-bw/2,v0=-bd/2-4;
 box(u0,v0,bw,bd,4,bh,'#fff5d1','#ffefc0','#d4936d');
 const floors=tier===1?1:2;
 for(let fl=0;fl<floors;fl++){
  const z=8+fl*14;
  for(let a=u0+5;a<u0+bw-8;a+=11){
   if(fl===0&&a>-10&&a<8)continue;
   pane(0,a,v0+bd,z,6,9,1);
  }
  for(let a=v0+6;a<v0+bd-8;a+=11)pane(1,a,u0+bw,z,6,9,1);
  if(fl>0)for(let f=0;f<2;f++)facade(f,u0+1,f?u0+bw:v0+bd,0,z-2,f?bd-2:bw-2,2,gold?'#ffd659':(f?'#bc876a':'#fff7da'));
 }
 // Grand portico entrance & columns
 door(-6,v0+bd,4,12,15);
 const cols=tier===1?[-22,-10,8,20]:[-24,-12,10,22];
 const colH=tier===1?16:22;
 for(const a of cols){
  box(a,v0+bd+1,3,3,4,colH,'#fff3d2','#fffce0','#e2b68f','#86564d');
  box(a-1,v0+bd,5,5,4+colH-1,2,gold?'#ffd961':'#ffe7a8','#fff9df','#c58c59','#86564d');
 }
 box(u0+2,v0+bd,bw-4,6,4+colH+1,2,gold?'#ffd95e':'#fff3c5','#ffe4ae','#d49166');
 poly([iso(u0+2,v0+bd+6,4+colH+3),iso(u0+bw-2,v0+bd+6,4+colH+3),iso(0,v0+bd+6,4+colH+14)],gold?'#fff4ba':'#fff1ba',ink);
 for(const a of [u0+2,u0+bw-2])line(...iso(a,v0+bd+6,4+colH+3),...iso(0,v0+bd+6,4+colH+14),gold?'#d98d26':'#bd5341',2);
 const [px,py]=iso(0,v0+bd+6,4+colH+8);
 oval(px,py,3,3,gold?'#e39724':'#c7633e');oval(px,py,2,2,'#ffe46b');
 // Cornice & main hip roof
 box(u0-2,v0-2,bw+4,bd+4,4+bh-1,3,gold?'#ffd95c':'#fff1b8','#ffde96','#d38956');
 hip(u0-3,v0-3,bw+6,bd+6,4+bh+2,11,10,gold?2:0);
 // Roof centerpiece evolves per tier
 const roofTop=4+bh+13;
 if(tier===1){
  box(-8,-10,16,16,roofTop-2,10,'#ffd889','#fff1be','#d48758');
  hip(-9,-11,18,18,roofTop+8,6,6,0);
  const [fx,fy]=iso(0,-2,roofTop+14);
  flagPole(fx-1,fy,17);
 }else if(tier===2){
  box(-11,-13,22,20,roofTop-2,14,'#ffd584','#ffefba','#d48556');
  pane(0,-4,7,roofTop+2,7,8,1);
  box(-12,-14,24,22,roofTop+12,2,'#f9994a','#fff8cf','#d89d65');
  hip(-13,-15,26,24,roofTop+14,8,8,0);
  const [fx,fy]=iso(0,-3,roofTop+22);
  flagPole(fx-1,fy,18);
 }else if(tier===3){
  // Clock tower
  box(-12,-14,24,22,roofTop-3,26,'#ffcf82','#ffefba','#d48254');
  for(let a=-8;a<=4;a+=6)pane(1,a,8,roofTop+3,4,10);
  box(-13,-15,26,24,roofTop+23,3,'#fb8f47','#fff9d0','#dda26b');
  hip(-14,-16,28,26,roofTop+26,11,10,0);
  const [cx,cy]=iso(-1,8,roofTop+11);
  clockFace(cx,cy,7);
  const [fx,fy]=iso(0,-3,roofTop+37);
  flagPole(fx-1,fy,18);
 }else{
  // Tier 4 golden palace dome & clock tower
  box(-14,-16,28,26,roofTop-3,28,'#ffd873','#fff3c2','#d68a52');
  for(let a=-10;a<=6;a+=7)pane(1,a,10,roofTop+3,5,11);
  box(-15,-17,30,28,roofTop+25,3,'#ffd44d','#fff9d0','#cf8b36');
  const [dx,dy]=iso(0,-3,roofTop+28);
  oval(dx,dy-3,16,11,ink);oval(dx,dy-4,15,10,'#d48324');oval(dx-1,dy-5,13,8,'#ffcb3d');oval(dx-3,dy-7,8,5,'#fff49e');
  const [cx,cy]=iso(-1,10,roofTop+13);
  clockFace(cx,cy,8);
  flagPole(dx-1,dy-14,20);
 }
 // Front civic landscaping
 lamp(...iso(-33,34));lamp(...iso(33,34));
 bush(...iso(-38,24),0);bush(...iso(38,24),tier>=3?3:1);
 seat(...iso(-24,38));seat(...iso(22,38));
}
function block2x2(t,l){
 const snowy=typeof isSnow==='function'&&isSnow();
 const tall=t==='office',clinic=t==='clinic',school=t==='school';
 plane(-45,-45,90,90,0,snowy?'#dce7ef':'#d4d2c6','#99978c');
 if(school){
  // Courtyard + U-shaped school + Merah-Putih flagpole
  plane(-38,-36,76,74,0,snowy?'#e6f2fa':'#e8ddbe','#b6a481');
  shadow(0,2,54,22);
  const bh=24+(l-1)*9;
  // Back main wing + two side wings
  box(-36,-34,72,26,2,bh,'#ffe2b0','#ffcf8f','#c4795c');
  box(-36,-10,22,36,2,bh-4,'#ffe2b0','#ffcf8f','#c4795c');
  box(14,-10,22,36,2,bh-4,'#ffe2b0','#ffcf8f','#c4795c');
  for(let fl=0;fl<l+1;fl++){
   const z=6+fl*10;
   for(let a=-31;a<30;a+=10)pane(0,a,-8,z,6,6,1);
   pane(0,-32,26,z,6,6,1);pane(0,-22,26,z,6,6,1);
   pane(0,18,26,z,6,6,1);pane(0,28,26,z,6,6,1);
   for(let a=-28;a<20;a+=10)pane(1,a,36,z,5,6,1);
  }
  door(-5,-8,2,10,12);
  hip(-38,-36,76,30,2+bh,10,9,1);
  hip(-38,-10,26,38,bh-2,8,7,1);
  hip(12,-10,26,38,bh-2,8,7,1);
  // Central bell cupola
  box(-8,-26,16,14,10+bh,9,'#ffc965','#ffe9b0','#dc9170');
  hip(-9,-27,18,16,19+bh,6,6,1);
  // Schoolyard flagpole
  const [fx,fy]=iso(0,16,0);
  oval(fx,fy+1,6,3,'#9e9a8d');flagPole(fx-1,fy,24);
  tree(...iso(-36,36),3,8);bush(...iso(36,36),0);
  return;
 }
 if(clinic){
  shadow(0,2,54,22);
  const bh=24+(l-1)*10;
  // Driveway & main hospital-clinic body
  plane(-40,12,80,26,0,snowy?'#cddce8':'#9fa7af','#747f89');
  box(-34,-30,68,46,2,bh,'#e8eef2','#fff9ee','#cccbd2');
  for(let fl=0;fl<l+1;fl++){
   const z=6+fl*10;
   for(let a=-29;a<28;a+=11){
    if(fl===0&&a>-10&&a<8)continue;
    pane(0,a,16,z,7,6,0);
   }
   for(let a=-25;a<12;a+=11)pane(1,a,34,z,6,6,0);
  }
  door(-6,16,2,12,12);
  box(-12,16,24,8,13,3,'#fa4b64','#fffdf5','#c9c3c4');
  // Roof with turquoise trim & HVAC
  box(-36,-32,72,50,2+bh-1,3,'#79dce3','#a6edf0','#569eb2');
  plane(-33,-29,66,44,2+bh+2,snowy?'#eaf5fd':'#a7b7c2',rim);
  ac(-24,-20,2+bh+2);ac(10,-20,2+bh+2);
  // Bold red-cross emblem above roof
  const [cx,cy]=iso(-18,16,2+bh+6);
  oval(cx,cy,10,10,ink);oval(cx,cy,9,9,'#fffbed');
  rect(cx-2,cy-7,5,15,'#f34056');rect(cx-7,cy-2,15,5,'#f34056');
  // Mini ambulance in driveway
  box(12,24,18,9,2,7,'#fffcf2','#fff9eb','#d2d4dc',deep);
  facade(0,13,33,0,4,16,2,'#f24658');facade(1,25,30,0,5,7,3,'#67c7e8');
  rect(...iso(20,28,11),3,2,'#49c2ff');
  tree(...iso(-36,34),1,8);bush(...iso(-26,38),0);
  return;
 }
 if(tall){
  // Modern 2x2 glass office headquarters
  const [sun,dark]=pick([['#b5ebee','#6299b6'],['#aadcd9','#4e95a1'],['#f5e4c2','#b0947b']]);
  const floors=4+l*2,h=floors*9+14;
  shadow(0,2,54,23);
  // Wide ground podium
  box(-36,-34,72,66,0,13,'#d7ddd8','#f5ecda','#a7a4a1');
  door(-7,32,1,14,11);
  for(let a=-30;a<26;a+=14)if(Math.abs(a)>9)pane(0,a,32,2,9,8,1);
  // Side wing
  box(-34,-26,18,46,13,Math.round(h*.55),'#9fb0b8',sun,dark);
  // Main glass tower
  box(-18,-28,48,50,13,h,'#a3b7be',sun,dark);
  for(let f=0;f<=1;f++){
   for(let i=0;i<floors;i++){
    const z=15+i*9;
    facade(f,-16,f?30:22,0,z,f?46:44,7,f?'#324a64':'#385d85');
    facade(f,-16,f?30:22,0,z+2,f?46:44,4,f?'#3f82a0':'#57b2cc');
    facade(f,-16,f?30:22,0,z+1,f?46:44,2,f?'#5398b2':'#89d6e4');
    for(let a=-14;a<(f?20:28);a+=8)facade(f,a,f?30:22,0,z,2,8,f?dark:sun);
   }
  }
  box(-19,-29,50,52,13+h-1,3,'#e8efe8','#f5f8f2','#93a6b0');
  plane(-16,-26,44,46,13+h+2,snowy?'#eaf5fd':'#8da1ae',rim);
  box(-8,-14,22,22,13+h+2,9,'#cad5d1',sun,dark);
  ac(-4,-8,13+h+11);
  const [ax,ay]=iso(6,-4,13+h+11);
  rect(ax,ay-22,2,22,deep);rect(ax,ay-22,1,20,'#eae7df');rect(ax,ay-24,2,3,'#ec4143');
  tree(...iso(-38,34),0,8);tree(...iso(36,34),2,8);
  return;
 }
 // 2x2 cozy apartment complex (flat)
 const [sun,dark]=pick([['#ff9d76','#b15a62'],['#fff0b8','#df9b68'],['#ffbc9c','#c57867']]);
 const floors=3+l,h=floors*10+6;
 shadow(0,2,54,23);
 box(-36,-34,72,64,0,4,'#e4dcc6','#909199','#5d6c7d');
 // Twin connected blocks with courtyard recess
 box(-34,-32,68,36,4,h,'#a7b3ba',sun,dark);
 box(-34,4,30,24,4,h-10,'#a7b3ba',sun,dark);
 box(8,4,26,24,4,h-10,'#a7b3ba',sun,dark);
 for(let i=0;i<floors;i++){
  const z=6+i*10;
  for(let a=-30;a<30;a+=10)pane(0,a,4,z,6,6,0);
  if(i<floors-1){
   pane(0,-28,28,z,6,6,0);pane(0,-16,28,z,6,6,0);
   pane(0,13,28,z,6,6,0);pane(0,24,28,z,6,6,0);
  }
  for(let a=-28;a<22;a+=10)pane(1,a,34,z,5,6,0);
  // Cozy balconies
  if(i>0&&i<floors-1){
   box(-26,28,16,3,z-1,2,'#faddac','#ffe4c2','#a86557');
   box(13,28,16,3,z-1,2,'#faddac','#ffe4c2','#a86557');
  }
 }
 door(-4,4,4,10,11);
 box(-35,-33,70,38,4+h-1,3,'#ffedca','#fff4d8','#d5b19b');
 plane(-32,-30,64,32,4+h+2,snowy?'#eaf5fd':'#9fabb6',rim);
 plane(-32,6,26,20,4+h-10,snowy?'#eaf5fd':'#9fabb6',rim);
 plane(10,6,22,20,4+h-10,snowy?'#eaf5fd':'#9fabb6',rim);
 ac(-22,-22,4+h+2);ac(12,-22,4+h+2);
 tree(...iso(0,22),3,8);seat(...iso(-4,34));bush(...iso(35,34),1);
}

