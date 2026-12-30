'use strict';
const MINI_DIGITS={
 '0':['111','101','101','101','111'],'1':['010','110','010','010','111'],
 '2':['111','001','111','100','111'],'3':['111','001','111','001','111'],
 '4':['101','101','111','001','001'],'5':['111','100','111','001','111'],
 '6':['111','100','111','101','111'],'7':['111','001','001','010','010'],
 '8':['111','101','111','101','111'],'9':['111','101','111','001','111']
};
function miniDigits(str,x,y,col){
 const s=String(str);
 for(let i=0;i<s.length;i++){
  const rows=MINI_DIGITS[s[i]];
  if(!rows)continue;
  for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(rows[r][c]==='1')dot(x+i*4+c,y+r,col);
 }
}
function plaza(t,year=2026){
 if(t==='fountain'){
  shadow(0,1,27,13);
  oval(0,0,24,12,ink);oval(0,-1,23,11,'#a17d69');oval(0,-3,24,11,'#fff6dd');
  oval(0,-3,21,10,'#52899d');oval(0,-2,20,9,'#2ccbd5');
  oval(0,-2,15,7,'#70eaf0');oval(0,-2,12,5,'#3ab4d7');
  rect(-2,-16,5,14,'#748398');rect(-1,-14,2,12,'#fff4bf');
  oval(0,-12,9,4,deep);oval(0,-13,9,3,'#ffefbe');oval(0,-14,8,3,'#35becd');
  for(let d of [-1,1]){
   for(let x=0;x<=13;x++){
    const y=Math.round((x-4)**2*.19);
    rect(x*d,-18+y,1,3,'#86f5fc');dot(x*d,-18+y,'#f6ffff');
    if(x>5&&x<10)rect(x*d,-12,1,10-rand(4),'#affbfb')
   }
   rect(13*d-3,-3,7,1,'#d7ffff');rect(13*d-1,-5,2,1,'#ffffff')
  }
  rect(-1,-26,3,12,'#8df8ff');rect(-1,-25,1,10,'#fffde2');
  bush(-33,0);bush(33,0);seat(-14,12);
 }else if(t==='xmas_tree'){
  shadow(0,2,23,10);
  oval(0,1,21,9,'#b7d3e6');oval(0,0,19,8,'#eef8ff');
  // Trunk & wrapped presents at the base
  rect(-4,-11,8,13,ink);rect(-3,-10,6,11,'#8c4d32');rect(-2,-10,2,10,'#ba7245');
  for(const [gx,gy,c1,c2] of [[-12,2,'#f24c58','#ffe375'],[9,3,'#4cb8e8','#ff92b0'],[-4,5,'#64c96b','#ff5b62'],[14,-2,'#ffb538','#ff5565']]){
   rect(gx-4,gy-5,8,6,ink);rect(gx-3,gy-4,6,4,c1);rect(gx-1,gy-4,2,4,c2);rect(gx-3,gy-3,6,1,c2);
  }
  // 4 layered evergreen tiers dusted with snow
  const tiers=[[19,-7,17],[16,-19,16],[12,-30,14],[8,-39,12]];
  for(const [w,y,h] of tiers){
   poly([[0,y-h],[w,y],[w-3,y+2],[0,y+4],[-w+3,y+2],[-w,y]],'#1d6e54','#133f3b');
   poly([[0,y-h+1],[w-3,y-1],[0,y+2],[-w+4,y-1]],'#2b9664');
   poly([[0,y-h+1],[Math.round(w*.45),y-Math.round(h*.45)],[0,y-Math.round(h*.3)],[-Math.round(w*.45),y-Math.round(h*.45)]],'#edf8ff');
   rect(-w+3,y-1,w*2-6,2,'#d5ebf9');
  }
  // Colorful ornaments
  for(const [ox,oy,oc] of [[-10,-9,'#ff4f62'],[9,-10,'#ffd84d'],[0,-14,'#6de0ff'],[-7,-21,'#ffd84d'],[6,-22,'#ff7aa2'],[-2,-28,'#ff4f62'],[4,-32,'#6de0ff'],[-4,-35,'#ffd84d']]){
   oval(ox,oy,2,2,ink);oval(ox,oy,1,1,oc);dot(ox,oy-1,'#fffef0');
  }
  // Golden star topper
  rect(-1,-59,3,9,'#9e5516');rect(-5,-55,11,3,'#9e5516');
  rect(0,-58,1,7,'#ffe45e');rect(-4,-54,9,1,'#ffe45e');rect(-2,-56,5,5,'#ffd23f');dot(0,-54,'#ffffff');
  lamp(-24,4);
  // Keepsake year plaque at the front base
  rect(-10,4,21,9,ink);rect(-9,5,19,7,'#9e5f2c');rect(-9,5,19,6,'#ffe799');rect(-9,11,19,1,'#d4973c');
  miniDigits(year,-7,6,'#592e1a');
 }else{
  tree(0,-9,3,14);tree(-27,0,1,8);bush(25,2);bush(30,-2,3);
  seat(12,8);lamp(-17,5);
  for(let j=0;j<15;j++)flower(...iso(rand(13)+7,rand(10)+8));
  if(t==='love'){rect(-2,-12,5,23,'#ac6c45');heart(0,-14,4)}
 }
}
function utility(t){
 shadow(0,0,18,7);
 if(t==='water'){
  for(let i of [-1,1]){line(i*10,1,i*6,-24,ink,3);line(i*10,0,i*6,-24,'#e4e5dc',2);line(i*9,-3,-i*7,-16,rim)}
  rect(-14,-38,29,19,deep);oval(0,-19,14,6,deep);oval(0,-20,13,5,'#4b7d9d');
  rect(-13,-38,27,19,'#5294b6');rect(-12,-38,17,19,'#8fe1e2');rect(-10,-36,4,16,'#dbffe9');
  oval(0,-31,14,6,ink);oval(0,-33,14,6,'#ffefd7');oval(0,-34,14,5,'#75b9d0');
  oval(0,-38,15,7,deep);oval(0,-39,14,6,'#2694c2');
  poly([[-14,-40],[0,-49],[14,-40],[4,-37],[-8,-37]],'#5cc7ea',deep);
 }else{
  oval(0,0,8,4,rim);rect(-3,-43,7,44,rim);rect(-2,-43,4,44,'#fffcdf');rect(-3,-6,6,4,'#f45b43')
 }
 bush(-19,1);bush(16,4);
}
function wind(x,y,t){
 for(let i=0;i<3;i++){
  let a=t+i*2.0944,pt=(l,w)=>[Math.round(x+l*Math.sin(a)+w*Math.cos(a)),Math.round(y+l*Math.cos(a)-w*Math.sin(a))];
  poly([pt(0,0),pt(6,-3),pt(26,0),pt(5,2)],'#fbf6dc',rim);line(...pt(19,0),...pt(22,0),'#ee694b',2)
 }
 oval(x,y,3,3,deep);oval(x,y,2,2,'#f9faf0')
}
function bundaranHI(){
 const snowy=typeof isSnow==='function'&&isSnow();
 // 3x3 iconic Jakarta roundabout plaza
 plane(-69,-69,138,138,0,snowy?'#dce8f1':'#d6d2c4','#8d897f');
 plane(-63,-63,126,126,0,snowy?'#eaf4fb':'#e6e0ce','#bab2a1');
 // Subtle circular boulevard ring & floral trim
 oval(0,3,65,33,'#b6afa0');
 oval(0,1,63,31,snowy?'#dce9f3':'#74be55');
 oval(0,0,59,29,snowy?'#eef7fd':'#95d65c');
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8,fx=Math.round(Math.cos(a)*59),fy=Math.round(Math.sin(a)*29);
  flower(fx,fy,i%2?'#ff708c':'#ffe46b');
 }
 // Grand circular stone fountain basin
 shadow(0,3,56,28);
 oval(0,2,54,27,ink);oval(0,0,53,26,'#a88f79');
 oval(0,-3,54,26,snowy?'#f1f9ff':'#fff5db');
 oval(0,-3,48,23,'#23809e');oval(0,-2,46,22,'#2ac5d4');
 oval(0,-2,37,17,'#68e7f0');oval(0,-2,28,13,'#35b2d6');
 // 8 symmetrical water jets spraying toward center
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  for(let t=0;t<=10;t++){
   const r=42-t*2.1,jx=Math.round(Math.cos(a)*r),jy=Math.round(Math.sin(a)*r*.48)-2-Math.round(Math.sin(t/10*Math.PI)*13);
   rect(jx,jy,2,2,'#9ef8ff');dot(jx,jy,'#ffffff');
  }
 }
 // Inner stepped marble island
 oval(0,-5,21,10,ink);oval(0,-7,20,9,'#d4bfa2');oval(0,-9,19,8,snowy?'#f3faff':'#fff4d6');
 oval(0,-9,15,6,snowy?'#cbe0f0':'#5cb954');
 // Monumen Selamat Datang pedestal
 box(-11,-11,22,22,8,7,'#fff4d6','#ead7b5','#b89f86');
 box(-7,-7,14,14,15,40,'#fff8e1','#f5e6c3','#c4ae92');
 // Vertical fluted detail lines on pedestal
 for(const u of [-4,0,4]){
  const [x1,y1]=iso(u,7,17),[x2,y2]=iso(u,7,53);
  line(x1,y1,x2,y2,'#d8c2a0');
 }
 box(-9,-9,18,18,55,4,'#fff8df','#ebd7b2','#baa287');
 // Twin Patung Selamat Datang bronze statues (man & woman waving warmly)
 const bz='#4a4448',bl='#8e8068',bh='#cab78d';
 // Left figure (woman holding flower bouquet, right arm waving)
 rect(-7,-78,5,14,ink);rect(-6,-77,3,12,bz);rect(-6,-76,2,8,bl);
 oval(-5,-81,3,3,ink);oval(-5,-81,2,2,bh);
 line(-7,-74,-12,-84,ink,3);line(-7,-74,-12,-84,bl,2);dot(-12,-85,bh);
 rect(-3,-73,3,3,'#ff6682');dot(-2,-74,'#ffe45e');
 // Right figure (man waving high)
 rect(2,-79,5,15,ink);rect(3,-78,3,13,bz);rect(3,-77,2,9,bl);
 oval(4,-82,3,3,ink);oval(4,-82,2,2,bh);
 line(6,-75,12,-87,ink,3);line(6,-75,12,-87,bl,2);dot(12,-88,bh);
 // 4 corner lamps & plaza bushes/trees
 for(const [u,v] of [[-54,-54],[54,-54],[-54,54],[54,54]]){
  lamp(...iso(u,v));
 }
 tree(...iso(-58,-30),3,8);tree(...iso(58,-30),1,8);
 bush(...iso(-56,34),0);bush(...iso(56,34),3);
 seat(...iso(-22,58));seat(...iso(18,58));
}
function objectTile(t,l,x,y,w=1,tier=1,year=2026){
 if(typeof WAVE2_SPRITES!=='undefined'&&WAVE2_SPRITES.has(t)){wave2Tile(t,l,x,y);return}
 switch(t){
  case 'home':house(l,x,y);if(rand(5))tree(26,-1,pick([0,1,2,3]),7);break;
  case 'hall':if(w>=2)hall2x2(tier);else hall(l);break;
  case 'shop':storeBuilding(t,l);break;
  case 'cafe':if(w===1)storeBuilding(t,l);else shopLot(t,l);break;
  case 'family':case 'stall':case 'mart':case 'market':case 'pump':case 'solar':
  case 'police':case 'bus_stop':case 'fire':case 'library':case 'kinder':neighborhood(t,l,x,y);break;
  case 'office':case 'clinic':case 'school':case 'flat':if(w>=2)block2x2(t,l);else block(t,l);break;
  case 'bundaran_hi':bundaranHI();break;
  case 'park':case 'love':case 'fountain':case 'xmas_tree':plaza(t,year);break;
  case 'water':case 'power':utility(t);break;
  case 'empty':{
   const edge=x<-6||x>6||y>7||y<-5;
   const N=edge?rand(5)+3:rand(3);
   const trees=[];
   for(let k=0;k<N;k++)trees.push(iso(rand(35)-17,rand(35)-17));
   for(const [a,b] of trees.sort((a,b)=>a[1]-b[1])){
    if(rand(3)===0)pine(a,b,7+rand(5));else tree(a,b,pick([0,0,1,1,2,rand(3)?0:3]),7+rand(6))
   }
   if(!rand(3))bush(rand(30)-15,10);
  }
 }
}
function car(n){
 const [a,b,c]=[['#fff6cf','#e44c35','#ad3543'],['#fefef5','#f3ecde','#99b9cb'],['#ffffa5','#ffb623','#ed721f'],['#99ecff','#229ec4','#287491'],['#ffe3ec','#f67791','#be4557']][n];
 shadow(0,0,12,5);box(-8,-4,16,8,2,5,a,b,c,deep);box(-5,-3,9,6,7,4,a,'#47728a','#284c65',deep);
 facade(0,-1,3,0,8,1,4,b);facade(0,-4,3,0,8,2,2,'#ade8ee');
 for(let i of [-5,5]){let [x,y]=iso(i,4,2);oval(x,y,2,3,ink);oval(x,y,1,1,'#a9b8c2')}
 for(let i of [-3,2])rect(...iso(8,i,5),2,2,'#fff7bc')
}
function walker(x,y,n,step){
 shadow(x,y,3,1);
 rect(x-2,y-3,2,3+step,ink);rect(x+1,y-3,2,4-step,ink);
 rect(x-2,y-6,5,4,ink);rect(x-2,y-6,4,3,['#fff0de','#ff625d','#ffbf2d','#27a8db','#f76baa'][n]);
 rect(x-3,y-11,6,6,ink);rect(x-2,y-9,5,4,'#ffc988');dot(x+1,y-8,ink);
 rect(x-3,y-11,6,3,n%2?'#693930':'#382e41');
 if(n===2||n===3){rect(x-3,y-12,6,3,'#f45a46');rect(x-2,y-10,7,1,'#d53542')}
}
function balloon(x,y){
 for(let i of [-1,1])line(x+3*i,y-4,x+i*10,y-19,ink);
 rect(x-4,y-7,9,8,ink);rect(x-3,y-6,7,6,'#d78544');rect(x-3,y-6,4,5,'#ffbf62');rect(x-5,y-8,11,2,ink);
 for(let i=-20;i<=25;i++){
  let w=i<=5?Math.sqrt(1-(i/20.6)**2)*21:21-(i-5)*.8;
  w=Math.round(w);
  const j=y-37+i;
  rect(x-w-1,j,w*2+3,1,'#773e57');
  rect(x-w,j,w*2+1,1,i>13?'#d74b48':'#fb6555');
  rect(x-w,j,Math.ceil(w*.17),1,'#ffad79');
  rect(x+Math.round(w*.7),j,Math.ceil(w*.3),1,'#c34354');
  rect(x-Math.round(w*.68),j,Math.round(w*.43),1,i>14?'#ffc180':'#fff7c9');
  rect(x+Math.round(w*.24),j,Math.round(w*.4),1,i>14?'#eb8859':'#ffdf94');
  if(i<-11)rect(x-w+4,j,4,1,'#fffce4');
 }
 rect(x-7,y-12,15,3,ink);rect(x-6,y-12,13,2,'#e87d41');heart(x-1,y-33,2);
}
function boat(x,y){
 oval(x,y+1,17,3,'#bafff4');poly([[x-16,y-2],[x+18,y-3],[x+10,y+2],[x-10,y+3]],'#f16b4f',deep);
 rect(x,y-27,2,25,ink);poly([[x-1,y-26],[x-14,y-6],[x-1,y-5]],'#fffce2','#70879c');
 poly([[x+3,y-22],[x+13,y-7],[x+3,y-6]],'#fff6c1','#70879c');rect(x-5,y-28,7,3,'#f65351')
}

