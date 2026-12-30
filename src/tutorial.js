'use strict';

// The president is a separate, original portrait drawn on the game's pixel grid.
function presidentPortrait(){
 return imageOf(56,56,0,0,()=>{
  const outline='#382535',hair='#51414a',skin='#ffcb91',shade='#d98759',blush='#f28c6d';
  const cream='#fff5d8',navy='#293451',blue='#414f74',red='#f54b42';
  const ny=typeof isNewYear==='function'&&isNewYear();
  if(ny){
   rect(0,0,56,56,'#25305a');rect(0,14,56,27,'#37467a');
   // Festive pixel firework bursts in the night sky
   for(const [fx,fy,c] of [[12,10,'#ffd84d'],[44,9,'#ff7eb6'],[48,21,'#6ee7ff']]){
    dot(fx,fy,'#fff9db');
    rect(fx-3,fy,2,1,c);rect(fx+2,fy,2,1,c);rect(fx,fy-3,1,2,c);rect(fx,fy+2,1,2,c);
    dot(fx-2,fy-2,c);dot(fx+2,fy-2,c);dot(fx-2,fy+2,c);dot(fx+2,fy+2,c);
   }
   for(const [sx,sy] of [[28,5],[34,13],[22,8],[8,20],[52,15]])dot(sx,sy,'#fff9db');
  }else{
   rect(0,0,56,56,'#84d8ef');rect(0,14,56,27,'#a7e5ed');
   rect(36,12,20,5,'#fff9db');rect(41,9,8,5,'#fff9db');rect(49,11,4,3,'#fff9db');
  }
  for(let x=0;x<56;x+=2){
   rect(x,29+Math.round(Math.sin(x*.19)*3),2,29,'#69bda9');
   rect(x,35+Math.round(Math.sin(x*.24)*2),2,28,'#40957d');
  }
  // Flag behind the shoulder
  rect(3,6,2,50,outline);rect(4,6,1,50,'#ffc755');oval(4,5,2,2,'#e49130');dot(3,4,cream);
  for(let x=5;x<25;x++){
   const y=7+Math.round(Math.sin((x-5)/3));
   rect(x,y,1,8,x<10?'#f44140':'#db3345');
   rect(x,y+8,1,8,x<10?cream:'#ffe3c2')
  }
  // Jacket, shirt, narrow tie and lapel medal
  poly([[3,57],[6,48],[9,46],[21,42],[36,42],[48,46],[52,49],[55,57]],navy,outline);
  poly([[7,55],[9,48],[19,44],[14,50],[16,55]],blue);
  poly([[17,45],[23,42],[35,42],[39,46],[33,55],[24,55]],cream,outline);
  poly([[23,41],[24,45],[29,50],[34,45],[35,41]],shade,outline);
  poly([[25,50],[29,48],[32,50],[30,52],[32,56],[26,56],[27,52]],red,'#84303b');
  poly([[14,48],[23,42],[25,56],[16,51],[19,48]],blue,outline);
  poly([[43,48],[35,42],[32,56],[41,51],[38,48]],blue,outline);
  rect(41,48,6,4,outline);rect(42,48,2,3,red);rect(44,48,2,3,cream);
  oval(44,52,2,2,'#85532d');oval(44,52,1,1,'#ffcf3f');dot(44,51,cream);
  // Face and ears
  for(const x of [11,44]){
   oval(x,30,4,5,outline);oval(x,30,3,4,shade);rect(x-1,28,3,3,'#a95b40');
  }
  poly([[11,16],[18,12],[38,12],[45,18],[44,33],[41,39],[35,44],[31,45],[23,44],[17,41],[12,35]],shade,outline);
  poly([[14,19],[37,16],[42,20],[42,33],[39,38],[33,42],[24,42],[17,38],[14,33]],skin);
  rect(18,19,17,3,'#ffdc9e');
  for(const x of [11,41]){
   rect(x,16,5,10,hair);rect(x+1,20,3,9,'#b5a4a0');rect(x+1,21,1,6,'#e4d6b5');
  }
  for(const x of [20,35]){
   rect(x-4,21,8,2,hair);rect(x-2,20,5,1,hair);
   rect(x-6,25,13,6,outline);rect(x-5,24,11,9,outline);rect(x-4,32,9,2,outline);
   rect(x-5,26,11,4,'#ffebb9');rect(x-4,25,9,7,'#ffdcab');rect(x-3,32,7,1,shade);
   rect(x-4,26,3,2,cream);rect(x-1,26,3,5,outline);dot(x,26,cream);
   rect(x-3,34,5,2,blush);
  }
  rect(25,26,6,2,outline);rect(27,31,2,3,shade);rect(26,33,4,1,'#c3734c');
  rect(22,37,11,2,'#813844');rect(24,39,7,1,'#a84b3b');rect(23,37,9,1,cream);
  dot(21,36,hair);dot(33,36,hair);
  // Peci (or festive Santa hat during Christmas!)
  if(typeof isChristmas==='function'&&isChristmas()){
   poly([[10,17],[13,7],[24,2],[38,3],[44,8],[46,17]],'#d9323f',outline);
   poly([[14,8],[24,4],[36,5],[39,9]],'#ff5a62');
   rect(10,14,36,5,outline);rect(11,15,34,3,'#fffef6');rect(12,17,32,1,'#d9e6f2');
   oval(45,10,4,4,outline);oval(45,10,3,3,'#fffef6');dot(44,9,'#ffffff');
  }else{
   poly([[10,18],[11,10],[14,6],[22,4],[34,4],[41,6],[44,9],[46,18]],'#222036',outline);
   poly([[13,10],[16,7],[22,6],[34,6],[41,8],[39,10]],'#45405a');
   rect(13,11,29,5,'#343047');rect(14,12,5,4,'#413d58');
   rect(11,17,34,2,outline);rect(16,19,24,1,'#a95f42');
  }
 })
}

