'use strict';
let simClock=0;
function record(coords){
 historyList.push({entries:coords.map(([x,y])=>[key(x,y),state.cells[key(x,y)]?{...state.cells[key(x,y)]}:null]),xp:state.xp,built:{...state.built},peak:{...(state.peak||{})},money:state.money});
 if(historyList.length>15)historyList.shift()
}
// A preview never owns or mutates a map cell. Check again at confirmation.
let pending=null,moveUndo=null,lastUndoTick=0;
function clearMoveUndo(){
 moveUndo=null;
 const el=$('undoMove');if(el)el.hidden=true;
}
function updateMoveUndoUI(){
 const el=$('undoMove');if(!el)return;
 if(!moveUndo||Date.now()>=moveUndo.expiresAt){clearMoveUndo();return}
 if(panel||storageBlocked){el.hidden=true;return}
 const left=Math.max(1,Math.ceil((moveUndo.expiresAt-Date.now())/1000));
 el.hidden=false;
 const txt=tr('Undo Move ('+left+'s)','Urungkan Pindah ('+left+'d)');
 if(el.textContent!==txt)el.textContent=txt;
}
function plan(points,t){
 const valid=points.filter(([x,y])=>!isDragRoad(t)||!isRoad(state.cells[key(x,y)]?.t));
 if(!valid.length){sfx('error');toast(tr('Road already exists','Jalan sudah ada'));return}
 for(const pt of valid){
  const msg=reason(state,city,...pt,t);
  if(msg){
   if(t!=='clear'&&!isDragRoad(t))badPreview={pt,t,until:Date.now()+2200};
   sfx('error');toast(msg);return
  }
 }
 let cost=0;
 if(t!=='clear')for(let i=0;i<valid.length;i++)cost+=buildCost(state,t,i);
 if(cost>state.money){sfx('error');toast(tr('Not enough coins for the whole road','Koin belum cukup untuk seluruh jalur'));return}
 return {points:valid,t,cost};
}
function confirmWork(action){
 if(!pending)return;
 if(pending.t==='move'){
  if(action!=='confirmMove')return;
  const fromKey=pending.fromKey,src=state.cells[fromKey],[nx,ny]=pending.points[0];
  const msg=src?moveReason(state,city,src,nx,ny):tr('Building not found','Bangunan tidak ditemukan');
  closeDialog();
  if(msg){toast(msg);return}
  const res=moveCell(state,fromKey,nx,ny);
  if(!res)return;
  moving=null;historyList=[];
  moveUndo={fromKey:res.fromKey,toKey:res.toKey,oldX:res.oldX,oldY:res.oldY,cost:res.cost,expiresAt:Date.now()+10000};
  changed();sfx('move');choose(mode);updateMoveUndoUI();
  const warn=city.use>city.power?tr(' · Low power!',' · Listrik kurang!'):city.use>city.water?tr(' · Low water!',' · Air kurang!'):'';
  toast(tName(res.moved.t)+tr(' moved · ',' dipindahkan · ')+(res.cost?cash(-res.cost)+tr(' coins',' koin'):tr('Free','Gratis'))+warn);
  return;
 }
 if((pending.t==='clear')!==(action==='confirmRemove'))return;
 if(pending.t==='clear'&&selected?.t==='xmas_tree'&&!$('confirmKeepsake')?.checked){
  sfx('error');toast(tr('Check the confirmation box first','Centang konfirmasi penghapusan kenangan dahulu'));return
 }
 const job=plan(pending.points,pending.t);
 closeDialog();
 if(!job)return;
 clearMoveUndo();
 const {points:valid,t}=job;
 const q=objective(state,city),prev=city.level,before=state.money,previousGuide=guideGoal();
 const previousExt=!!(previousGuide&&nextGuideAction(previousGuide).extension);
 record(valid);
 for(const [x,y] of valid)setCell(state,x,y,t);
 changed();
 if(t==='clear')sfx('demolish');else sfx('build',{size:newSize(t),type:t});
 choose(mode);
 if(afterGuideBuild(previousGuide,t,previousExt))return;
 if(!q?.ready&&objective(state,city)?.ready){toast(tr('Quest complete! Claim reward in Quests.','Misi selesai! Ambil hadiah di Misi.'));sfx('win')}
 else if(city.level>prev){sfx('win');toast(tr('Reached Level '+city.level+'!','Naik ke level '+city.level+'!'))}
 else toast((t==='clear'?tr('Removed','Dibongkar'):tName(t)+(valid.length>1?' × '+valid.length:''))+'  ·  '+cash(state.money-before)+tr(' coins',' koin'))
}
function updateReviewDialog(){
 if(!pending)return;
 const job=pending,remove=job.t==='clear',isMove=job.t==='move',isBuild=!remove&&!isMove;
 const isSingleBuild=isBuild&&!isDragRoad(job.t)&&job.points[0];
 const errMsg=isSingleBuild?reason(state,city,job.points[0][0],job.points[0][1],job.t):'';
 const previewOnly=isSingleBuild&&!!errMsg;
 job.previewOnly=previewOnly;
 const amount=remove?price(selected):-job.cost;
 const lowCoins=isBuild&&state.money<job.cost;
 const name=job.label||(job.t==='road'?job.points.length+tr(' road tiles',' ruas jalan'):tName(job.t));
 const icon=job.icon||job.t;
 const priceText=isMove&&amount===0?'<b class="plus">'+tr('Free','Gratis')+'</b>':'<b class="'+(remove?'plus':'minus')+'">'+cash(amount)+'</b>';
 const balanceText=lowCoins?'<span class="minus">'+tr('Short ','Koin kurang ')+fmt(job.cost-state.money)+'</span>':'<span>'+tr('Balance ','Saldo akhir ')+fmt(state.money+amount)+'</span>';
 const heading=previewOnly?tr('Preview ','Pratinjau ')+name+'?':(remove?tr('Remove ','Bongkar '):isMove?tr('Move ','Pindah '):tr('Build ','Bangun '))+name+'?';
 const keepsake=remove&&selected?.t==='xmas_tree';
 const okBtn=remove?btn('confirmRemove',tr('Remove','Bongkar'),'danger'):isMove?btn('confirmMove',tr('Move','Pindah'),'primary'):btn('confirmBuild',tr('Build','Bangun'),'primary');
 const closeLabel=previewOnly?tr('Close','Tutup'):tr('Cancel','Batal');
 const keepsakeBox=keepsake?'<label class="keepsakeCheck"><input type="checkbox" id="confirmKeepsake"><span>'+tr('I am sure I want to remove Christmas Tree ','Saya yakin ingin menghapus kenangan Pohon Natal ')+(selected.year||2026)+'</span></label>':'';
 const lowCoinErr=errMsg==='Not enough coins'||errMsg==='Koin belum cukup';
 const warnText=previewOnly?
  (lowCoinErr?tr('Short '+fmt(job.cost-state.money)+' coins — drag preview to imagine placement.','Koin kurang '+fmt(job.cost-state.money)+' koin — geser pratinjau untuk membayangkan posisinya.'):errMsg):
  (job.warning||'');
 $('dialog').innerHTML='<div class="reviewInfo">'+art(icon,44)+'<div><h2 id="dialogTitle">'+
  heading.replace(tr('Preview ','Pratinjau ')+name+'?',tr('Preview ','Pratinjau ')+name)+'</h2><div class="reviewPrice">'+art('coins',20)+
  priceText+balanceText+'</div></div></div>'+
  actions(btn('close',closeLabel),okBtn)+
  keepsakeBox+
  (warnText?'<div class="warning">'+warnText+'</div>':'');
 if(keepsake){
  const rb=$('dialog').querySelector('[data-do="confirmRemove"]');
  const cb=$('confirmKeepsake');
  rb.disabled=true;
  cb.onchange=()=>{rb.disabled=!cb.checked};
 }else if(isSingleBuild&&previewOnly){
  const bb=$('dialog').querySelector('[data-do="confirmBuild"]');
  if(bb)bb.disabled=true;
 }
}
function review(job,name,icon,warning=''){
 pending={...job,label:name,icon,warning};
 cursor=null;stroke=[];$('toast').hidden=true;
 panel='review';
 $('hud').inert=true;
 $('hud').classList.add('reviewing');
 $('float').hidden=true;
 $('shade').classList.add('review');
 $('shade').hidden=false;
 updateReviewDialog();
 $('dialog').querySelector('[data-do="close"]').focus({preventScroll:true});
}
function movePrompt(b,[nx,ny]){
 const msg=moveReason(state,city,b,nx,ny);
 if(msg){badPreview={pt:[nx,ny],t:'move',until:Date.now()+2200};sfx('error');toast(msg);return}
 const cost=moveCost(b),fromKey=key(b.x,b.y);
 const simCells={...state.cells};
 delete simCells[fromKey];
 simCells[key(nx,ny)]={...b,x:nx,y:ny};
 const after=calculate({...state,cells:simCells});
 const notes=[];
 if(after.use>after.power)notes.push(tr('Not enough power in the city.','Listrik kurang di kota.'));
 if(after.use>after.water)notes.push(tr('Not enough clean water in the city.','Air bersih kurang di kota.'));
 review({points:[[nx,ny]],t:'move',cost,from:b,fromKey},tName(b.t),b.t,notes.join(' '));
}
function buildPrompt(points,t){
 if(isDragRoad(t)){
  const job=plan(points,t);
  if(!job)return;
  const label=t==='road'?job.points.length+tr(job.points.length===1?' road tile':' road tiles',' ruas jalan'):(job.points.length>1?job.points.length+' '+tName(t):tName(t));
  review(job,label,t);
  return
 }
 const pt=points[0];
 if(!pt)return;
 const msg=reason(state,city,pt[0],pt[1],t);
 const cost=buildCost(state,t);
 if(!msg){
  review({points:[pt],t,cost,previewOnly:false},tName(t),t);
  return
 }
 if(msg==='Not enough coins'||msg==='Koin belum cukup'){
  sfx('error');
  review({points:[pt],t,cost,previewOnly:true},tName(t),t,tr('Short '+fmt(cost-state.money)+' coins — drag preview to imagine placement.','Koin kurang '+fmt(cost-state.money)+' koin — geser pratinjau untuk membayangkan posisinya.'));
  return
 }
 badPreview={pt,t,until:Date.now()+2200};
 sfx('error');toast(msg);
}
function removePrompt(b){
 const job=plan([[b.x,b.y]],'clear');
 if(!job)return;
 selected=b;const cells={...state.cells};delete cells[key(b.x,b.y)];
 const after=calculate({...state,cells});
 const cut=Object.values(cells).filter(c=>!isRoad(c.t)&&!(c.t==='hall'&&city.v1)&&city.linked(c.x,c.y,cellSize(c))&&!after.linked(c.x,c.y,cellSize(c))).length;
 review(job,tName(b.t),b.t,cut?cut+tr(' building(s) will lose road access.',' bangunan akan kehilangan akses jalan.'):'')
}
function findLot(){
 const isMove=mode==='move'&&moving,isBridgeTool=mode==='future_bridge';
 const w=isMove?cellSize(moving):mode&&mode!=='clear'&&mode!=='move'?newSize(mode):1;
 let best=Infinity,lot,tilePos;
 for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++){
  if(isMove&&i===moving.x&&j===moving.y)continue;
  if(!city.linked(i,j,w))continue;
  let ok=true;
  for(let dx=0;dx<w&&ok;dx++)for(let dy=0;dy<w&&ok;dy++){
   const occ=city.occ.get(key(i+dx,j+dy));
   const badWater=isBridgeTool?!river(i+dx,j+dy):river(i+dx,j+dy);
   if(!inside(i+dx,j+dy)||badWater||lockedLand(i+dx,j+dy,state)||(occ&&(!isMove||occ!==moving)))ok=false;
  }
  if(!ok)continue;
  if(guideTarget&&i===guideTarget[0]&&j===guideTarget[1])continue;
  const [x,y]=coords(i+(w-1)/2,j+(w-1)/2),d=Math.hypot(x-camera.x,y-camera.y);
  if(d<best&&d>15){best=d;lot=[x,y];tilePos=[i,j]}
 }
 if(!lot){toast(isBridgeTool?tr('Build a road to the riverbank first','Sambungkan jalan ke tepi sungai dahulu'):tr('Extend roads to open new '+w+'×'+w+' land','Perluas jalan untuk membuka lahan '+w+'×'+w+' baru'));return}
 if(guideTarget){focusGuideSpot(tilePos);return}
 [camera.x,camera.y]=lot;cursor=null;
}
function goHome(){
 camera={x:0,y:-6,zoom:1};fit();cursor=null;
}
function zoom(n,x=screen.width/2,y=screen.height/2){
 const a=x/screen.width-.5,b=y/screen.height-.5,oldW=screen.width,oldH=screen.height;
 camera.zoom=clamp(n,.56,1.85);fit();camera.x+=a*(oldW-screen.width);camera.y+=b*(oldH-screen.height);bound()
}
function bound(){
 const [u,v]=unproject(screen.width/2,screen.height/2);
 [camera.x,camera.y]=coords(clamp(u,-15,15),clamp(v,-15,15));
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const count=state.quest===missions.length?42:16;
 for(let i=0;i<count;i++){
  const fx=new Image();fx.src=icon('heart');
  const x=Math.random()*100,y=16+Math.random()*86,size=12+Math.floor(Math.random()*18);
  fx.style.cssText='position:fixed;pointer-events:none;left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size+'px';
  document.body.appendChild(fx);
  const motion=fx.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,offset:.18},{opacity:0,transform:'translateY(-140px)'}],{duration:1350+Math.random()*700,delay:Math.random()*400,fill:'both'});
  motion.onfinish=()=>fx.remove()
 }
}
function handle(action){
 if(pending&&!['close','confirmBuild','confirmRemove','confirmMove'].includes(action))return;
 if(action.startsWith('group-')){
  const arr=groups[action.slice(6)],list=visibleTools(arr);
  const pickTool=list.find(n=>!lockedTeasers[n]&&!levelLocked(n,city.level))||list[0];
  sfx('tap');choose(arr.includes(mode)?null:pickTool);return
 }
 if(action.startsWith('tool-')){
  const t=action.slice(5);
  if(lockedTeasers[t]){sfx('error');toast(tName(t)+' ('+newSize(t)+'×'+newSize(t)+') · '+tr('Coming soon!','Segera hadir!'));return}
  if(levelLocked(t,city.level)){sfx('error');toast(tr('Unlocks at level ','Terbuka di level ')+buildingById[t].level);return}
  if(t==='bundaran_hi'){
   if(city.level<3){sfx('error');toast(tr('HI Roundabout unlocks at Level 3 (now Lv. '+city.level+')','Bundaran HI terbuka di Level 3 (sekarang Lv. '+city.level+')'));return}
   if(activeCount(state,'bundaran_hi')>=1){sfx('error');toast(tr('HI Roundabout is already built','Bundaran HI sudah berdiri di kotamu'));return}
  }
  if(t==='love'&&state.quest<9){sfx('error');toast(tr('Heart Park unlocks on the final quest','Taman Cinta terbuka pada misi terakhir'));return}
  sfx('tap');choose(t);return
 }
 if(action.startsWith('letter-')){sfx('tap');openMail(action.slice(7));return}
 const q=objective(state,city);
 switch(action){
  case 'president':sfx('tap');openGuide();break;
  case 'guideIntro':submitIntro();break;
  case 'guideNext':sfx('tap');followGuide();break;
  case 'guideFunds':sfx('tap');closeDialog();objective(state,city)?.ready?openMission():manage();break;
  case 'happiness':sfx('tap');openHappiness();break;
  case 'natal':sfx('tap');openChristmasEvent();break;
  case 'claimNatal':claimChristmasGift();break;
  case 'newyear':sfx('tap');openNewYearEvent();break;
  case 'claimNewYear':claimNewYearGift();break;
  case 'replayFireworks':replayNewYearFireworks();break;
  case 'placeXmasTree':sfx('tap');placeChristmasTree();break;
  case 'placeHall':{
   if(activeCount(state,'hall')>=1){sfx('error');closeDialog();toast(tr('City Hall is already built','Kantor Wali Kota sudah berdiri'));return}
   sfx('tap');closeDialog();choose('hall');
   toast(tr('City Hall (2×2) is free! Tap a green tile beside a road.','Kantor Wali Kota (2×2) gratis! Ketuk lahan hijau di tepi jalan.'));break;
  }
  case 'weatherFx':toggleWeatherFx();break;
  case 'pause':sfx('tap');paused=!paused;hud();break;
  case 'speed':sfx('tap');speed=speed===1?3:speed===3?8:1;paused=false;hud();break;
  case 'center':sfx('tap');goHome();break;
  case 'landscape':sfx('tap');toggleLandscape();break;
  case 'in':sfx('tap');zoom(camera.zoom*1.2);break;
  case 'out':sfx('tap');zoom(camera.zoom/1.2);break;
  case 'cancel':sfx('close');choose(null);break;
  case 'trayPrev':sfx('tap');scrollTray(-1);break;
  case 'trayNext':sfx('tap');scrollTray(1);break;
  case 'find':sfx('tap');findLot();break;
  case 'undo':{
   const h=historyList.pop();
   if(!h)return;
   clearMoveUndo();
   const hadGuide=!!guideTarget;
   for(const [k,v] of h.entries)if(v)state.cells[k]=v;else delete state.cells[k];
   Object.assign(state,{money:h.money,xp:h.xp,built:h.built,peak:h.peak||initPeak(state)});changed();sfx('undo');choose(mode);
   if(hadGuide&&state.tutorial==='active'){
    const goal=guideGoal(),act=goal&&nextGuideAction(goal);
    if(act?.spot&&act.tool===mode)focusGuideSpot(act.spot);
   }
   toast(tr('Change undone','Perubahan diurungkan'));break
  }
  case 'homeSaveInfo':show(tr('About your save','Tentang simpanan'),'gear',storageHelp()+actions(hasCity(state)?btn('copyCode',tr('Copy save code','Salin kode save')):'',btn('pasteCode',tr('Paste save code','Tempel kode save')),btn('close',tr('Close','Tutup'),'primary')));break;
  case 'homePlay':startFromHome();break;
  case 'homeLoad':startFromHome('load');break;
  case 'homeOpts':startFromHome('opts');break;
  case 'homeAvatar':startFromHome('avatar');break;
  case 'homeHelp':sfx('tap');show(tr('How to play','Cara main'),'quest','<p>'+tr('Click/tap to place roads & buildings, drag to pan, pinch/scroll to zoom. Build homes, utilities, shops, and landmarks to keep your citizens happy!','Ketuk/klik untuk membangun jalan & bangunan, geser untuk menjelajah peta, cubit/scroll untuk zoom. Bangun rumah, listrik, air, toko, dan landmark agar warga bahagia!')+'</p>'+actions(btn('close',tr('Got it','Mengerti'),'primary')));break;
  case 'lang':toggleLang();break;
  case 'collectAll':collectAll();break;
  case 'retrySave':retrySave();break;
  case 'loadLatest':if(saveConflict)location.reload();break;
  case 'settings':sfx('tap');settings();break;
  case 'personal':sfx('tap');personal();break;
  case 'profileSave':personalize();break;
  case 'music':toggleMusic();settings();break;
  case 'audio':toggleSound();settings();break;
  case 'download':sfx('tap');save();download('Happy-Pixel-Public-'+(isEN()?'day-':'hari-')+state.day+'.json',encodeCity(state),'application/json');break;
  case 'import':sfx('tap');$('import').click();break;
  case 'copyCode':{
   sfx('tap');save();
   let code='';
   try{code=encodeSaveCode(state)}catch{toast(tr('Could not create save code','Gagal membuat kode save'));break}
   show(tr('Copy save code','Salin kode save'),'manage',
    '<p>'+tr('Keep this code somewhere safe or paste it on another browser or device (like the standalone page).','Simpan kode ini di tempat aman atau tempel di browser/perangkat lain (seperti versi mandiri).')+'</p>'+
    '<textarea id="saveCodeOut" readonly rows="5">'+esc(code)+'</textarea>'+
    actions(btn('selectCopyCode',tr('Select & copy','Pilih & salin'),'primary'),btn('close',tr('Close','Tutup'))));
   const ta=$('saveCodeOut');
   if(ta){ta.focus();ta.select();}
   navigator.clipboard?.writeText?.(code).then(()=>toast(tr('Save code copied!','Kode save disalin!'))).catch(()=>toast(tr('Select & copy the code below','Pilih & salin kode di bawah')));
   break;
  }
  case 'selectCopyCode':{
   const ta=$('saveCodeOut');
   if(!ta)break;
   ta.focus();ta.select();
   const done=()=>toast(tr('Save code copied!','Kode save disalin!'));
   if(navigator.clipboard?.writeText)navigator.clipboard.writeText(ta.value).then(done).catch(()=>{try{document.execCommand('copy');done()}catch{toast(tr('Press Ctrl+C to copy','Tekan Ctrl+C untuk menyalin'))}});
   else{try{document.execCommand('copy');done()}catch{toast(tr('Press Ctrl+C to copy','Tekan Ctrl+C untuk menyalin'))}}
   break;
  }
  case 'pasteCode':
   sfx('tap');show(tr('Paste save code','Tempel kode save'),'manage',
    '<p>'+tr('Paste your HP3: save code (or JSON backup) below to restore your city.','Tempel kode save HP3: (atau cadangan JSON) di bawah untuk memulihkan kotamu.')+'</p>'+
    '<textarea id="saveCodeIn" rows="5" placeholder="HP3:..."></textarea>'+
    actions(btn('close',tr('Cancel','Batal')),btn('confirmPasteCode',tr('Load city','Muat kota'),'primary')));
   $('saveCodeIn')?.focus();break;
  case 'confirmPasteCode':{
   try{
    const data=decodeSaveCode($('saveCodeIn')?.value);
    confirmLoad(data);
   }catch{sfx('error');toast(tr('Invalid save code','Kode save tidak valid'))}
   break;
  }
  case 'legacy':if(legacyCity)confirmLoad(JSON.parse(JSON.stringify(legacyCity)));break;
  case 'help':
   sfx('tap');show(tr('How to play','Cara main'),'quest',tr(
    '<h3>1. Build roads</h3><p>Tap Road, then tap a tile for one segment. Hold &amp; drag for longer roads. Check the cost and press Build. Keep connecting new segments to your main road.</p><h3>2. Build &amp; grow</h3><p>Pick Homes, Shops, Services, or Parks, then tap a + tile beside a road. Drag with one finger to pan, pinch or scroll to zoom. Tap any building to upgrade, move, or inspect utility coverage.</p><h3>3. Manage needs</h3><p>Check power, water, happiness, and tax rates in Manage. Taxes arrive every midnight, and gold coin bubbles can be harvested straight from roofs.</p><h3>4. Complete quests</h3><p>Claim rewards in Quests. Finish the first nine quests to unlock Heart Park. Reach 1,200 residents in quest 15.</p><small>Space to pause, 1–7 for build tabs, Esc to close. Auto-saves in your browser — export JSON to back up.</small>',
    '<h3>1. Buat jalan</h3><p>Ketuk Jalan, lalu ketuk petak untuk satu ruas. Di HP, tahan lalu tarik untuk beberapa ruas. Cek harga dan tekan Bangun untuk menyetujui. Sambungkan ruas berikutnya ke jalan pertama. Ketuk Selesai untuk kembali ke menu.</p><h3>2. Pilih lahan</h3><p>Ketuk Hunian, pilih Rumah, lalu ketuk petak bertanda + di sisi jalan. Geser dengan satu jari untuk menjelajah. Cubit dengan dua jari untuk zoom. Putar HP ke samping atau pilih Mendatar untuk layar lebar. Ketuk bangunan untuk meningkatkan kapasitasnya.</p><h3>3. Penuhi kebutuhan</h3><p>Lihat kebutuhan dan atur pajak di Kelola. Setiap tengah malam, kota menerima pemasukan setelah dikurangi biaya.</p><h3>4. Selesaikan misi</h3><p>Ambil hadiah di Misi. Selesaikan sembilan misi pertama untuk membuka Taman Cinta. Capai 1.200 warga di misi ke-15.</p><small>Spasi untuk jeda, 1–6 untuk menu bangun, Esc untuk menutup. Kota tersimpan di browser ini. Unduh progres untuk pindah perangkat.</small>')+actions(btn('close',tr('Got it','Mengerti'),'primary')));break;
  case 'mail':sfx('tap');openMail();break;
  case 'claimOffline':claimOfflineReward();break;
  case 'installPWA':installPWA();break;
  case 'quest':sfx('tap');openMission();break;
  case 'go':sfx('tap');closeDialog();if(q.tool){choose(q.tool);if(levelLocked(q.tool,city.level))toast(tr('Unlocks at level ','Terbuka di level ')+buildingById[q.tool].level);else if(innerWidth<611&&!isDragRoad(mode))findLot()}else if(state.quest===4){choose(null);toast(tr('Tap a house, shop, or service building to upgrade it.','Ketuk rumah, toko, atau layanan untuk meningkatkannya.'))}else manage();break;
  case 'claim':{
   const cid='quest-'+state.quest;
   if(q?.ready&&!hasClaimed(cid)){
    markClaimed(cid);
    historyList=[];state.money+=q.reward;state.xp+=q.xp;state.quest++;changed();choose(null);ding(true);celebrate();
    if(state.quest===missions.length){openMission();break}
    show(tr('Quest complete!','Misi selesai!'),'quest','<h3>'+esc(q.name)+'</h3>'+row(tr('Reward received','Hadiah diterima'),coins(q.reward))+row(tr('Experience','Pengalaman'),'+'+q.xp+' XP')+'<p>'+tr('Next quest · ','Misi berikutnya · ')+objective(state,city).name+'</p>'+actions(btn('close',tr('Close','Tutup')),btn('quest',tr('View quests','Lihat misi'),'primary')))
   }break;
  }
  case 'manage':sfx('tap');manage();break;
  case 'apply':Object.assign(state,policy());changed();sfx('build');closeDialog();toast(tr('New tax policy applied','Kebijakan baru diterapkan'));break;
  case 'grant':{
   const gid='grant-'+state.day;
   if(state.money<350&&state.grants!==state.day&&!hasClaimed(gid)){
    markClaimed(gid);state.money+=500;state.grants=state.day;historyList=[];changed();sfx('win');choose(mode);manage()
   }break;
  }
  case 'upgrade':{
   const b=selected;
   if(!b||b.l>=buildingById[b.t].max)break;
   const cost=upgradeFee(b);
   if(state.money<cost){sfx('error');toast(tr('Not enough coins','Koin belum cukup'));$('dialog').querySelector('h2').textContent=tr('Not enough coins','Koin belum cukup');break}
   clearMoveUndo();
   if(!Number.isSafeInteger(state.peakUpgrades))state.peakUpgrades=activeUpgrades(state);
   b.paid=cellPaid(b)+cost;
   b.l++;state.money-=cost;
   const nowUp=activeUpgrades(state);
   if(nowUp>state.peakUpgrades){state.peakUpgrades=nowUp;state.upgrades++;state.xp+=15}
   historyList=[];
   changed();sfx('upgrade');closeDialog();choose(mode);
   toast(objective(state,city)?.ready?tr('Quest complete! Claim your reward.','Misi selesai! Ambil hadiahnya.'):tName(b.t)+tr(' is now Level ',' kini tingkat ')+b.l);break
  }
  case 'startMove':{
   const b=selected;
   if(!canMoveBuilding(city,b)){sfx('error');toast(tr('This building cannot be moved','Bangunan ini tidak bisa dipindahkan'));break}
   sfx('pick');closeDialog();moving=b;choose('move');
   toast(tr('Drag or tap a green tile to move ','Geser atau ketuk lahan hijau untuk memindahkan ')+tName(b.t)+'.');break;
  }
  case 'pickOther':sfx('tap');moving=null;choose('move');break;
  case 'undoMove':{
   if(!moveUndo||Date.now()>=moveUndo.expiresAt){clearMoveUndo();sfx('error');toast(tr('10-second Undo window expired','Batas Undo 10 detik sudah berakhir'));break}
   const cur=state.cells[moveUndo.toKey];
   if(!cur){clearMoveUndo();break}
   const w=cellSize(cur);
   let blocked=false;
   for(let dx=0;dx<w&&!blocked;dx++)for(let dy=0;dy<w&&!blocked;dy++){
    const occ=city.occ.get(key(moveUndo.oldX+dx,moveUndo.oldY+dy));
    if(occ&&occ!==cur)blocked=true;
   }
   if(blocked){clearMoveUndo();sfx('error');toast(tr('Original tile is already occupied','Lokasi asal sudah terisi'));break}
   const {fromKey,toKey,oldX,oldY,cost}=moveUndo;
   const restored={...cur,x:oldX,y:oldY};
   delete state.cells[toKey];
   state.cells[fromKey]=restored;
   state.money+=cost;
   clearMoveUndo();
   changed();sfx('undo');choose(mode);
   toast(tr('Move undone','Pindah diurungkan')+(cost?' · +'+fmt(cost)+tr(' coins refunded',' koin kembali'):''));break;
  }
  case 'storeKeepsake':{
   const b=selected;
   if(!b||b.t!=='xmas_tree')break;
   const yr=b.year||2026;
   if(!state.christmasTree||typeof state.christmasTree!=='object')state.christmasTree={};
   state.christmasTree[String(yr)]=true;
   delete state.cells[key(b.x,b.y)];
   historyList=[];clearMoveUndo();
   closeDialog();changed();sfx('pick');
   toast(typeof tr==='function'?tr('Christmas Tree '+yr+' stored safely! Place it back anytime.','Pohon Natal '+yr+' disimpan ke koleksi! Bisa dipasang lagi kapan saja.'):('Pohon Natal '+yr+' disimpan ke koleksi! Bisa dipasang lagi kapan saja.'));
   break;
  }
  case 'remove':sfx('tap');removePrompt(selected);break;
  case 'confirmBuild':case 'confirmRemove':case 'confirmMove':confirmWork(action);break;
  case 'close':{
   const was=panel;sfx('close');closeDialog();
   if(was!=='offline'&&was!=='president'&&state.offlineReward&&!storageBlocked)openOfflineReward();
   else if(!panel&&typeof checkLiveEvents==='function')checkLiveEvents(true);
   break
  }
 }
}
function startOver(){
 historyList=[];clearMoveUndo();moving=null;paused=false;speed=1;simClock=0;
 closeDialog();choose(null);goHome();changed();resumeGuide()
}
function hit(x,y){
 for(let i=hits.length-1;i>=0;i--){
  const c=hits[i],{W,H,ax,ay,mask}=c.pic;
  const dx=Math.floor(x-c.cx)+ax,dy=Math.floor(y-c.cy)+ay;
  if(dx>=0&&dx<W&&dy>=0&&dy<H&&mask[dy*W+dx])return c.b;
 }
 const [i,j]=unproject(x,y).map(Math.round);
 return city.occ.get(key(i,j))||state.cells[key(i,j)]
}
function tap(x,y){
 if(panel)return;
 const [i,j]=unproject(x,y).map(Math.round);
 if(mode==='clear'){
  const b=hit(x,y);
  if(!b){sfx('error');toast(tr('Select a building or road','Pilih bangunan atau jalan'));return}
  const msg=reason(state,city,b.x,b.y,mode);
  if(msg){sfx('error');toast(msg)}else{sfx('tap');removePrompt(b)}return
 }
 if(mode==='move'){
  if(!moving){
   const b=hit(x,y);
   if(!canMoveBuilding(city,b)){sfx('error');toast(b?tr('This building cannot be moved','Bangunan ini tidak bisa dipindahkan'):tr('Tap a building to move','Ketuk bangunan yang ingin dipindahkan'));return}
   sfx('pick');moving=b;choose('move');
   toast(tr('Pick a green tile to move ','Pilih lahan hijau untuk memindahkan ')+tName(b.t)+' ('+cellSize(b)+'×'+cellSize(b)+').');return
  }
  movePrompt(moving,[i,j]);return
 }
 if(mode){buildPrompt(stroke.length?stroke:[[i,j]],mode);return}
 for(const p of bubbles)if(Math.hypot(p.x-x,p.y-y)<(p.type==='balloon'?23:16)){
  if(p.type==='warn'){sfx('tap');manage()}
  else if(p.type==='heart'){handle('mail')}
  else if(p.type==='collect'){collectBubbleAt(x,y,20,0)}
  else if(!state.collected[p.id]){
   const n=p.type==='balloon'?150:75;historyList=[];state.collected[p.id]=true;state.money+=n;state.xp+=3;
   toast(tr('Daily bonus +'+n+' coins','Hadiah harian +'+n+' koin'));ding(true);changed()
  }
  return
 }
 const b=hit(x,y);
 if(b){sfx('tap');inspect(b);return}
  if(!inside(i,j)||river(i,j)||lockedLand(i,j,state)){sfx('error');toast(river(i,j)?tr('River','Sungai'):lockedLand(i,j,state)?northLockMsg():tr('Outside city border','Di luar batas kota'));return}
 sfx('tap');choose(city.linked(i,j)?'home':'road');cursor=[i,j];
}
function route([x,y],[i,j]){
 const a=[[x,y]];
 while(x!==i){x+=Math.sign(i-x);a.push([x,y])}
 while(y!==j){y+=Math.sign(j-y);a.push([x,y])}
 return a;
}
document.addEventListener('click',e=>{
 const av=e.target.closest('[data-avatar]');
 if(av){
  const wrap=$(av.dataset.target),val=av.dataset.avatar==='male'?'male':'female';
  if(wrap){
   wrap.dataset.value=val;
   wrap.querySelectorAll('[data-avatar]').forEach(el=>{
    const on=el.dataset.avatar===val;
    el.classList.toggle('active',on);
    el.setAttribute('aria-pressed',String(on));
   });
  }
  if(typeof sfx==='function')sfx('tap');
  return;
 }
 const b=e.target.closest('[data-do]');
 if(b)handle(b.dataset.do);
 else if(e.target===$('shade')&&!tutorialModalLocked()&&panel!=='offline')closeDialog()
});
window.onkeydown=e=>{
 if(loadingOpen())return;
 if(e.key==='Escape'){if(panel){if(!tutorialModalLocked()&&panel!=='offline')closeDialog()}else choose(null);return}
 if(panel||!loaded)return;
 if(e.key===' '){e.preventDefault();handle('pause')}
 if('1234567'.includes(e.key))handle('group-'+Object.keys(groups)[+e.key-1]);
 if(e.key==='+'||e.key==='=')handle('in');if(e.key==='-')handle('out')
};
function confirmLoad(data){
 show(tr('Load city?','Muat kota?'),'manage','<p>'+tr('Replace current progress with '+esc(data.name)+' from Day '+data.day+'?','Ganti progres saat ini dengan '+esc(data.name)+' dari hari '+data.day+'?')+'</p>'+actions(btn('close',tr('Cancel','Batal')),'<button id="confirmImport" class="btn primary">'+tr('Load city','Muat kota')+'</button>'));
 $('confirmImport').onclick=()=>{state=data;startOver();toast(tr('City loaded','Kota berhasil dimuat'))}
}
$('import').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>500000)throw Error();
  const data=decodeCity(JSON.parse(await file.text()));
  confirmLoad(data);
 }catch{closeDialog();toast(tr('Could not read save file','File progres tidak dapat dibaca'))}
 e.target.value=''
};

