'use strict';
// Shared isometric pieces for the new shops and civic lots.
function awning(u,v,width,height,colors){
 for(let i=0;i<width;i++){
  const color=colors[Math.floor(i/4)%colors.length];
  const [x,y]=iso(u+i,v+6,height-3);
  line(...iso(u+i,v,height),x,y,color,2);
  rect(x,y,1,4,ink);rect(x,y,1,3,color);
 }
}
function marketBooth(u,v,shade){
 box(u,v,23,12,1,7,'#ffd995','#d3854e','#ad5544');
 for(const x of [u+1,u+20])box(x,v,2,2,7,13,'#ffeca3','#9a594a','#703d45');
 for(let i=0;i<6;i++){
  const [x,y]=iso(u+3+i*3,v+7,10);
  oval(x,y,2,2,['#e94d38','#8bad3e','#ffbe34'][i%3]);dot(x-1,y-1,'#fff1a6');
 }
 awning(u-1,v,25,21,[shade,'#fff4cb']);
}
function shopLot(t,l){
 const big=t!=='stall';
 if(big)plane(-44,-44,88,88,0,'#ebd7af','#b0927b');
 if(t==='cafe'){
  storeBuilding('cafe',l);
  for(const [u,v] of [[-23,26],[6,31],[29,7]]){
   const [x,y]=iso(u,v);
   shadow(x,y,9,4);rect(x-1,y-8,3,8,'#76473a');
   oval(x,y-8,8,4,ink);oval(x,y-9,7,3,'#ffe59c');
   oval(x,y-11,2,2,'#e7714a');
   seat(x+9,y+4);
  }
  tree(50,-7,1,10);tree(-53,-8,2,10);return;
 }
 if(t==='stall'){
  shadow(0,2,27,10);
  box(-13,-13,26,19,0,15+l*3,'#fff0ac','#ffe19c','#c68149');
  ridgeRoof(-15,-15,30,22,15+l*3,8,3);
  marketBooth(-11,5,'#ef5e42');bush(22,3,1);return;
 }
 const market=t==='market',h=19+7*l;
 const color=market?'#cf5437':'#209e91';
 shadow(0,0,63,23);
 box(-34,-29,68,41,1,h,'#ffecca','#ffdda4','#c68968');
 for(let face=0;face<2;face++){
  const edge=face?34:12;
  for(let a=-28;a<(face?6:30);a+=12)pane(face,a,edge,4,9,14,1);
  facade(face,-29,edge,0,h-5,face?40:61,4,color);
 }
 door(-5,12,1,10,16);
 if(market){
  for(const u of [-36,0])ridgeRoof(u,-32,36,47,h+1,14,0);
  for(let i=0;i<3;i++)marketBooth(-36+i*25,22,['#359680','#f07545','#eeae2c'][i]);
 }else{
  box(-36,-31,72,45,h,4,'#f0f3db','#28b9a7','#177976');
  box(-36,-31,72,45,h+4,2,'#fff0ab','#ffb729','#ec7c3d');
  ac(7,-17,h+6);awning(-32,13,64,20,['#f5a828','#fff8d3','#39aa95','#fff8d3']);
  for(let a=-25;a<=25;a+=25)plane(a,23,2,16,1,'#fff6df');
  lamp(54,6);bush(-45,9,1);
 }
}
function civicLot(t,l){
 const fire=t==='fire',kids=t==='kinder';
 const theme=fire?0:kids?2:1;
 const [light,mid,dark]=roofs[theme],h=22+l*8;
 plane(-44,-44,88,88,0,kids?'#addb78':'#dcd2b9','#998478');
 shadow(0,1,62,24);
 box(-33,-32,66,49,1,h,light,kids?'#ffec9c':'#fff2cd',kids?'#ed9473':'#d4a180');
 for(let a=-29;a<28;a+=12){
  pane(0,a,17,h-11,8,8,1);
  if(!fire)pane(0,a,17,5,8,10,2);
 }
 for(let a=-28;a<12;a+=12)pane(1,a,33,6,8,13,1);
 facade(0,-33,17,0,18,66,2,mid);
 ridgeRoof(-35,-34,70,53,h+1,14,theme);
 if(fire){
  for(const a of [-30,-9,12]){
   facade(0,a,17,0,1,17,17,dark);
   for(let z=2;z<16;z+=3)facade(0,a+1,17,0,z,15,2,'#fe7562');
   facade(0,a+2,17,0,10,13,3,'#633b43');
   plane(a,19,2,21,1,'#fff5ae');
  }
  box(17,-31,16,17,h,21,'#ffe6ad','#f15a4a','#a13032');
  box(15,-33,20,21,h+21,3,'#ffb890',mid,dark);
  line(...iso(25,-25,h+24),...iso(25,-25,h+38),ink,2);
  oval(...iso(25,-25,h+38),2,2,'#ff4331');
 }else if(kids){
  door(-3,17,1,9,14);
  for(let i=0;i<3;i++)box(-24+8*i,25,7,7,1,6+4*i,'#fff2ad',roofs[i][0],roofs[i][1]);
  for(let i=0;i<5;i++)oval(-17+i*8,-h-5,4,4,roofs[i][1]);
  tree(45,6,1,10);tree(-55,0,2,9);
 }else{
  for(let i=0;i<4;i++)box(-22,20+i*4,44,4,0,4-i,'#fff2d4','#ba8b6b','#97675d');
  door(-6,17,3,12,15);
  for(const a of [-21,-12,10,19])box(a,18,4,5,4,18,'#fffbe4','#fff5c6','#d7a87a');
  ridgeRoof(-23,14,46,11,22,11,1);
  for(const side of [-1,1]){tree(52*side,2,3,10);lamp(31*side,20)}
 }
}
function streetLot(t,l){
 shadow(0,2,31,12);
 if(t==='solar'){
  for(const v of [-15,1]){
   for(let u=-16;u<18;u+=16)box(u,v+4,3,4,0,8,'#e1dacd','#bcbac5','#535168');
   for(let u=-20;u<20;u+=8)for(let j=0;j<3;j++){
    const z=13-j*2+l;
    plane(u,v+j*5,8,5,z,j===0?'#57a4d7':'#3864ad','#263f70');
    line(...iso(u,v+j*5,z),...iso(u+7,v+j*5,z),'#99d3e9');
   }
  }
  bush(-22,6,1);return;
 }
 if(t==='pump'){
  box(-14,-14,28,28,0,5,'#9fccdc','#6c9dba','#45617f');
  for(const dx of [-10,10]){
   rect(dx-4,-21,9,19,ink);rect(dx-3,-21,7,18,'#3894c7');rect(dx-2,-20,2,16,'#a6f2f2');
   oval(dx,-22,5,3,ink);oval(dx,-22,4,2,'#93ddf7');
  }
  box(-8,-8,16,16,3,20+l*3,'#98e9fe','#589ac6','#336e9e');
  oval(0,-23,6,6,ink);oval(0,-23,5,5,'#ffecc4');line(0,-23,2,-26,'#ba4742',2);
  bush(-21,4,2);return;
 }
 if(t==='bus_stop'){
  box(-17,-7,34,3,0,20,'#dfeeca','#80ccda','#3e7698');
  for(const a of [-15,14])box(a,4,2,2,0,20,'#fffacd','#e96738','#9b473e');
  box(-19,-9,38,18,20,3,'#ffdd4a','#ffa345','#d77238');
  seat(-6,6);rect(22,-26,2,29,ink);rect(17,-30,12,12,ink);rect(18,-29,10,10,'#2688bb');
  rect(20,-27,6,5,'#fffcdc');rect(21,-26,4,2,'#36889e');return;
 }
 box(-14,-13,28,25,0,21+4*l,'#deeffe','#fff1d4','#91b3c9');
 door(-10,12,0,7,14);pane(0,1,12,6,9,8);pane(1,-8,14,6,12,9,1);
 hip(-16,-15,32,29,22+4*l,6,4,1);
 oval(-8,-18,5,5,ink);oval(-8,-18,4,4,'#ffd852');
 rect(-9,-21,3,6,'#3464a1');rect(-11,-19,7,2,'#3464a1');
 rect(-6,-34-4*l,6,4,'#ff5248');rect(0,-34-4*l,6,4,'#47b2ff');
}
function neighborhood(t,l,x,y){
 switch(t){
  case 'family':house(Math.min(3,l+1),x,y);tree(25,0,2,9);seat(-18,8);break;
  case 'stall':case 'mart':case 'market':case 'cafe':shopLot(t,l);break;
  case 'kinder':case 'fire':case 'library':civicLot(t,l);break;
  default:streetLot(t,l);
 }
}