const guideSteps=[
 {title:'Jalan pertama',tools:['road'],count:1},
 {title:'Kantor Wali Kota',tools:['hall'],count:1},
 {title:'Tiga rumah',tools:['home'],count:3},
 {title:'Air dan listrik',tools:['pump','power'],count:2},
 {title:'Warung',tools:['stall'],count:1},
 {title:'Taman warga',tools:['park'],count:1},
 {title:'Klinik',tools:['clinic'],count:1}
];
let guideTarget=null;
const tutorialModalLocked=()=>panel==='president'&&(!state.named||!!guideGoal());

// Derive progress from connected buildings, including those built before this update.
function guideGoal(){
 for(const [index,step] of guideSteps.entries()){
  const have=t=>t==='road'?city.net.size:(city.count[t]||0)+(t==='pump'?city.count.water||0:t==='stall'?city.count.shop||0:0);
  const progress=step.tools.length===1?have(step.tools[0]):step.tools.filter(t=>have(t)>0).length;
  if(progress<step.count){
   const tool=step.tools.find(t=>!have(t))||step.tools[0];
   return {...step,tool,index,progress}
  }
 }
 return null;
}
function updateGuideBadge(){
 const el=$('presidentGuide');
 const goal=state.tutorial==='active'?(state.named?guideGoal():{tool:'road',count:1,progress:0,intro:true}):null;
 el.hidden=!goal;
 if(!goal)return;
 const label=goal.intro?tr('Say hi first','Kenalan dulu'):(goal.tool==='home'?tr('House','Rumah'):tName(goal.tool))+(goal.count>1?' '+goal.progress+'/'+goal.count:'');
 if(el.dataset.label===label)return;
 el.dataset.label=label;
 el.setAttribute('aria-label','Panduan Presiden · '+label);
 el.innerHTML=art('president',32)+'<span>'+label+'</span><b>?</b>'
}
function guideSites(w=1){
 const spots=new Map();
 for(const k of city.net){
  const b=state.cells[k];
  if(!b)continue;
  for(const [i,j] of dirs){
   const tx=b.x+i,ty=b.y+j;
   for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
    const ax=tx-dx,ay=ty-dy,ak=key(ax,ay);
    if(spots.has(ak))continue;
    let ok=true;
    for(let ox=0;ox<w&&ok;ox++)for(let oy=0;oy<w&&ok;oy++){
     const cx=ax+ox,cy=ay+oy;
     if(!inside(cx,cy)||river(cx,cy)||lockedLand(cx,cy,state)||city.occ.has(key(cx,cy)))ok=false;
    }
    if(ok)spots.set(ak,[ax,ay]);
   }
  }
 }
 return [...spots.values()].sort(([x,y],[i,j])=>Math.hypot(x+(w-1)/2,y+(w-1)/2)-Math.hypot(i+(w-1)/2,j+(w-1)/2))
}
function nextGuideAction(goal){
 if(goal.tool==='road'){
  const starter=[[-2,0],[-1,0],[0,0],[1,0]];
  const ready=starter.every(([x,y])=>!city.occ.has(key(x,y)))&&state.money>=4*types.road[1];
  return {tool:'road',road:ready?starter:null}
 }
 const w=newSize(goal.tool),sites=guideSites(w),sites1=w>1?guideSites(1):sites;
 const missing=goal.count-goal.progress+guideSteps.length-1-goal.index;
 if(sites.length===0){
  if(sites1.length>0)return {tool:'road',extension:true,road:[sites1[0]]};
  return {tool:'clear',blocked:true};
 }
 // Keep an exit open when a player starts with just one road segment.
 if(sites1.length===1&&missing>1)return {tool:'road',extension:true,road:sites1};
 return {tool:goal.tool,spot:sites[0]}
}
function guideSpeech(goal,action){
 const mayor=esc(state.mayor);
 if(action.blocked)return tr('Every roadside tile is full. Remove one building beside a road to open space, then tap my portrait again.','Semua sisi jalan sudah terisi. Bongkar satu bangunan di tepi jalan untuk membuka jalur baru, lalu ketuk potretku lagi.');
 if(action.extension)return tr('We need more room. Connect one more road tile at the end so there is space for the next building.','Kita perlu lahan tambahan. Sambungkan satu ruas jalan di petak terakhir agar masih ada tempat untuk bangunan berikutnya.');
 switch(goal.tool){
  case 'road':return action.road?
    tr('Welcome, Mayor '+mayor+'! I prepared a 4-tile starter road. Check the cost, then tap <b>Build</b>. Later, hold and drag for long roads.','Selamat datang, Wali Kota '+mayor+'! Aku siapkan jalur 4 ruas. Periksa biayanya, lalu pilih <b>Bangun</b>. Nanti, tahan dan tarik untuk menyambung jalan.'):
    tr('Mayor '+mayor+', tap an empty tile for one road segment. Hold & drag for longer roads, then tap <b>Build</b>.','Wali Kota '+mayor+', ketuk lahan kosong untuk satu ruas jalan. Untuk jalan panjang, tahan lalu tarik. Pilih <b>Bangun</b> setelah melihat biayanya.');
  case 'hall':return tr('Roads are ready! Your first building is <b>City Hall</b> (2×2, <b>free</b>) — it evolves as your city levels up. Tap the yellow tile (green means clear), then tap <b>Build</b>.','Jalan sudah siap! Bangunan pertamamu adalah <b>Kantor Wali Kota</b> (ukuran 2×2, <b>gratis</b>) yang tampilannya ikut naik bersama level kota. Ketuk petak kuning (hijau berarti pas), lalu pilih <b>Bangun</b>.');
  case 'home':return (goal.progress?tr('We already have '+goal.progress+' house(s). Build <b>'+(3-goal.progress)+' more</b>.','Kita sudah punya '+goal.progress+' rumah. Bangun <b>'+(3-goal.progress)+' rumah lagi</b>.'):tr('City Hall is up! Now build <b>3 houses</b> beside the road.','Kantor Wali Kota sudah berdiri! Mari bangun <b>3 rumah</b> di tepi jalan.'))+
    tr(' Tap the yellow tile, then <b>Build</b> each house.',' Ketuk petak kuning, lalu pilih <b>Bangun</b> untuk setiap rumah.');
  case 'pump':return goal.progress?tr('Power is ready! Build a <b>Water Pump</b> for clean water.','Listrik sudah tersedia. Bangun <b>pompa air</b> agar warga mendapat air bersih.'):
    tr('Homes are ready, but citizens need water & power before moving in. Let’s build a <b>Water Pump</b> first.','Rumah sudah siap, tapi warga butuh air dan listrik sebelum pindah. Kita mulai dengan <b>pompa air</b> di tepi jalan.');
  case 'power':return tr('Water is flowing! Now build a <b>Wind Turbine</b> to supply clean electricity.','Air sudah mengalir. Sekarang bangun <b>PLTB</b>. Kincir anginnya menghasilkan listrik untuk rumah warga.');
  case 'stall':return tr('Citizens need jobs. Open a <b>Food Stall</b> beside the road for 10 jobs and extra income.','Warga perlu pekerjaan. Buka <b>warung</b> di tepi jalan untuk menyediakan 10 lapangan kerja dan menambah pemasukan kota.');
  case 'park':return tr('After work, citizens love to relax. Build a cherry blossom <b>Park</b> near their homes.','Sepulang kerja, warga butuh tempat bersantai. Bangun <b>taman</b> dengan pohon sakura di dekat rumah mereka.');
  case 'clinic':return tr('One last task, Mayor '+mayor+'! Build a <b>Clinic</b> (2×2) to keep everyone healthy.','Satu tugas terakhir, Wali Kota '+mayor+'! Bangun <b>klinik</b> (2×2) agar warga bisa berobat di kota sendiri.');
 }
}
function submitIntro(){
 const mayor=$('introMayor')?.value.trim()||'';
 const name=$('introCity')?.value.trim()||'';
 const err=$('introErr');
 if(!mayor||!name){
  if(err)err.textContent=!mayor?tr('Please enter your mayor name first!','Isi nama wali kota dulu, ya!'):tr('Please enter your city name first!','Isi nama kotamu dulu, ya!');
  (!mayor?$('introMayor'):$('introCity'))?.focus();
  return
 }
 state.mayor=mayor.slice(0,24);
 state.name=name.slice(0,22);
 state.avatar=$('introAvatar')?.dataset.value==='male'?'male':'female';
 state.named=true;
 changed();ding(true);
 openGuide();
}
function openGuide(){
 if(pending)return;
 closeDialog();choose(null);$('toast').hidden=true;
 if(!state.named){
  panel='president';
  $('shade').classList.add('presidentDialog');
  $('shade').hidden=false;
  const dots=guideSteps.map(()=>'<i></i>').join('');
  $('dialog').innerHTML='<div class="presidentContent"><div class="presidentImage">'+art('president',120)+'</div>'+
   '<div class="presidentText"><div class="presidentTop"><span class="speaker">'+tr('President Bima','Presiden Bima')+'</span><div class="progressDots">'+dots+'</div>'+langToggleBtn()+'</div>'+
   '<h2 id="dialogTitle">'+tr('Hello, Mayor!','Halo, Wali Kota!')+'</h2><p>'+tr('Pick your mayor avatar, then enter your name and city name!','Pilih karakter wali kota, lalu isi namamu dan nama kotamu!')+'</p>'+
   avatarPickerHtml(state.avatar||'female','introAvatar')+
   '<div class="introForm"><label>'+tr('Mayor name','Nama wali kota')+'<input id="introMayor" maxlength="24" autocomplete="off" placeholder="'+tr('Your name…','Masukkan namamu…')+'" value="'+esc(state.mayor)+'"></label>'+
   '<label>'+tr('City name','Nama kota')+'<input id="introCity" maxlength="22" autocomplete="off" placeholder="'+tr('e.g. Sunny Bay…','Contoh: Kota Bahagia…')+'" value="'+esc(state.name===GAME_TITLE?'':state.name)+'"></label>'+
   '<small id="introErr" class="minus" aria-live="polite"></small></div></div></div>'+
   '<div class="presidentActions">'+btn('guideIntro',tr('Start building','Mulai membangun'),'primary')+'</div>';
  for(const id of ['introMayor','introCity'])$(id)?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitIntro()}});
  return;
 }
 const goal=guideGoal(),action=goal&&nextGuideAction(goal);
 const completed=!goal;
 state.tutorial=completed?'done':'active';updateGuideBadge();save();
 const step=completed?guideSteps.length:goal.index+1;
 const title=completed?tr('Your city is ready!','Kota kita siap!'):action.extension||action.blocked?tr('Extend road','Perluas jalan'):tName(goal.tool);
 const bonusNote=hasClaimed('tutorial-bonus')?tr(' I also sent a <b>+1,000 coin</b> starter grant to help you grow.',' Aku juga sudah kirim dana pembukaan kota <b>+1.000 koin</b> untuk modalmu berkembang.'):'';
 let text=completed?tr('Thank you, Mayor '+esc(state.mayor)+'! City Hall, three houses, water, power, food stall, park, and clinic are all connected.'+bonusNote+' The city is yours — check <b>Quests</b> for your next goal.','Terima kasih, Wali Kota '+esc(state.mayor)+'! Kantor Wali Kota, tiga rumah, air, listrik, toko, taman, dan klinik sudah terhubung.'+bonusNote+' Sekarang kota ini milikmu. Lihat <b>Misi</b> untuk tantangan berikutnya.'):guideSpeech(goal,action);
 let main=btn('close',tr('Keep playing','Lanjut bermain'),'primary');
 if(!completed){
  let cost=0;
  for(let i=0;i<(action.road?.length||1);i++)cost+=buildCost(state,action.tool,i);
  const low=state.money<cost;
  const label=action.road?tr('Preview road','Lihat jalur'):action.blocked?tr('Pick building','Pilih bangunan'):tr('Pick ','Pilih ')+tName(action.tool);
  if(low)text+=tr(' Not enough coins. ',' Koin belum cukup. ')+(objective(state,city)?.ready?tr('Claim your quest reward first.','Ambil hadiah misi dahulu.'):tr('Check your budget in Manage.','Periksa anggaran di Kelola.'));
  main=low?btn('guideFunds',objective(state,city)?.ready?tr('View quests','Lihat misi'):tr('Manage city','Kelola kota'),'primary'):
   btn('guideNext',art(action.tool,28)+label,'primary');
 }
 const steps=guideSteps.map((s,i)=>'<i class="'+(completed||i+1<step?'passed':i+1===step?'current':'')+'"></i>').join('');
 panel='president';
 $('shade').classList.add('presidentDialog');
 $('shade').hidden=false;
 $('dialog').innerHTML='<div class="presidentContent"><div class="presidentImage">'+art('president',120)+'</div>'+
  '<div class="presidentText"><div class="presidentTop"><span class="speaker">'+tr('President Bima','Presiden Bima')+'</span><div class="progressDots">'+steps+'</div><small>'+step+' / '+guideSteps.length+'</small></div>'+
  '<h2 id="dialogTitle">'+title+'</h2><p>'+text+'</p></div></div>'+
  '<div class="presidentActions">'+main+'</div>';
}
function resumeGuide(){
 if(state.tutorial!=='active'||storageBlocked)return;
 if(state.named&&!guideGoal()){state.tutorial='done';updateGuideBadge();save();return}
 openGuide()
}
function focusGuideSpot(pt){
 guideTarget=pt;
 [camera.x,camera.y]=coords(...pt);
 cursor=null;
 const w=mode?newSize(mode):1;
 // Keep the target clear of the construction tray on short landscape screens.
 const ceiling=$('presidentGuide').getBoundingClientRect().bottom;
 const buildBox=$('build').getBoundingClientRect();
 const floor=buildBox.height?buildBox.top:innerHeight;
 const aim=Math.min(innerHeight*.5,(ceiling+floor)*.5,floor-(w>1?52:42));
 camera.y+=(innerHeight*.5-aim)*screen.height/innerHeight;
}
function followGuide(){
 const goal=guideGoal();closeDialog();
 if(!goal)return;
 const a=nextGuideAction(goal);
 choose(a.tool);
 if(a.road){
  if(a.extension)focusGuideSpot(a.road[0]);
  else goHome();
  buildPrompt(a.road,'road');
 }else if(a.spot)focusGuideSpot(a.spot);
}
function afterGuideBuild(previous,t,extended=false){
 if(state.tutorial!=='active'||!previous)return false;
 const next=guideGoal();
 if(!next||next.index!==previous.index||next.tool!==previous.tool||(t==='road'&&extended)||(next.progress>previous.progress&&next.tool!==t)){
  if(!next){
   if(typeof hasClaimed==='function'&&!hasClaimed('tutorial-bonus')){
    markClaimed('tutorial-bonus');state.money+=1000;historyList=[];changed();
   }
   ding(true);celebrate()
  }
  openGuide();return true
 }
 if(next.tool===t&&next.progress>previous.progress){
  const action=nextGuideAction(next);
  if(action.spot)focusGuideSpot(action.spot);
  else openGuide();
  return true
 }
 return false;
}
function drawGuideTarget(){
 if(!guideTarget||panel||state.tutorial!=='active'||stroke.length)return;
 const w=mode?newSize(mode):1;
 for(let dx=0;dx<w;dx++)for(let dy=0;dy<w;dy++){
  const [tx,ty]=project(guideTarget[0]+dx,guideTarget[1]+dy);
  const dm=[[tx,ty-23],[tx+46,ty],[tx,ty+23],[tx-46,ty]];
  poly(dm,dx===0&&dy===0?'#fff07287':'#7cf07866',dx===0&&dy===0?'#8d521c':'#247a38');
  path([...dm,dm[0]],dx===0&&dy===0?'#fff59c':'#a8ffa2',2);
 }
 const [x,y]=project(...guideTarget);
 oval(x,y,11,11,'#783f2c');oval(x,y,10,10,'#ffb025');oval(x,y-1,9,8,'#ffdb46');
 rect(x-6,y-2,13,4,'#713b2e');rect(x-2,y-6,4,13,'#713b2e');
 const top=y-23+Math.round(Math.sin(time*4)*2);
 poly([[x-6,top-3],[x+6,top-3],[x,top+3]],'#fff17e','#7c432b');
}

