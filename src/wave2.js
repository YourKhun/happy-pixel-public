'use strict';
// Handcrafted isometric pixel art for all Wave 2 buildings, decor, and traffic signals.
const WAVE2_SPRITES=new Set([
 'future_traffic_light',
 'future_garden_home','future_boarding_house','future_flats',
 'future_ice_cream_stand','future_florist','future_restaurant','future_bookstore','future_boutique','future_salon','future_garage',
 'future_parking_lot','future_post_office',
 'future_cherry_tree','future_bench','future_streetlight','future_flower_garden','future_playground',
 'future_treehouse','future_gazebo','future_fish_pond','future_fishing_pier','future_statue'
]);
function w2TrafficLight(){
 // Corner control box + tall L-gantry overhead traffic signal
 const [bx,by]=iso(15,-14);
 rect(bx-3,by-7,6,8,ink);rect(bx-2,by-6,4,6,'#cfd7dc');dot(bx,by-4,'#60d878');
 const [px,py]=iso(-13,-13);
 rect(px-2,py-46,4,48,deep);rect(px-1,py-45,2,46,'#b9c7cf');
 rect(px-2,py-3,5,4,ink);
 // Overhead arm
 rect(px-1,py-46,28,3,deep);rect(px,py-45,26,1,'#dce6ea');
 // Signal head box
 rect(px+16,py-50,9,17,ink);rect(px+17,py-49,7,15,'#353d4a');
 oval(px+20,py-46,2,2,'#ff4a4a');dot(px+20,py-46,'#ffb8b2');
 oval(px+20,py-41,2,2,'#ffd147');dot(px+20,py-41,'#fff5bf');
 oval(px+20,py-36,2,2,'#49e07a');dot(px+20,py-36,'#c8ffda');
 // Opposite corner short pole
 const [qx,qy]=iso(14,13);
 rect(qx-1,qy-24,3,25,deep);rect(qx,qy-23,1,23,'#aebcc5');
 rect(qx-3,qy-28,6,11,ink);rect(qx-2,qy-27,4,9,'#353d4a');
 dot(qx,qy-25,'#ff4a4a');dot(qx,qy-22,'#ffd147');dot(qx,qy-19,'#49e07a');
}
function w2GardenHome(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 const H=16+l*10;
 plane(-45,-45,90,90,0,snowy?'#e3f1fa':'#97d461',snowy?'#c4dced':'#6fa848');
 // Stone walkway & lush picket lawn
 plane(-10,12,18,32,0,snowy?'#dce8f2':'#efe2c0','#baa67e');
 for(let i=-42;i<=42;i+=6){
  if(i>-12&&i<10)continue;
  const [fx,fy]=iso(i,42);rect(fx-1,fy-5,2,6,ink);rect(fx,fy-4,1,4,'#fff8e1');
 }
 shadow(-2,-2,48,21);
 // Main cozy villa + garden sunroom wing
 box(-32,-32,50,38,0,H,'#fff3d4','#fff2cf','#d9a684');
 box(18,-20,16,24,0,Math.max(14,H-8),'#fff3d4','#bde8dc','#79abb2');
 for(let f=0;f<l;f++){
  const z=4+f*10;
  for(const a of [-26,-10,4])pane(0,a,6,z,7,7,1);
  for(const a of [-26,-12])pane(1,a,18,z,7,7,1);
 }
 pane(0,21,4,4,9,8,1);
 door(-10,6,0,8,12);
 box(-34,-34,54,42,H-1,2,'#fff3d0','#ffe7b3','#c79578');
 ridgeRoof(-35,-35,56,44,H+1,13,3);
 hip(16,-22,20,28,Math.max(14,H-8),7,5,3);
 if(l>=2)chimney(-20,-22,H+8);
 // Garden pond, sakura & flowers
 oval(...iso(-26,28),10,5,'#35b7c8');oval(...iso(-25,27),7,3,'#8df2fa');
 tree(...iso(-36,16),3,10);tree(...iso(34,28),1,9);
 bush(...iso(-18,38),0);bush(...iso(16,32),2);
 for(let i=0;i<6;i++)flower(...iso(-28+i*4,18+i%3*4));
}
function w2BoardingHouse(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 const floors=1+l,h=floors*11+4;
 plane(-45,-45,90,90,0,snowy?'#dce7ef':'#d9d2bf','#9c927d');
 shadow(0,2,56,22);
 // L-shaped cozy Indonesian kos-kosan with tiled roof & veranda
 box(-36,-32,72,38,0,h,'#ffe7c4','#ffe4b5','#d09270');
 box(-36,6,26,26,0,h-6,'#ffe7c4','#ffd89b','#c88868');
 // Outdoor tiled veranda & scooter parking
 plane(-8,6,42,32,0,snowy?'#d4e3ef':'#c7baa2','#8f816d');
 for(let f=0;f<floors;f++){
  const z=4+f*11;
  for(const a of [-30,-18,-4,10,24]){
   if(f===0&&a===-4)continue;
   pane(0,a,6,z,6,7,0);
  }
  for(const a of [-28,-14,-2])pane(1,a,36,z,6,7,0);
  if(f>0){
   // Walkway balcony rail
   box(-34,6,68,5,z-2,2,'#f7dfad','#e5bb84','#a9775a');
   for(let a=-32;a<=32;a+=4)facade(0,a,11,0,z,1,4,ink);
   facade(0,-33,11,0,z+3,66,1,'#7d4f40');
  }
 }
 door(-4,6,0,8,10);
 // Terracotta hip roofs
 hip(-38,-34,76,42,h,9,9,2);
 hip(-38,4,30,30,h-6,7,7,2);
 // Tiny parked scooters in courtyard
 for(const [sx,sy,sc] of [[8,20,'#e85a50'],[20,24,'#42a8dc'],[28,16,'#ffd247']]){
  const [x,y]=iso(sx,sy);rect(x-4,y-4,8,4,ink);rect(x-3,y-3,6,2,sc);dot(x-3,y,ink);dot(x+2,y,ink);
 }
 tree(...iso(36,34),0,8);bush(...iso(-36,36),1);
}
function w2Flats(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 const floors=3+l*2,h=floors*8+10;
 plane(-45,-45,90,90,0,snowy?'#dbe6ef':'#cdd2cc','#8f9694');
 shadow(0,2,58,24);
 // Stepped colorful modern rusun towers connected by skybridge
 box(-38,-34,76,68,0,4,'#d9d2bf','#8b929d','#5f6d7d');
 box(-36,-30,32,48,4,h,'#d7e5e8','#9be0d6','#5b9fa4');
 box(6,-30,30,52,4,h-8,'#e8dfd4','#ffcaa4','#c97c69');
 // Skybridge connector
 const bz=Math.max(18,Math.round(h*.48));
 box(-4,-14,10,16,bz,10,'#dce5e8','#e8f0f2','#93a7b0');
 pane(0,-3,2,bz+2,8,6,1);
 for(let f=0;f<floors;f++){
  const z=6+f*8;
  for(const a of [-31,-20,-10])pane(0,a,18,z,6,5,0);
  if(z<h-10)for(const a of [10,21])pane(0,a,22,z,6,5,0);
  for(const a of [-26,-12,2,14]){
   if(z<h-10)pane(1,a,36,z,6,5,0);
  }
  if(f>0&&f%2===0){
   box(-32,18,22,3,z-1,2,'#fff3d4','#f2d8b1','#a67461');
  }
 }
 door(-24,18,4,8,10);door(16,22,4,8,10);
 plane(-34,-28,28,44,4+h,snowy?'#eaf5fd':'#8da1ae',rim);
 plane(8,-28,26,48,4+h-8,snowy?'#eaf5fd':'#8da1ae',rim);
 ac(-28,-22,4+h);ac(14,-20,4+h-8);
 // Rooftop water tank
 box(-18,-6,10,10,4+h,7,'#c4f0f7','#5eb3d6','#397ca1');
 tree(...iso(-38,34),1,8);bush(...iso(38,34),3);seat(...iso(0,36));
}
function w2IceCreamStand(l){
 shadow(0,1,30,12);
 const H=14+l*4;
 box(-14,-13,28,24,0,H,'#fff3df','#ffdfe9','#e09ab0');
 door(-4,11,0,7,11);
 pane(0,-12,11,4,7,7,1);pane(0,5,11,4,7,7,1);
 awning(-16,11,32,12,['#ff7597','#fff8e6','#68d5e8','#fff8e6']);
 box(-16,-15,32,28,H-1,3,'#fff4dc','#ff9eb5','#d66d8e');
 // Giant swirled ice cream cone rooftop sign!
 const cx=-1,cy=-H-6;
 poly([[cx-6,cy-8],[cx+6,cy-8],[cx,cy+5]],'#e69f55',ink);
 line(cx-3,cy-7,cx+1,cy+1,'#b86f2c');line(cx+3,cy-7,cx-1,cy+1,'#b86f2c');
 oval(cx,cy-12,8,6,ink);oval(cx,cy-12,7,5,'#fff5e8');
 oval(cx,cy-18,6,5,ink);oval(cx,cy-18,5,4,'#ff85ad');
 oval(cx,cy-23,4,3,ink);oval(cx,cy-23,3,2,'#6edcf0');
 dot(cx-1,cy-24,'#ffffff');
 rect(cx-1,cy-28,3,3,'#f03a4f');dot(cx-1,cy-28,'#ff9da8');
 if(l>=2)seat(16,10);
 bush(-20,6,3);
}
function w2Florist(l){
 shadow(0,1,30,12);
 const H=14+l*4;
 box(-14,-13,28,24,0,H,'#d8f5d2','#fff4d6','#c6b08c');
 // Glass greenhouse side roof
 box(-16,-15,32,28,H-1,2,'#bfeff0','#8cd8de','#5ea1ad');
 poly([iso(-15,-14,H+1),iso(0,-14,H+11),iso(0,13,H+11),iso(-15,13,H+1)],'#8ee0e3',deep);
 poly([iso(0,-14,H+11),iso(15,-14,H+1),iso(15,13,H+1),iso(0,13,H+11)],'#5cb6c4',deep);
 line(...iso(-8,-13,H+6),...iso(-8,12,H+6),'#d8ffff');
 door(-4,11,0,8,11);pane(0,-12,11,4,7,7,1);pane(0,5,11,4,7,7,1);
 awning(-15,11,30,13,['#65c470','#fff7dd']);
 // Outdoor colorful flower display crates
 for(const [fx,fy,fc] of [[-12,15,'#ff6685'],[-5,16,'#ffd84d'],[8,16,'#c57dff'],[14,15,'#ff8c42']]){
  box(fx,fy,5,4,0,3,'#d99c61','#b87542','#8d5133');
  const [px,py]=iso(fx+2,fy+2,4);
  oval(px,py,3,2,'#469c4f');dot(px-1,py-1,fc);dot(px+1,py-1,'#fff9d6');dot(px,py-2,fc);
 }
 if(l>=3)tree(-22,-2,3,8);
}
function w2Restaurant(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 const H=16+l*6;
 plane(-44,-44,88,88,0,snowy?'#dce7ef':'#dfd0b8','#9e8b76');
 shadow(0,2,58,24);
 // Warm brick bistro main hall
 box(-34,-32,68,42,0,H,'#ffe9cc','#f3b685','#b96a53');
 for(let f=0;f<Math.min(2,l);f++){
  const z=5+f*11;
  for(const a of [-28,-16,10,22])pane(0,a,10,z,7,7,1);
  for(const a of [-26,-12,0])pane(1,a,34,z,6,7,1);
 }
 door(-6,10,0,12,12);
 awning(-32,10,64,14,['#d9483b','#fff6de']);
 box(-36,-34,72,46,H-1,3,'#ffe9c8','#8f3e38','#632b32');
 hip(-37,-35,74,48,H+2,8,8,0);
 // Chef hat / golden fork sign on roof
 const [sx,sy]=iso(0,-10,H+12);
 oval(sx,sy-4,8,5,ink);oval(sx,sy-4,7,4,'#fffcf0');rect(sx-5,sy-2,10,4,ink);rect(sx-4,sy-2,8,3,'#fff8e1');
 // Outdoor umbrella patio tables
 for(const [u,v,uc] of [[-22,26,'#e95a4b'],[2,30,'#4ab58a'],[24,24,'#ffb738']]){
  const [x,y]=iso(u,v);
  shadow(x,y,10,4);rect(x-1,y-9,3,9,'#75483a');
  oval(x,y-10,10,5,ink);oval(x,y-11,9,4,uc);oval(x-2,y-12,5,2,'#fff8dc');
  seat(x-8,y+3);seat(x+8,y+3);
 }
 if(l>=2)lamp(...iso(-35,34));
 bush(...iso(36,34),0);
}
function w2Bookstore(l){
 shadow(0,1,32,12);
 const H=16+l*5;
 box(-15,-14,30,26,0,H,'#f5ebd3','#f2d7aa','#8e7a67');
 // Deep navy & timber bookshop trim
 facade(0,-15,12,0,0,30,13,'#355373');
 facade(1,-14,15,0,0,26,13,'#263c54');
 door(-4,12,0,7,11);
 pane(0,-13,12,3,7,8,1);pane(0,5,12,3,8,8,1);
 if(l>=2){pane(0,-11,12,15,7,6,1);pane(0,4,12,15,7,6,1)}
 awning(-16,12,32,13,['#3c6b94','#fff4cf']);
 box(-17,-16,34,30,H-1,2,'#e5d6b8','#355373','#213247');
 ridgeRoof(-17,-16,34,30,H+1,9,1);
 // Open book rooftop sign
 const [bx,by]=iso(0,-1,H+11);
 poly([[bx-9,by-4],[bx,by-1],[bx+9,by-4],[bx+9,by+3],[bx,by+6],[bx-9,by+3]],'#fff8df',ink);
 line(bx,by-1,bx,by+6,'#a3593a');
 // Little outdoor book cart
 box(14,14,7,5,0,4,'#d99552','#b36d35','#874c28');
 dot(...iso(16,16,5),'#e94f4f');dot(...iso(18,16,5),'#45a8df');
 bush(-20,4,1);
}
function w2Boutique(l){
 shadow(0,1,32,12);
 const H=16+l*5;
 box(-15,-14,30,26,0,H,'#fff2f0','#ffd4dc','#c98c9c');
 door(-4,12,0,7,12);
 pane(0,-13,12,3,7,9,1);pane(0,5,12,3,8,9,1);
 // Chic upper Parisian windows
 if(l>=2){
  for(const a of [-10,4])pane(0,a,12,16,6,6,2);
  box(-12,12,24,2,15,1,'#f2c5ce','#d99ba8','#a66b79');
 }
 awning(-16,12,32,14,['#ff6f96','#fff7fa']);
 box(-17,-16,34,30,H-1,3,'#fff5e8','#f08aa6','#b85c78');
 hip(-17,-16,34,30,H+2,8,7,4);
 // Hanging golden bow / dress emblem above door
 const [sx,sy]=iso(0,12,18);
 oval(sx-3,sy,3,2,'#ffdf6b');oval(sx+3,sy,3,2,'#ffdf6b');dot(sx,sy,'#ff668e');
 bush(-21,6,3);bush(20,5,3);
}
function w2Salon(l){
 shadow(0,1,32,12);
 const H=16+l*5;
 box(-15,-14,30,26,0,H,'#f5efff','#e7d2f5','#a58ab8');
 door(-4,12,0,7,12);
 pane(0,-13,12,3,8,9,1);pane(0,5,12,3,8,9,1);
 awning(-16,12,32,14,['#9368c9','#fff7ff']);
 box(-17,-16,34,30,H-1,3,'#fff7ff','#a675db','#724c9c');
 plane(-14,-13,28,24,H+2,(typeof isSnow==='function'&&isSnow())?'#eaf5fd':'#c5b8d1',deep);
 // Rooftop scissor / sparkle sign
 const [sx,sy]=iso(0,0,H+8);
 oval(sx,sy,7,7,ink);oval(sx,sy,6,6,'#fff4fd');
 line(sx-3,sy-3,sx+3,sy+3,'#8e4cc4',2);line(sx+3,sy-3,sx-3,sy+3,'#ff6fa3',2);
 // Classic striped barber pole beside doorway
 const [px,py]=iso(-6,13,3);
 rect(px-2,py-11,5,12,ink);rect(px-1,py-10,3,10,'#ffffff');
 for(let i=0;i<10;i+=3){rect(px-1,py-10+i,3,1,'#f24b5c');if(i+1<10)rect(px-1,py-9+i,3,1,'#4798e6')}
 bush(21,4,3);
}
function w2Garage(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 const H=17+l*5;
 plane(-45,-45,90,90,0,snowy?'#cddce8':'#9fa5ab','#6e7680');
 shadow(0,2,58,24);
 // Twin open auto-repair garage bays
 box(-36,-32,72,44,0,H,'#e8e0cf','#f2e1b8','#b89f82');
 facade(0,-36,12,0,H-5,72,4,'#3775b5');
 facade(1,-32,36,0,H-5,44,4,'#25507d');
 for(const u of [-28,4]){
  // Roll-up shutter bay
  facade(0,u,12,0,0,22,13,'#3e4652');
  for(let z=9;z<13;z+=2)facade(0,u+1,12,0,z,20,1,'#d5dde3');
  // Parking bay stripe on apron
  plane(u,15,2,26,0,'#ffd954');plane(u+20,15,2,26,0,'#ffd954');
 }
 // Roof rim, skylight/AC & crisp workshop signage
 box(-37,-33,74,46,H-1,3,'#fff0cc','#3775b5','#244a75');
 plane(-34,-30,68,40,H+2,snowy?'#eaf5fd':'#8fa0ad',rim);
 box(-20,-10,40,8,H+2,6,'#fff4d1','#e65645','#a63332');
 const [wx,wy]=iso(0,-6,H+6);
 rect(wx-6,wy-2,12,3,'#fff6d6');oval(wx-6,wy-1,2,2,'#fff6d6');oval(wx+6,wy-1,2,2,'#fff6d6');
 // Tiny parked car being serviced outside bay
 const [cx,cy]=iso(-17,24);
 g.save();g.translate(cx,cy);car(l%5);g.restore();
 // Stack of tires & oil drum
 for(const [tx,ty] of [[30,22],[32,26]]){
  const [x,y]=iso(tx,ty);oval(x,y,4,3,ink);oval(x,y-2,4,3,'#4a525e');oval(x,y-2,2,1,'#8f9ba6');
 }
 if(l>=2)ac(20,-20,H+2);
}
function w2ParkingLot(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 // Full 2x2 organized parking lot
 plane(-45,-45,90,90,0,snowy?'#8897a6':'#46505e','#323b47');
 // Perimeter curbs
 for(const [u,v,w,d] of [[-44,-44,88,3],[-44,41,88,3],[-44,-44,3,88],[41,-44,3,88]]){
  box(u,v,w,d,0,2,'#ece8dc','#c9c3b4','#969082');
 }
 // Parking bay stripes
 for(let i=-32;i<=28;i+=15){
  plane(i,-36,2,24,0,'#f7f9ef');
  plane(i,12,2,24,0,'#f7f9ef');
 }
 // Center driving lane arrow
 plane(-30,-1,12,3,0,'#ffd84d');plane(18,-1,12,3,0,'#ffd84d');
 // Parked cars scale with level!
 const spots=[[-24,-24,0],[-9,-24,2],[6,-24,3],[-24,24,1],[21,-24,4],[6,24,0],[-9,24,2]];
 const cnt=Math.min(spots.length,3+l*2);
 for(let i=0;i<cnt;i++){
  const [u,v,col]=spots[i];
  const [x,y]=iso(u,v);
  g.save();g.translate(x,y);car(col);g.restore();
 }
 // Toll booth + boom barrier + blue P sign
 box(22,18,14,14,0,12,'#fff3cf','#4da8d6','#2d6f96');
 pane(0,25,32,4,7,5,1);
 const [bx,by]=iso(12,24);
 rect(bx-2,by-10,4,10,ink);line(bx,by-8,bx-18,by-2,'#ff594d',2);
 const [px,py]=iso(-36,34);
 rect(px-1,py-26,3,27,deep);rect(px-6,py-32,13,11,ink);rect(px-5,py-31,11,9,'#2684d1');
 rect(px-2,py-29,2,5,'#ffffff');rect(px,py-29,3,1,'#ffffff');rect(px,py-27,3,1,'#ffffff');rect(px+2,py-29,1,3,'#ffffff');
}
function w2PostOffice(l){
 shadow(0,1,33,13);
 const H=16+l*5;
 box(-15,-14,30,26,0,H,'#fff3d8','#fff1ce','#c9ab88');
 facade(0,-15,12,0,H-4,30,4,'#f07c2e');
 facade(1,-14,15,0,H-4,26,4,'#c4571f');
 door(-4,12,0,8,11);
 pane(0,-13,12,3,7,7,1);pane(0,5,12,3,8,7,1);
 if(l>=2){for(const a of [-10,4])pane(0,a,12,16,6,5,1)}
 box(-17,-16,34,30,H-1,3,'#ffdf9e','#f07c2e','#b34e1d');
 hip(-17,-16,34,30,H+2,8,7,2);
 // Crisp white envelope emblem above entrance
 const [ex,ey]=iso(0,0,H+12);
 rect(ex-8,ey-5,17,11,ink);rect(ex-7,ey-4,15,9,'#fff9e6');
 line(ex-7,ey-4,ex,ey+1,'#e6563b');line(ex+7,ey-4,ex,ey+1,'#e6563b');
 // Iconic red Indonesian postbox outside
 const [mx,my]=iso(-13,17);
 rect(mx-3,my-11,7,12,ink);rect(mx-2,my-10,5,10,'#e8453c');rect(mx-2,my-8,5,1,'#492f36');
 oval(mx,my-11,3,2,'#ff665c');
 bush(21,5,0);
}
function w2CherryTree(l){
 tree(0,0,3,10+l*2);
 if(l>=2)tree(-14,8,3,7+l);
 if(l>=3)tree(14,6,3,8);
 for(let i=0;i<5+l*2;i++){
  const [px,py]=iso(rand(30)-15,rand(30)-15);
  dot(px,py,'#ffb3c8');
 }
}
function w2Bench(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 plane(-20,-12,40,24,0,snowy?'#dce9f2':'#e9dcba','#bea980');
 seat(-4,0);
 if(l>=2)seat(6,8);
 bush(-17,-2,0);bush(17,2,3);
 if(l>=3)lamp(-15,8);
 flower(...iso(-10,10),'#ff7697');flower(...iso(10,-10),'#ffe46b');
}
function w2Streetlight(l){
 lamp(0,6);
 if(l>=2)lamp(-12,0);
 if(l>=3)lamp(12,0);
 flower(...iso(-8,12),'#ffe46b');flower(...iso(8,12),'#ff92b0');
 bush(-16,6,0);bush(16,6,1);
}
function w2FlowerGarden(l){
 const cols=['#ff6b8b','#ffd84d','#ff9248','#c97dff','#6ee0ff','#fff7cf'];
 for(let u=-16;u<=12;u+=9)for(let v=-14;v<=10;v+=12){
  box(u,v,7,9,0,2,'#82c451','#9f6840','#75452d');
  for(let i=0;i<3+l;i++){
   const [fx,fy]=iso(u+2+rand(4),v+2+rand(6),2);
   flower(fx,fy,pick(cols));
  }
 }
 if(l>=2)seat(0,12);
 if(l>=3)bush(-19,-4,3);
}
function w2Playground(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 plane(-44,-44,88,88,0,snowy?'#dce8f2':'#e9dcba','#c2b088');
 plane(-38,-38,76,76,0,snowy?'#cfe2ef':'#a3d968',snowy?'#b0c8db':'#7ab34d');
 // Wooden perimeter fence posts
 for(let i=-38;i<=38;i+=12){
  if(i>-10&&i<10)continue;
  const [fx,fy]=iso(i,38);rect(fx-1,fy-5,2,6,ink);rect(fx,fy-4,1,4,'#d99c61');
 }
 // Sandbox corner
 box(-34,8,24,22,0,2,'#f7e2a4','#b87a46','#8a5330');
 dot(...iso(-24,18,2),'#ff6670');dot(...iso(-18,22,2),'#4dc3f0');
 // Colorful slide tower
 box(-28,-28,20,20,0,16,'#ffe17d','#ff7661','#cc4a42');
 hip(-30,-30,24,24,16,8,6,1);
 // Slide chute
 poly([iso(-10,-16,12),iso(6,-16,0),iso(6,-8,0),iso(-10,-8,12)],'#ffd247',ink);
 // Swing set
 const [s1x,s1y]=iso(12,-28),[s2x,s2y]=iso(34,-28);
 line(s1x,s1y,s1x,s1y-22,ink,3);line(s2x,s2y,s2x,s2y-22,ink,3);
 line(s1x,s1y-22,s2x,s2y-22,ink,3);line(s1x,s1y-22,s2x,s2y-22,'#50c4e8',1);
 for(const t of [.32,.68]){
  const rx=Math.round(s1x+(s2x-s1x)*t),ry=Math.round(s1y+(s2y-s1y)*t);
  line(rx,ry-22,rx,ry-6,ink);rect(rx-3,ry-6,6,2,'#f25c54');
 }
 // Seesaw
 const [ax,ay]=iso(10,18),[bx,by]=iso(30,26);
 line(ax,ay-4,bx,by-8,'#58ba62',3);
 rect(Math.round((ax+bx)/2)-1,Math.round((ay+by)/2)-5,3,6,ink);
 if(l>=2)tree(...iso(34,-8),3,9);
 if(l>=3)bush(...iso(-36,-10),0);
}
function w2Treehouse(l){
 shadow(0,2,22,9);
 // Sturdy giant trunk & roots
 rect(-5,-26,11,28,ink);rect(-4,-25,9,26,'#8c4f31');rect(-3,-25,3,25,'#c27d48');
 // Wooden ladder
 for(let y=-22;y<-2;y+=4)rect(-8,y,5,1,'#d99c61');
 line(-8,-24,-8,0,ink);line(-4,-24,-4,0,ink);
 // Lush canopy platform
 crown(-6,-30,13,1);crown(8,-30,12,0);
 // Cozy timber cabin in the branches
 box(-11,-10,20,18,22,13,'#f0d49a','#d9985a','#9e6036');
 pane(0,-5,8,25,6,6,1);
 ridgeRoof(-13,-12,24,22,35,8,0);
 if(l>=2){dot(...iso(-10,10,24),'#ffdd66');dot(...iso(-6,10,23),'#ff7aa2')}
 if(l>=3)crown(0,-44,10,2);
}
function w2Gazebo(l){
 shadow(0,1,24,10);
 // Raised stone octagon deck
 oval(0,0,18,9,ink);oval(0,-1,17,8,'#e8dbc4');
 // 4 timber pillars
 for(const [u,v] of [[-11,-11],[11,-11],[-11,11],[11,11]]){
  const [x,y]=iso(u,v);rect(x-1,y-22,3,22,ink);rect(x,y-21,1,20,'#f2dfba');
 }
 seat(-6,3);
 // Pagoda-like roof
 poly([[0,-40],[22,-22],[0,-13],[-22,-22]],l>=2?'#45a692':'#d9624c',ink);
 poly([[0,-40],[22,-22],[0,-16]],l>=2?'#2c786e':'#a8413a');
 dot(0,-41,'#ffd84d');
 // Warm hanging center lantern
 rect(-1,-20,3,5,ink);rect(0,-19,1,3,'#ffe98a');
 bush(-19,4,3);bush(19,4,0);
}
function w2FishPond(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 plane(-44,-44,88,88,0,snowy?'#e3f1fa':'#86c959',snowy?'#c4dced':undefined);
 // Rock-rimmed oval koi pond
 oval(0,2,42,20,'#6e7b80');
 oval(0,0,39,18,'#2699b8');
 oval(0,0,34,15,'#3ec4d4');
 oval(-4,-2,24,10,'#7ce8ed');
 // Lily pads
 for(const [lx,ly] of [[-18,2],[-12,7],[16,-3],[20,4],[-8,-8]]){
  oval(lx,ly,5,3,'#3c9e51');oval(lx-1,ly-1,4,2,'#62c459');
  if(Math.abs(lx)>14)dot(lx,ly-1,'#ff94b8');
 }
 // Swimming koi fish flecks
 for(const [kx,ky,kc] of [[-6,2,'#ff7744'],[6,5,'#fff7e8'],[10,-4,'#ffbe3b'],[-14,-3,'#ff5544']]){
  rect(kx,ky,3,1,kc);dot(kx+3,ky,kc);
 }
 // Charming arched red wooden footbridge across the pond
 for(let i=-18;i<=18;i+=2){
  const ay=-Math.round(Math.cos(i/18*1.4)*10);
  rect(i,ay-2,3,6,'#853a30');rect(i,ay-3,3,2,'#e85a45');
  if(i%6===0)rect(i,ay-8,2,6,'#5c2824');
 }
 tree(-36,-8,3,10);tree(34,-4,1,9);
 if(l>=2)lamp(24,18);
 if(l>=3)seat(-24,18);
}
function w2FishingPier(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 // Cove terrain + water half
 plane(-44,-44,88,88,0,snowy?'#dbe9f2':'#85c959',snowy?'#bdd4e6':'#5e993f');
 poly([iso(-42,-42),iso(42,-42),iso(42,10),iso(-42,10)],'#28a5c4','#1e7a99');
 for(let i=0;i<18;i++){
  const [wx,wy]=iso(rand(70)-35,rand(40)-36);
  rect(wx,wy,3+rand(4),1,'#96eff5');
 }
 // Wooden pier deck extending over the cove
 for(const u of [-14,10])for(const v of [-28,-8,10]){
  box(u,v,3,3,0,6,'#a36c42','#784829','#54321e');
 }
 box(-16,-30,32,48,5,2,'#deb37c','#b8824c','#8a5c36');
 for(let v=-28;v<=16;v+=4)line(...iso(-16,v,7),...iso(16,v,7),'#b08250');
 // Tiny tackle hut on the bank end
 box(-26,18,22,20,0,14,'#ffeec4','#e3b888','#ab7755');
 ridgeRoof(-28,16,26,24,14,7,1);
 // Fishing rod & moored rowboat
 const [rx,ry]=iso(14,-24,7);
 line(rx,ry,rx+12,ry-12,'#5e3b28',1);line(rx+12,ry-12,rx+12,ry+8,'#eefaff');
 const [bx,by]=iso(-28,-12);
 oval(bx,by+2,11,4,'#7be8f0');poly([[bx-10,by],[bx+10,by-2],[bx+7,by+3],[bx-7,by+3]],'#d96248',ink);
 tree(30,24,0,9);if(l>=2)lamp(...iso(-14,14,7));if(l>=3)seat(...iso(20,28));
}
function w2Statue(l){
 const snowy=typeof isSnow==='function'&&isSnow();
 // Marble octagonal base + tiered pedestal
 oval(0,2,20,10,ink);oval(0,0,19,9,snowy?'#e6f2fa':'#ebe4d4');
 box(-8,-8,16,16,2,10,'#fff7e2','#e3d7be','#b5a78f');
 box(-6,-6,12,12,12,6,'#fff9e8','#f0e5cc','#c2b39c');
 // Golden civic hero sculpture
 const col=l>=3?'#ffe15e':l===2?'#92d6d6':'#d4b46c',sh=l>=3?'#c98c1c':l===2?'#4c8f99':'#8c6b36';
 rect(-4,-32,9,13,ink);rect(-3,-31,7,11,col);rect(1,-31,3,11,sh);
 oval(0,-36,4,4,ink);oval(0,-36,3,3,col);dot(-1,-37,'#fffbe0');
 // Raised arm holding star torch
 line(3,-28,9,-39,ink,3);line(3,-28,9,-39,col,2);
 oval(9,-41,2,2,'#ffe45e');dot(9,-42,'#ffffff');
 bush(-20,4,3);bush(20,4,0);
}
function wave2Tile(t,l,x,y){
 switch(t){
  case 'future_traffic_light':w2TrafficLight();break;
  case 'future_garden_home':w2GardenHome(l);break;
  case 'future_boarding_house':w2BoardingHouse(l);break;
  case 'future_flats':w2Flats(l);break;
  case 'future_ice_cream_stand':w2IceCreamStand(l);break;
  case 'future_florist':w2Florist(l);break;
  case 'future_restaurant':w2Restaurant(l);break;
  case 'future_bookstore':w2Bookstore(l);break;
  case 'future_boutique':w2Boutique(l);break;
  case 'future_salon':w2Salon(l);break;
  case 'future_garage':w2Garage(l);break;
  case 'future_parking_lot':w2ParkingLot(l);break;
  case 'future_post_office':w2PostOffice(l);break;
  case 'future_cherry_tree':w2CherryTree(l);break;
  case 'future_bench':w2Bench(l);break;
  case 'future_streetlight':w2Streetlight(l);break;
  case 'future_flower_garden':w2FlowerGarden(l);break;
  case 'future_playground':w2Playground(l);break;
  case 'future_treehouse':w2Treehouse(l);break;
  case 'future_gazebo':w2Gazebo(l);break;
  case 'future_fish_pond':w2FishPond(l);break;
  case 'future_fishing_pier':w2FishingPier(l);break;
  case 'future_statue':w2Statue(l);break;
 }
}