let prevFrame=0,lastEventTick=0;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||now-prevFrame<32)return;
 const dt=prevFrame?Math.min(.2,(now-prevFrame)/1000):0;prevFrame=now;frameDt=dt||.033;
 if(loaded&&now-lastEventTick>=1000){
  lastEventTick=now;
  if(typeof checkLiveEvents==='function')checkLiveEvents(false);
 }
 if(!paused&&!panel&&!loadingOpen()){
  time+=dt*Math.min(speed,2);simClock+=dt*speed;
  if(simClock>=1){
   const prev=state.day;simClock-=1;city=advance(state,5)||calculate(state);
   if(state.day!==prev){historyList=[];choose(mode);toast(tr('Day '+state.day+' · Balance '+fmt(state.money)+' coins','Hari '+state.day+' · Saldo '+fmt(state.money)+' koin'))}
   hud();if(state.day!==prev)save()
  }
 }
 if(moveUndo&&now-lastUndoTick>180){lastUndoTick=now;updateMoveUndoUI()}
 applyPinch();
 if(typeof homeOpen!=='undefined'&&homeOpen&&typeof renderHomeScene==='function')renderHomeScene(dt||.033);
 else render();
}
document.addEventListener('DOMContentLoaded',async()=>{
 if(typeof initLang==='function')initLang();
 splash=$('hpLoading')||[...document.body.children].find(el=>el.tagName==='DIV'&&!el.id&&el.style.zIndex==='99999')||null;
 if(splash){
  const done=()=>{
   if(splash)splash.style.pointerEvents='none';
   if(!$('toast').hidden){clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').hidden=true,2600)}
   if(!homeOpen&&typeof checkLiveEvents==='function')checkLiveEvents(true);
  };
  const mo=new MutationObserver(()=>{if(!splash.isConnected||splash.style.opacity==='0'){mo.disconnect();done()}});
  mo.observe(splash,{attributes:true,attributeFilter:['style']});
  mo.observe(document.body,{childList:true});
 }
 const clean=document.documentElement.cloneNode(true);
 for(const el of clean.querySelectorAll('body > div:not([id]), #hpLoading'))if(el.id==='hpLoading'||el.style.zIndex==='99999')el.remove();
 source='<!doctype html>\n'+clean.outerHTML;
 document.body.inert=true;
 const migrated=await loadState();
 if(typeof initSeasonPrefs==='function')initSeasonPrefs();
 initPWA();initHUD();initUpdates();if(typeof initScheduledLetters==='function')initScheduledLetters();fit();installAutosave();requestAnimationFrame(frame);
 document.body.inert=false;
 if(state.tutorial==='active'&&!storageBlocked&&state.named&&!guideGoal()){state.tutorial='done';updateGuideBadge();save()}
 if(migrated)show(tr('Previous city found','Progres lama ditemukan'),'manage','<p>'+tr('City from Day '+state.day+' loaded. A backup copy remains in Settings.','Kota dari hari '+state.day+' sudah dimuat. Salinan aslinya tetap tersedia di Pengaturan.')+'</p>'+actions(btn('close',tr('Continue','Lanjutkan'),'primary')));
 else if(typeof openHomeScreen==='function')openHomeScreen();
 else if(state.offlineReward&&!storageBlocked)openOfflineReward();
 else resumeGuide();
 if(!splash&&!homeOpen&&typeof checkLiveEvents==='function')checkLiveEvents(true);
 if(gift.broken)toast(tr('Incomplete gift link.','Link hadiah tidak lengkap. Minta link utuh dari pengirim.'));
});

