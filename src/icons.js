'use strict';
const icons={};
function iconCanvas(id){
 if(lockedTeasers[id]&&!['factory_s','monas','istana_presiden','pltn'].includes(id))id='lock';
 if(typeof WAVE2_SPRITES!=='undefined'&&WAVE2_SPRITES.has(id)&&id!=='future_traffic_light'){
  const width=newSize(id);
  const pic=spriteOf(...spriteBox(width),()=>wave2Tile(id,1,0,0));
  let x0=pic.W,y0=pic.H,x1=0,y1=0;
  for(let y=0;y<pic.H;y++)for(let x=0;x<pic.W;x++)if(pic.mask[y*pic.W+x]){
   if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
  }
  if(x1<x0){x0=0;y0=0;x1=pic.W-1;y1=pic.H-1}
  const cw=x1-x0+1,ch=y1-y0+1,pad=4,size=96,scale=Math.min((size-pad*2)/cw,(size-pad*2)/ch);
  const dw=Math.max(1,Math.round(cw*scale)),dh=Math.max(1,Math.round(ch*scale));
  const icon=surface(size,size),context=icon.getContext('2d');
  context.imageSmoothingEnabled=false;
  context.drawImage(pic.cv,x0,y0,cw,ch,Math.round((size-dw)/2),Math.round((size-dh)/2),dw,dh);
  return icon;
 }
 if(['family','stall','mart','market','pump','solar','police','bus_stop','fire','library','kinder'].includes(id)){
  const width=newSize(id);
  const pic=spriteOf(...spriteBox(width),()=>neighborhood(id,1,0,0));
  const size=width===2?158:84;
  const icon=surface(size,size),context=icon.getContext('2d');
  context.drawImage(pic.cv,size/2-pic.ax,Math.round((size-pic.start-pic.ay-22*width)/2));
  return icon;
 }
 if(id==='president')return presidentPortrait();
 const brown='#492f38',white='#fff6d9',shadow='#ae6243',red='#ff5b57',sky='#62cbed',gold='#ffcd34';
 function framed(x,y,w,h,c,e=brown){rect(x,y,w,h,e);rect(x+1,y+1,w-2,h-2,c)}
 function round(x,y,w,h,c,k=2){
  rect(x+k,y,w-k*2,h,c);rect(x,y+k,w,h-k*2,c);
  if(k===2)rect(x+1,y+1,w-2,h-2,c)
 }
 function arch(x,y,r,c){oval(x,y,r,r,brown);oval(x,y,r-1,r-1,c)}
 function coin(x,y,r){
  arch(x,y+1,r,'#b96a17');arch(x,y,r,'#ffe76c');oval(x,y,r-3,r-3,'#df7c14');
  oval(x,y+1,r-4,r-4,'#ffb923');rect(x-1,y-r+4,3,2*r-7,'#fff682');
  rect(x-r+3,y-r+3,4,2,white);rect(x-r+2,y-r+5,2,3,white);
 }
 function person(x,y,c,shade){
  round(x-7,y+4,15,10,brown,3);round(x-6,y+5,13,8,shade,3);round(x-5,y+5,9,7,c);
  arch(x,y,6,shade);oval(x-1,y-1,4,4,c);rect(x-3,y-3,3,2,'#fff8e5');
 }
 if(['flat','cafe','office','power','water','school','fountain','love','xmas_tree'].includes(id)){
  const pic=imageOf(100,150,50,120,()=>{
   objectTile(id,1,0,0);if(id==='power')wind(0,-42,.35);
  });
  const h=id==='office'?130:id==='power'||id==='flat'?100:80;
  return imageOf(48,48,0,0,()=>g.drawImage(pic,9,140-h,82,h,id==='office'?8:1,0,id==='office'?33:46,48));
 }
 return imageOf(32,32,0,0,()=>{
  switch(id){
  case 'avatar':
  case 'avatar_f':{
   rect(0,0,32,32,'#84d9da');oval(22,10,11,7,'#b8ebe2');
   rect(1,10,7,2,'#eaffe9');rect(5,8,5,3,'#eaffe9');
   const rows=[
    '         #######        ',
    '      ###bbbbbbb###     ',
    '     #bbbbbbbbbbbbb#    ',
    '    #bbhhbbbbbbdbbbb#   ',
    '   #bbhbbbbbbbbbdbbbb#  ',
    '  #bbhbbhbbbbbbbbdbbbb# ',
    '  #bbbbbhbbdbbbbbbdbbb# ',
    ' #bbbbbbbbbdpbbbbbbdbbb#',
    ' #bbbbbbbdpppdbbbbbddbb#',
    ' #bbbbbbdpppppdbbbbdbbb#',
    ' #bbbbbdsppppppdddbbbdb#',
    ' #bbbbdpsssssssspppdbdb#',
    ' #bdbdss##sssss##sssdbd#',
    ' #bddsss#wsssss#wsssd#d#',
    ' #ddpsss##sssss##sssp#d#',
    ' #ddpsrrssssssssssrrp#d#',
    ' #dd#prrssssmsssssrrp#d#',
    ' #dd#ppsssssmsmsssspp#d#',
    ' #ddd#ppsssssssssspp#dd#',
    ' #ddd##ppsssssssspp##dd#',
    ' #ddd#d##pppppppp##d#dd#',
    ' #ddd#ddd##pppp##ddd#dd#',
    ' #dd#dd##ww#pp#ww##dd#d#',
    ' #dd#d#tt#ww##ww#tt#d#d#',
    ' #d#d#tttt##rr##tttt#dd#',
    ' ##d#tttttt#rr#tttttt#d#',
    ' #d#ttt#ttt#rr#ttt#ttt##',
    ' #d#ttt#tttt##tttt#ttt##',
    ' #d#ttt#tttttttttt#ttt##'
   ];
   const palette={'#':'#402336',b:'#804032',d:'#5c2a2a',h:'#ae5b37',s:'#ffdaaa',p:'#efa175',r:'#fc7877',w:'#fff7de',m:'#a4434e',t:'#4284ae'};
   rows.forEach((s,y)=>[...s].forEach((k,x)=>{if(palette[k])dot(x+4,y+3,palette[k])}));
   for(let i=0;i<4;i++){const x=24+3*Math.cos(i*1.57),y=11+3*Math.sin(i*1.57);oval(x,y,2,2,'#ac3d50');oval(x,y,1,2,'#ff8490')}
   oval(24,11,2,2,gold);dot(23,10,'#fffccc');break
  }
  case 'avatar_m':{
   rect(0,0,32,32,'#84d9da');oval(22,10,11,7,'#b8ebe2');
   rect(1,10,7,2,'#eaffe9');rect(5,8,5,3,'#eaffe9');
   const rows=[
    '        ########        ',
    '      ##bbbbbbbb##      ',
    '     #bbhhhbbbbbbb#     ',
    '    #bbhbbbbbbbbbdb#    ',
    '   #bbbbbbbbbbbbbddb#   ',
    '   #bbbbhbbbbbbbdddb#   ',
    '   #bbbbbbdbbbbbbddb#   ',
    '   #bbbbdpppppbbbddb#   ',
    '   #bbbdspssssspbbdb#   ',
    '   #bb#sssssssssp#db#   ',
    '   #b##ssssssssss##b#   ',
    '   #p##ssssssssss##p#   ',
    '   #p#s##sssss##s#p#    ',
    '   #p#s#wsssss#ws#p#    ',
    '   #p#s##sssss##s#p#    ',
    '    ##srrssssssrr##     ',
    '     #pssssmssssp#      ',
    '     #pssssmsmssp#      ',
    '      #psssssssp#       ',
    '       ##pppppp##       ',
    '      ###wwppww###      ',
    '     #tt#wwrrww#tt#     ',
    '    #tttt#wrrw#tttt#    ',
    '   #tttttt#rr#tttttt#   ',
    '   #ttt#ttt##ttt#ttt#   ',
    '   #ttt#tttrrttt#ttt#   ',
    '   #ttt#tttttttt#ttt#   ',
    '   #ttt#tttttttt#ttt#   ',
    '   #ttt#tttttttt#ttt#   '
   ];
   const palette={'#':'#332130',b:'#4f352e',d:'#392420',h:'#795246',s:'#ffdaaa',p:'#eea175',r:'#f26965',w:'#fff7de',m:'#9c4749',t:'#396d96'};
   rows.forEach((s,y)=>[...s].forEach((k,x)=>{if(palette[k])dot(x+4,y+3,palette[k])}));
   // Small cheerful cap pin / highlight sparkle
   rect(11,6,2,1,'#966a59');break
  }
  case 'coins':coin(16,15,12);break;
  case 'people':person(22,12,'#ff957f','#f16263');person(11,14,'#6fcffd','#337bc0');break;
  case 'happy':
   arch(16,16,13,'#ee921e');oval(16,14,11,10,gold);rect(9,7,5,2,'#fff990');
   for(let x of [10,20]){rect(x,12,3,5,brown);rect(x-2,18,5,2,'#f5863f')}
   path([[12,20],[14,22],[17,22],[20,19]],brown,2);break;
  case 'happy_ok':
   arch(16,16,13,'#d79c47');oval(16,14,11,10,'#ffe084');rect(9,7,5,2,'#fff8bd');
   for(let x of [10,20]){rect(x,13,3,4,brown);rect(x-1,18,4,1,'#e69a5c')}
   rect(12,21,8,2,brown);break;
  case 'happy_bad':
   arch(16,16,13,'#c4443b');oval(16,14,11,10,'#ff7f66');rect(9,7,5,2,'#ffbe9e');
   line(9,10,13,12,brown,2);line(22,10,18,12,brown,2);
   for(let x of [10,20])rect(x,13,3,4,brown);
   path([[11,22],[14,20],[17,20],[20,22]],brown,2);break;
  case 'sun':
   for(let a=0;a<8;a++){
    const p=n=>[15+n*Math.cos(a*.7854),15+n*Math.sin(a*.7854)];
    line(...p(11),...p(14),brown,3);line(...p(11),...p(14),gold,2)
   }
   arch(16,16,9,'#f6971e');oval(15,15,7,6,gold);rect(11,11,5,2,'#fffaa1');break;
  case 'moon':arch(15,15,12,'#f8b536');oval(20,11,9,9,'#fff3d7');rect(23,12,3,8,gold);rect(21,15,7,2,gold);break;
  case 'road':
   poly([[1,18],[19,8],[31,14],[31,18],[12,28],[1,22]],'#8c695e',brown);
   poly([[1,18],[19,7],[31,13],[12,24]],'#dfd8bb',brown);
   poly([[4,19],[22,9],[28,12],[10,23]],'#5b6475',brown);
   for(let i=0;i<3;i++)line(8+i*6,20-i*3,10+i*6,19-i*3,'#fff3ac');
   rect(6,7,2,9,brown);framed(3,5,10,6,'#4cbb7e');rect(5,7,6,1,'#c9ffb5');dot(9,6,white);dot(9,8,white);break;
  case 'future_asphalt_road':
   poly([[1,18],[19,8],[31,14],[31,18],[12,28],[1,22]],'#525c6b',brown);
   poly([[1,18],[19,7],[31,13],[12,24]],'#ecebe1',brown);
   poly([[3,19],[21,8],[29,12],[11,23]],'#3a4454',brown);
   for(let i=0;i<3;i++)line(8+i*6,20-i*3,10+i*6,19-i*3,'#ffd454');break;
  case 'future_sidewalk':
   poly([[1,18],[19,8],[31,14],[31,18],[12,28],[1,22]],'#968366',brown);
   poly([[1,18],[19,7],[31,13],[12,24]],'#e6dcc4',brown);
   for(let i=0;i<4;i++)line(5+i*5,20-i*2,12+i*5,24-i*2,'#bda680');
   rect(20,5,6,6,'#5db85e');oval(23,6,4,3,'#8be068');break;
  case 'future_bridge':
   rect(1,19,30,9,'#2ebada');for(let i=3;i<29;i+=7)rect(i,23,4,1,'#a6f7fa');
   poly([[2,19],[16,12],[30,19],[30,22],[2,22]],'#5e697c',brown);
   for(let i=3;i<29;i+=4){rect(i,10+Math.abs(i-16)/4,2,10,'#c93e32')}
   path([[2,15],[16,6],[30,15]],'#f26a40',2);break;
  case 'future_traffic_light':
   poly([[2,22],[16,15],[30,22],[16,29]],'#495567',brown);
   for(let i=0;i<3;i++)line(10+i*4,24-i*2,12+i*4,25-i*2,'#fff9e2');
   rect(10,4,2,20,brown);rect(10,4,12,2,brown);
   framed(18,5,8,14,'#353d4a');
   oval(22,8,2,2,'#ff4a4a');oval(22,12,2,2,'#ffd147');oval(22,16,2,2,'#49e07a');break;
  case 'future_highway':
   poly([[1,18],[19,8],[31,14],[31,18],[12,28],[1,22]],'#364152',brown);
   poly([[1,18],[19,7],[31,13],[12,24]],'#2f394a',brown);
   line(5,20,23,10,'#ffcf48');line(7,21,25,11,'#ffcf48');
   line(3,17,19,8,'#f5f7ec');line(12,24,28,14,'#f5f7ec');break;
  case 'home':
   framed(5,14,22,14,'#ffc48a');rect(6,15,15,12,'#ffeda9');framed(21,5,4,8,'#c34632');
   poly([[2,15],[12,4],[20,4],[30,15],[29,17],[22,17],[12,9],[4,17]],'#bd3f33',brown);
   poly([[3,14],[12,4],[21,4],[29,14],[22,14],[12,7],[4,15]],red,brown);
   poly([[5,16],[12,8],[20,16]],'#ffeda9');line(13,5,20,5,'#ffa574');line(4,14,12,5,'#ffb577');
   framed(10,18,6,10,'#b15a35');dot(14,23,gold);framed(19,18,6,6,sky);rect(21,19,2,2,'#d6ffff');
   framed(11,13,3,3,sky);arch(5,25,3,'#80cb45');arch(26,25,3,'#58b355');rect(3,28,26,1,brown);break;
  case 'shop':
   framed(4,11,24,17,'#ffb47c');framed(7,16,10,9,'#62cbe4');framed(19,16,6,12,'#4b8fba');
   line(9,22,13,18,'#d2fff8',2);dot(21,23,gold);framed(5,6,22,5,'#eb5550');
   for(let i=0;i<6;i++){
    round(2+i*5,12,6,5,brown);rect(3+i*5,11,4,5,i%2?'#ffebbd':'#cb3a3c');
   }
   for(let j=0;j<5;j++){
    rect(4-j*.5,9+j,24+j,1,brown);
    for(let i=0;i<6;i++)rect(5-j*.5+i*(22+j)/6,9+j,(22+j)/6,1,i%2?'#fff6dd':'#ff695e');
   }
   rect(3,27,26,2,brown);break;
  case 'clinic':
   framed(3,14,26,14,'#5595c7');framed(8,5,16,23,'#fff7e5');framed(7,4,18,3,'#7edbe4');
   rect(14,8,4,10,red);rect(11,11,10,4,red);
   framed(12,20,8,8,'#6cd6f0');rect(15,20,2,8,brown);
   for(let x of [5,25])for(let y of [16,21])rect(x,y,2,3,'#c4f5f9');rect(2,27,28,2,brown);break;
  case 'park':
   oval(16,27,13,3,brown);oval(16,26,12,3,'#87cc47');framed(13,13,6,14,'#b66c3a');
   path([[14,22],[8,16]],brown,2);path([[17,21],[23,14]],brown,2);
   for(let [x,y,r] of [[10,14,7],[21,14,7],[16,9,8],[15,15,5]])arch(x,y,r,'#3c9e51');
   for(let [x,y,r] of [[10,13,5],[19,13,6],[15,9,6]])oval(x,y,r,r,'#83ce47');
   rect(11,6,6,3,'#c0ee5b');rect(6,12,4,2,'#c0ee5b');
   flower(24,26,'#ff7697');break;
  case 'move':
   // Four-way directional move arrows in crisp pixel style
   poly([[16,2],[22,9],[18,9],[18,14],[23,14],[23,10],[30,16],[23,22],[23,18],[18,18],[18,23],[22,23],[16,30],[10,23],[14,23],[14,18],[9,18],[9,22],[2,16],[9,10],[9,14],[14,14],[14,9],[10,9]],'#4ec7d8',brown);
   rect(15,6,2,20,'#9ef6ff');rect(6,15,20,2,'#9ef6ff');
   rect(15,15,2,2,white);break;
  case 'clear':
   round(3,20,21,9,brown,3);for(let x of [8,14,20]){oval(x,24,2,2,'#a4a4a7');dot(x,24,brown)}
   framed(4,14,20,8,'#f79f1c');framed(8,6,12,11,'#93e0f5');framed(6,5,15,4,gold);
   rect(11,9,2,6,'#f1ffef');rect(16,9,3,6,'#5aa0bd');rect(5,15,18,2,gold);rect(4,10,2,6,brown);
   line(17,18,26,24,brown,3);line(17,18,27,25,gold,1);
   poly([[24,15],[28,15],[28,24],[31,27],[25,27],[23,23]],'#b4c6cb',brown);break;
  case 'quest':
   framed(6,6,20,23,'#b96632');framed(8,7,16,19,'#fff2cc');framed(11,3,10,6,'#a9b2bd');
   rect(14,2,4,3,brown);rect(11,13,10,2,'#c8945a');rect(11,18,7,2,'#c8945a');
   path([[14,21],[18,25],[28,15]],brown,4);path([[15,22],[18,25],[28,15]],'#61d459',2);break;
  case 'mail':
   framed(2,7,28,20,'#ffc095');poly([[3,25],[15,13],[28,25]],'#ffe7ae',shadow);
   poly([[3,8],[28,8],[16,19]],'#fff7d3',brown);heart(15,17,2);break;
  case 'manage':
   framed(3,4,25,23,'#fff2c2');framed(6,16,5,8,'#52aeed');framed(13,13,5,11,'#ff9167');framed(20,9,5,15,'#5ec664');
   rect(5,28,22,2,brown);break;
  case 'gear':
   for(let i=0;i<8;i++){
    const p=r=>[13+Math.cos(i*.785)*r,13+Math.sin(i*.785)*r];rect(...p(10),6,6,brown);
   }
   arch(16,16,11,'#8392a7');
   for(let i=0;i<8;i++)rect(14+Math.cos(i*.785)*10,14+Math.sin(i*.785)*10,4,4,'#8594aa');
   oval(15,14,8,7,'#bbc8cf');arch(16,16,5,'#fffce1');break;
  case 'pencil':
   line(6,21,21,6,brown,7);line(8,21,21,8,gold,5);line(19,9,22,6,red,5);line(5,26,9,22,brown,3);break;
  case 'heart':heart(14,14,4);break;
  case 'gift':
   framed(5,11,22,17,'#eb4b57');rect(14,12,4,15,'#ffdc5e');rect(6,18,20,3,'#ffdc5e');
   framed(3,8,26,6,'#ff6670');rect(14,9,4,4,'#ffe77a');
   oval(12,6,4,3,brown);oval(12,6,3,2,'#ffdc5e');
   oval(20,6,4,3,brown);oval(20,6,3,2,'#ffdc5e');
   oval(16,7,2,2,'#fff3a8');break;
  case 'hall':
   framed(3,14,26,15,'#ffefc0');
   for(const x of [6,11,19,24])framed(x,15,3,13,'#fff8de');
   framed(13,20,6,9,'#9f5a38');dot(17,24,gold);
   poly([[2,15],[16,7],[30,15]],'#f05e42',brown);
   poly([[5,14],[16,8],[27,14]],'#ff9459');
   oval(16,12,3,3,brown);oval(16,12,2,2,'#fff7cf');dot(16,11,brown);
   rect(15,1,2,7,brown);rect(17,2,6,2,red);rect(17,4,6,2,white);
   rect(2,28,28,2,brown);break;
  case 'bundaran_hi':
   oval(16,24,14,6,brown);oval(16,23,13,5,'#fff4d8');oval(16,23,11,4,'#2ec6d6');oval(16,23,7,2,'#82f4fc');
   framed(13,11,6,13,'#f5e5c0');rect(14,12,2,11,'#fff9e4');
   rect(12,6,3,5,brown);rect(17,5,3,6,brown);
   line(12,8,9,4,brown,2);line(19,7,23,3,brown,2);
   dot(13,5,'#b9a57c');dot(18,4,'#b9a57c');
   line(8,22,12,18,'#9ef8ff',1);line(24,22,20,18,'#9ef8ff',1);break;
  case 'factory_s':
   framed(20,4,6,13,'#b56555');rect(21,5,2,11,'#e2896a');rect(20,7,6,2,white);
   oval(24,2,3,2,'#b8c2cc');oval(27,3,2,2,'#dce4eb');
   framed(4,14,24,14,'#d58667');rect(5,15,16,12,'#eca37d');
   poly([[4,14],[10,9],[10,14],[16,9],[16,14],[22,9],[22,14]],'#6f7b8e',brown);
   for(const x of [7,13,19])framed(x,18,4,5,sky);
   rect(3,27,26,2,brown);break;
  case 'pltn':
   poly([[6,27],[9,8],[19,8],[22,27]],'#d6dfe6',brown);
   poly([[8,26],[10,9],[16,9],[17,26]],'#eef4f8');
   rect(9,10,10,2,'#ff6657');
   oval(23,21,7,7,brown);oval(23,21,6,6,'#5298bd');oval(22,19,4,4,'#83d1eb');
   poly([[14,14],[11,20],[14,20],[12,25],[17,18],[14,18]],gold,brown);
   rect(3,27,26,2,brown);break;
  case 'monas':
   poly([[16,2],[19,7],[16,9],[13,7]],gold,brown);dot(16,5,'#fff9b8');
   poly([[14,9],[18,9],[19,21],[13,21]],'#fff8e8',brown);rect(15,10,2,11,'#e6e3d5');
   poly([[8,20],[24,20],[21,24],[11,24]],'#fff5dc',brown);
   framed(7,24,18,4,'#e3d7bc');rect(4,28,24,2,brown);break;
  case 'istana_presiden':
   rect(15,2,2,6,brown);rect(17,2,6,2,red);rect(17,4,6,2,white);
   poly([[6,13],[16,7],[26,13]],'#fff8e8',brown);
   framed(4,13,24,13,'#fff9eb');
   for(const x of [7,11,15,19,23])rect(x,14,2,11,'#d5cbb8');
   rect(14,19,4,6,'#b37447');
   rect(3,25,26,3,'#67bf57');rect(2,27,28,2,brown);break;
  case 'lock':
   oval(16,11,6,7,brown);oval(16,11,4,5,'#f7e6c4');rect(9,13,14,15,'#ffdf78');
   framed(8,13,16,14,'#f0b33a');rect(10,15,12,10,'#ffdb63');
   oval(16,19,2,2,brown);rect(15,20,2,4,brown);break;
  case 'firework':
   // Crisp 32x32 festive pixel firework starburst
   line(16,16,16,3,brown,4);line(16,16,16,3,gold,2);
   line(16,16,28,7,brown,4);line(16,16,28,7,'#ff7eb6',2);
   line(16,16,29,18,brown,4);line(16,16,29,18,'#6ee7ff',2);
   line(16,16,23,28,brown,4);line(16,16,23,28,gold,2);
   line(16,16,8,27,brown,4);line(16,16,8,27,'#ff7eb6',2);
   line(16,16,3,16,brown,4);line(16,16,3,16,'#6ee7ff',2);
   line(16,16,6,6,brown,4);line(16,16,6,6,gold,2);
   rect(15,2,2,2,'#fff9d6');rect(27,5,2,2,'#fff9d6');rect(28,17,2,2,'#fff9d6');
   rect(2,15,2,2,'#fff9d6');rect(5,5,2,2,'#fff9d6');
   oval(16,16,5,5,brown);oval(16,16,4,4,gold);oval(16,16,2,2,'#fffbe6');break;
  case 'center':
   arch(16,16,10,white);oval(16,16,4,4,'#db514c');
   for(let i of [2,23]){rect(15,i,3,7,brown);rect(i,15,7,3,brown)}break;
  }
 })
}
function icon(id){
 return icons[id]??(icons[id]=iconCanvas(id).toDataURL())
}
const art=(id,size=30)=>'<img alt="" draggable="false" src="'+icon(id)+'" width="'+size+'" height="'+size+'">';

