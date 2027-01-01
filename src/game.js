'use strict';
const $=s=>document.getElementById(s);
let source;
const online=/^https?:$/.test(location.protocol);
function readGift(){
 const baked=JSON.parse($('gift').textContent);
 if(!online||!location.hash.startsWith('#hadiah='))return baked;
 try{
  const payload=location.hash.slice(8);
  if(!/^[\w-]{1,6000}$/.test(payload))throw Error();
  const raw=atob(payload.replaceAll('-','+').replaceAll('_','/'));
  const [id,name,mayor,note]=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
  if(!Number.isSafeInteger(id)||id<=0||![name,mayor,note].every((s,i)=>typeof s==='string'&&s.length<=[22,24,800][i]))throw Error();
  return {id,name,mayor,note:note||greeting};
 }catch{return {...baked,broken:true}}
}
const gift=readGift(),slot='original';
const cityTitle=name=>!name||name==='Kota Amora'?GAME_TITLE:name;
const mayorAvatar=(s=state)=>s?.avatar==='male'?'avatar_m':'avatar_f';
const avatarPickerHtml=(cur='female',id='avatarPick')=>'<div class="avatarPick" id="'+id+'" data-value="'+(cur==='male'?'male':'female')+'" role="radiogroup" aria-label="'+tr('Choose mayor avatar','Pilih karakter wali kota')+'">'+
 '<button type="button" class="avatarOpt'+(cur!=='male'?' active':'')+'" data-avatar="female" data-target="'+id+'" aria-pressed="'+(cur!=='male')+'">'+art('avatar_f',38)+'<span>'+tr('Female','Cewe')+'</span></button>'+
 '<button type="button" class="avatarOpt'+(cur==='male'?' active':'')+'" data-avatar="male" data-target="'+id+'" aria-pressed="'+(cur==='male')+'">'+art('avatar_m',38)+'<span>'+tr('Male','Cowo')+'</span></button>'+
 '</div>';
const custom=()=>({name:cityTitle(gift.name),mayor:gift.mayor||'',note:gift.note||greeting});
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(act,text,cls='')=>'<button class="btn '+cls+'" data-do="'+act+'">'+text+'</button>';
const row=(name,v,cls='')=>'<div class="row"><span>'+name+'</span><b class="'+cls+'">'+v+'</b></div>';
const actions=(...list)=>'<div class="actions">'+list.join('')+'</div>';
const coins=v=>'<span class="cost">'+art('coins',19)+fmt(v)+'</span>';
const meter=(v,n)=>'<div class="line"><span class="bar"><i style="width:'+clamp(100*v/n,0,100)+'%"></i></span><b>'+v+' / '+n+'</b></div>';
let speed=1,paused=false,panel=null,historyList=[],noticeTimer,storageOK=true,splash=null;
const loadingOpen=()=>!!(splash&&splash.isConnected&&splash.style.opacity!=='0');
function happyFace(s=state,m=city){
 return !s.pop?'happy_ok':m.happy>=75?'happy':m.happy>=45?'happy_ok':'happy_bad';
}
function toast(str){
 $('toast').textContent=str;$('toast').hidden=false;clearTimeout(noticeTimer);
 if(!loadingOpen())noticeTimer=setTimeout(()=>$('toast').hidden=true,2600)
}
function changed(){
 city=calculate(state);
 bubbles=bubbles.filter(p=>p.type!=='collect'||p.owner===state.cells[p.id]&&readyToCollect(p.owner));
 hud();save();
}
function initHUD(){
 const favicon=document.createElement('link');
 favicon.rel='icon';favicon.href=icon('heart');document.head.appendChild(favicon);
 $('face').innerHTML=art(mayorAvatar(),58);$('edit').innerHTML=art('pencil',20);
 $('xpHeart').innerHTML=art('heart',24);
 $('settings').innerHTML=art('gear',37);$('center').innerHTML=art('center',32);
 $('stats').innerHTML=['coins','people','happy'].map((t,i)=>'<button class="panel stat" title="'+[tr('Finances','Keuangan'),tr('Population','Penduduk'),tr('Happiness','Kepuasan warga')][i]+'" data-do="'+(i===2?'happiness':'manage')+'">'+(i===2?'<span id="happyIcon">'+art(happyFace())+'</span>':art(t))+'<span id="stat'+i+'"></span></button>').join('');
 $('stats').firstElementChild.insertAdjacentHTML('afterend','<button class="panel" id="collectAll" data-do="collectAll" disabled><span>'+tr('Collect all','Ambil Semua')+'</span><b id="readyCount" hidden></b></button>');
 $('quick').innerHTML=[['quest',tr('Quests','Misi')],['mail',tr('Mail','Surat')],['manage',tr('Manage','Kelola')]].map(([id,name])=>'<button class="panel" data-do="'+id+'">'+art(id)+name+'<span class="badge" id="dot'+id+'" hidden></span></button>').join('');
 $('dock').innerHTML=Object.entries(groups).map(([name,a],i)=>'<button data-do="group-'+name+'" data-group="'+name+'" title="'+tGroup(name)+' ('+(i+1)+')">'+art(['road','home','shop','clinic','park','move','clear'][i])+tGroup(name)+'</button>').join('');
 hud()
}
function hud(){
 const s=state,m=city,q=objective(s,m);
 document.title=GAME_TITLE+' · '+(s.name===GAME_TITLE?tr('Your Cozy City','Kota impianmu'):s.name);
 $('cityName').textContent=s.name;
 $('cityName').style.fontSize=clamp(333/s.name.length,18,34)+'px';
 const av=mayorAvatar(s);
 if($('face')&&$('face').dataset.av!==av){$('face').dataset.av=av;$('face').innerHTML=art(av,58)}
 $('lvl').textContent='Lv. '+m.level;$('xp').style.width=s.xp%100+'%';
 $('profile').title=tr('Mayor ','Wali Kota ')+(s.mayor||tr('New','Baru'))+' · '+s.xp%100+'/100 XP · '+tr('Edit profile','Ubah profil');
 refreshHarvest();
 $('stat0').textContent=fmt(s.money);$('stat1').textContent=fmt(s.pop);$('stat2').textContent=s.pop?m.happy+'%':'–';
 const face=happyFace(s,m);
 if($('happyIcon')&&$('happyIcon').dataset.face!==face){$('happyIcon').dataset.face=face;$('happyIcon').innerHTML=art(face)}
 $('weather').innerHTML=art(s.minute>=1080||s.minute<360?'moon':'sun',35);
 const pad=n=>String(n).padStart(2,'0');
 $('day').innerHTML='<strong>'+tr('Day ','Hari ')+s.day+'</strong><b>'+pad(Math.floor(s.minute/60))+'.'+pad(s.minute%60)+'</b>';
 $('pause').innerHTML='<i class="'+(paused?'play':'pause')+'"></i>';$('pause').setAttribute('aria-label',paused?tr('Resume','Lanjut'):tr('Pause','Jeda'));
 $('pause').title=tr('Pause or resume (Space)','Jeda atau lanjut (Spasi)');
 $('speed').classList.toggle('on',speed>1);$('speed').setAttribute('aria-label',tr('Game speed '+speed+'x','Kecepatan '+speed+' kali'));
 $('speed').title=tr('Game speed','Kecepatan waktu');
 $('settings').title=tr('Settings','Pengaturan');$('settings').setAttribute('aria-label',tr('Settings','Pengaturan'));
 $('center').title=tr('Back to city center','Kembali ke pusat kota');$('center').setAttribute('aria-label',tr('Back to city center','Kembali ke pusat kota'));
 $('speed').innerHTML=speed===1?'<i class="play"></i><i class="play"></i>':speed+'×';
 $('dotquest').hidden=!q;$('dotquest').textContent=q?.ready?'✓':'!';
 const unread=typeof unreadLetters==='function'?unreadLetters().length:(s.read?0:1);
 s.read=unread===0;
 $('dotmail').className=unread>1?'badge':'badge new';
 $('dotmail').textContent=unread>1?String(unread):'';
 $('dotmail').hidden=unread===0;
 $('dotmanage').hidden=!m.inactive.size&&!m.isolated&&m.use<=Math.min(m.power,m.water)&&m.netIncome>=0;$('dotmanage').textContent='!';
 updateGuideBadge();
 if(typeof updateEventBadge==='function')updateEventBadge();
 if(typeof updateMoveUndoUI==='function')updateMoveUndoUI();
 
}
function show(title,id,html){
 restoreInspection();
 if(!panel&&typeof sfx==='function')sfx('open');
 panel=id;$('shade').hidden=false;$('float').hidden=true;
 $('dialog').innerHTML='<div class="heading">'+art(id,38)+'<h2 id="dialogTitle">'+title+'</h2><button aria-label="'+tr('Close','Tutup')+'" data-do="close">×</button></div><div class="body">'+html+'</div>';
}
function closeDialog(){
 restoreInspection();
 if(panel==='president'||panel==='natal'||panel==='newyear')$('shade').classList.remove('presidentDialog');
 if(pending){
  pending=null;cursor=null;stroke=[];
  $('shade').classList.remove('review');
  $('hud').classList.remove('reviewing');
  $('hud').inert=false;
 }
 panel=null;selected=null;$('shade').hidden=true
}
function visibleTools(arr){
 return arr.filter(n=>{
  if(n==='xmas_tree')return typeof xmasTreeVisible==='function'&&xmasTreeVisible(state);
  if(n==='hall')return activeCount(state,'hall')===0;
  if((buildingById[n]?.wave||0)>ACTIVE_WAVE+1)return false;
  return true;
 });
}
let trayGroup=null;
function syncTrayArrows(){
 const build=$('build'),el=build?.querySelector('.items');
 const prev=build?.querySelector('.trayNav.prev'),next=build?.querySelector('.trayNav.next');
 if(!el||!prev||!next)return;
 const max=Math.max(0,el.scrollWidth-el.clientWidth),overflow=max>4;
 prev.hidden=!overflow;next.hidden=!overflow;
 prev.disabled=el.scrollLeft<=2;next.disabled=el.scrollLeft>=max-2;
}
function scrollTray(dir){
 const el=$('build')?.querySelector('.items');
 if(!el)return;
 const step=Math.max(160,Math.round(el.clientWidth*.72));
 el.scrollBy({left:dir*step,behavior:'smooth'});
}
function choose(t){
 if(t&&((t==='hall'&&activeCount(state,'hall')>=1)||(t==='xmas_tree'&&pendingTreeYear(state)===null)))t=null;
 if(t!==mode||(guideTarget&&city.occ.has(key(...guideTarget))))guideTarget=null;
 if(t!=='move')moving=null;
 const prevItems=$('build')?.querySelector('.items'),prevScroll=prevItems?prevItems.scrollLeft:0,prevGroup=trayGroup;
 mode=t;cursor=null;stroke=[];badPreview=null;$('build').hidden=!t;$('float').hidden=true;
 screen.classList.toggle('tool',!!t);$('hud').classList.toggle('construct',!!t);
 document.querySelectorAll('#dock button').forEach(el=>el.classList.toggle('active',groups[el.dataset.group||el.textContent]?.includes(t)));
 if(!t){trayGroup=null;return}
 if(t==='xmas_tree'){
  trayGroup=null;
  const yr=pendingTreeYear(state)||2026;
  const label='<div class="cost">'+art('xmas_tree',29)+tName('xmas_tree')+' '+yr+' · <b class="plus">'+tr('Free 🎄','Gratis 🎄')+'</b></div>';
  $('build').innerHTML='<div class="choices">'+label+actions(btn('find',tr('Find lot','Cari lahan')),btn('cancel',tr('Done','Selesai'),'primary'))+'</div><div id="tip">'+tr('Holiday keepsake '+yr+'. 0 upkeep, free to move. Tap a + tile.','Hadiah kenangan Natal '+yr+'. Tidak menghasilkan koin, 0 biaya, dan gratis dipindah. Ketuk petak +.')+'</div>';
  return
 }
 if(t==='move'){
  trayGroup=null;
  const m=moving&&state.cells[key(moving.x,moving.y)]===moving?moving:(moving=null);
  const mc=m?moveCost(m):0,mw=m?cellSize(m):1;
  const label=m?'<div class="cost">'+art(m.t,29)+tName(m.t)+' ('+mw+'×'+mw+') · '+(mc?coins(mc):'<b class="plus">'+tr('Free','Gratis')+'</b>')+'</div>':
   '<div class="cost">'+art('move',29)+tr('Move building','Pindah bangunan')+'</div>';
  const info=m?tr('Drag the building or tap a green tile beside a road. Level & coins stay intact.','Geser bangunan atau ketuk lahan hijau di sisi jalan untuk memindahkannya. Level & koin tetap utuh.'):
   tr('Tap or drag a building to move it. Decor is free; buildings cost 10%–20% by level.','Ketuk atau tarik bangunan yang ingin dipindahkan. Dekorasi gratis; bangunan 10%–20% sesuai tingkat.');
  $('build').innerHTML='<div class="choices">'+label+actions(m?btn('find',tr('Find lot','Cari lahan')):'',m?btn('pickOther',tr('Change','Ganti')):'',btn('cancel',tr('Done','Selesai'),'primary'))+'</div><div id="tip">'+info+'</div>';
  return
 }
 const groupEntry=Object.entries(groups).find(([,v])=>v.includes(t));
 const groupName=groupEntry?groupEntry[0]:null,arr=groupEntry?groupEntry[1]:[];
 const keepScroll=prevGroup===groupName?prevScroll:0;
 trayGroup=groupName;
 const list=visibleTools(arr);
 const card=n=>{
  const sz=newSize(n),teaser=lockedTeasers[n];
  const levelLock=levelLocked(n,city.level);
  const hiOwned=n==='bundaran_hi'&&activeCount(state,'bundaran_hi')>=1;
  const loveLock=n==='love'&&state.quest<9;
  const locked=!!(teaser||levelLock||loveLock);
  const sub=teaser?'<small>Lv. '+teaser.lvl+' · '+tr('Soon','Segera')+'</small>':
   levelLock?'<small>Lv. '+buildingById[n].level+'</small>':
   hiOwned?'<small>'+tr('Placed','Terpasang')+'</small>':
   loveLock?'<small>'+tr('Quest 10','Misi 10')+'</small>':
   n==='hall'?'<small class="plus">'+tr('Free','Gratis')+'</small>':
   n==='xmas_tree'?'<small class="plus">'+tr('Free 🎄','Gratis 🎄')+'</small>':
   coins(buildCost(state,n));
  const tag='<em class="sizeTag">'+sz+'×'+sz+'</em>'+(locked?'<span class="lockBadge">'+art('lock',15)+'</span>':'');
  return '<button class="item '+(n===t?'active':'')+(locked?' locked':'')+(hiOwned?' owned':'')+'" data-do="tool-'+n+'">'+tag+art(n,45)+'<span>'+tName(n)+'</span>'+sub+'</button>';
 };
 const items=list.length===1?'<div class="cost">'+art(t,29)+tName(t)+(t==='road'?coins(buildCost(state,'road'))+' / '+tr('tile','ruas'):'')+'</div>':
  '<div class="itemsWrap"><button type="button" class="trayNav prev" data-do="trayPrev" aria-label="'+tr('Scroll left','Geser kiri')+'" title="'+tr('Scroll left','Geser kiri')+'" hidden>‹</button><div class="items">'+list.map(card).join('')+'</div><button type="button" class="trayNav next" data-do="trayNext" aria-label="'+tr('Scroll right','Geser kanan')+'" title="'+tr('Scroll right','Geser kanan')+'" hidden>›</button></div>';
 const sz=newSize(t);
 let info=isDragRoad(t)?(t!=='road'?tDesc(t)+' ':'')+tr(navigator.maxTouchPoints?'Tap one tile or hold & drag for long roads.':'Click one tile or drag for long roads.',navigator.maxTouchPoints?'Ketuk satu petak atau tahan lalu tarik untuk jalan panjang.':'Klik satu petak atau tarik untuk jalan panjang.'):
  t==='future_bridge'?tDesc(t)+tr(' Tap a + river tile beside a road.',' Ketuk petak sungai + di tepi jalan.'):
  t==='clear'?tr('Select a building or road to remove.','Pilih bangunan atau jalan untuk dibongkar.'):
  tDesc(t)+(sz>1?tr(' ('+sz+'×'+sz+': green = clear, red = blocked).',' ('+sz+'×'+sz+': hijau = pas, merah = terhalang).'):'')+tr(' Tap a + tile or drag onto the map.',' Ketuk petak + atau tarik bangunan ke peta.');
 $('build').innerHTML='<div class="choices">'+items+actions(arr.length>1?btn('find',tr('Find lot','Cari lahan')):'',historyList.length?btn('undo',tr('Undo','Urungkan')):'',btn('cancel',tr('Done','Selesai'),'primary'))+'</div><div id="tip">'+info+'</div>';
 const listEl=$('build').querySelector('.items');
 if(listEl){
  if(keepScroll)listEl.scrollLeft=keepScroll;
  const act=listEl.querySelector('.item.active');
  if(act){
   const lr=listEl.getBoundingClientRect(),ar=act.getBoundingClientRect();
   if(ar.left<lr.left)listEl.scrollLeft-=lr.left-ar.left+6;
   else if(ar.right>lr.right)listEl.scrollLeft+=ar.right-lr.right+6;
  }
  listEl.addEventListener('scroll',syncTrayArrows,{passive:true});
  syncTrayArrows();
  requestAnimationFrame(syncTrayArrows);
 }
}
function openMission(){
 const q=objective(state,city);
 if(!q){show(tr('Dream City','Kota impian'),'quest','<h3>'+tr('All quests completed!','Semua misi selesai!')+'</h3><p>'+tr('Congratulations, Mayor '+esc(state.mayor)+'! Your city has everything citizens need.','Selamat, Wali Kota '+esc(state.mayor)+'! Kota ini sudah punya semua yang warga butuhkan.')+'</p><p class="note">'+tr('Keep growing, decorating, and caring for your cozy town! ♡','Kamu bisa terus membangun dan merawat kota ini.')+'</p>'+actions(btn('mail',tr('Open mail','Buka surat'),'primary'),btn('close',tr('Keep playing','Lanjut main'))));return}
 show(tr('Mayor Quests','Misi Wali Kota'),'quest','<small>'+tr('QUEST ','MISI ')+(state.quest+1)+tr(' OF ',' DARI ')+missions.length+'</small><h3>'+q.name+'</h3><p>'+q.info+'</p>'+meter(q.progress,q.total)+row(tr('Reward','Hadiah'),coins(q.reward))+row(tr('Experience','Pengalaman'),'+'+q.xp+' XP')+actions(btn(q.ready?'claim':'go',q.ready?tr('Claim reward','Ambil hadiah'):q.tool==='road'&&!city.net.size?tr('Build road','Buat jalan'):q.tool?tr('Start building','Mulai bangun'):state.quest===4?tr('Pick building','Pilih bangunan'):tr('Manage city','Kelola kota'),'primary')));
}
function openHappiness(){
 const m=city,s=state,face=happyFace(s,m);
 const mood=!s.pop?tr('No citizens yet','Belum ada warga'):m.happy>=75?tr('Citizens are very happy!','Warga sangat bahagia!'):m.happy>=45?tr('Citizens feel okay','Warga cukup nyaman'):tr('Citizens are unhappy','Warga mulai mengeluh');
 const factors=happinessFactors(s,m);
 const rows=factors.map(f=>{
  const sign=f.delta>0?'+':'';
  const cls=f.delta<0?'minus':(f.max&&f.delta<f.max)?'':'plus';
  const badge=f.max?sign+f.delta+' / '+f.max:sign+f.delta+'%';
  return '<div class="happyRow"><div><b>'+f.label+'</b><small>'+f.hint+'</small></div><b class="'+cls+'">'+(f.detail||badge)+'</b></div>';
 }).join('');
 show(tr('Citizen Happiness','Kepuasan warga'),face,
  '<div class="happyHero">'+art(face,48)+'<div><strong>'+(s.pop?m.happy+'%':'–')+'</strong><span>'+mood+'</span></div></div>'+
  (s.pop?rows:'<p>'+tr('Build roads, homes, water, and power so citizens move in.','Bangun jalan, rumah, air, dan listrik supaya warga mulai pindah ke kotamu.')+'</p>')+
  actions(btn('manage',tr('Open Manage','Atur di Kelola'),'primary'),btn('close',tr('Close','Tutup'))));
}
function manage(){
 const m=city,s=state;
 const check=(id,name,v)=>'<label class="row">'+name+'<input type="checkbox" id="'+id+'" '+(v?'checked':'')+'></label>';
 let warnings=[];
 if(m.isolated)warnings.push(m.isolated+tr(' building(s) disconnected from roads.',' bangunan terputus dari jaringan utama. Sambungkan jalannya.'));
 if(m.use>m.power)warnings.push(tr('Add a Wind Turbine.','Tambahkan PLTB.'));
 if(m.use>m.water)warnings.push(tr('Build a Water Tower.','Bangun menara air.'));
 if(m.inactive.size)warnings.push(tr('Residents need power cables and water pipes. Connect the road to both sources.','Warga mengeluhkan layanan terputus. Sambungkan jalan ke sumber listrik dan air.'));
 if(m.outOfPower>0)warnings.push(m.outOfPower+tr(' building(s) without a power connection.',' bangunan tanpa sambungan kabel.'));
 if(m.outOfWater>0)warnings.push(m.outOfWater+tr(' building(s) without a water connection.',' bangunan tanpa sambungan pipa.'));
 if(m.jobs<s.pop*.65)warnings.push(tr('Open shops to add jobs.','Buka bisnis untuk menambah pekerjaan.'));
 if(m.health<s.pop)warnings.push(tr('Clinics are getting full.','Klinik mulai penuh.'));
 if(m.edu<s.pop)warnings.push(tr('Place a kindergarten, school or library near homes.','Tempatkan TK, sekolah, atau perpustakaan di dekat hunian.'));
 if(m.green<s.pop)warnings.push(tr('Citizens need more parks.','Warga butuh taman.'));
 const {pph,biz,pbb}=taxRates(s);
 show(tr('City Management','Kelola kota'),'manage','<small>'+esc(s.name)+' · '+tr('Mayor ','Wali Kota ')+esc(s.mayor||tr('New','Baru'))+'</small>'+
 '<div class="note" id="finance"></div>'+
 '<h3>'+tr('Tax Policy (City Budget)','Kebijakan Pajak Indonesia (APBD)')+'</h3>'+
 '<label class="row"><span>'+tr('Income Tax · Residents','PPh 21 · Pajak Warga')+'</span><b id="rate"></b></label><input type="range" aria-label="'+tr('Resident Income Tax','PPh 21 Warga')+'" id="tax" min="4" max="18" value="'+pph+'">'+
 '<label class="row"><span>'+tr('Sales &amp; Corp Tax · Business','PPN &amp; PPh Badan · Bisnis')+'</span><b id="bizRate"></b></label><input type="range" aria-label="'+tr('Business Tax','PPN dan PPh Badan Bisnis')+'" id="bizTax" min="4" max="18" value="'+biz+'">'+
 '<label class="row"><span>'+tr('Property Tax · Buildings','PBB-P2 · Pajak Bangunan')+'</span><b id="pbbRate"></b></label><input type="range" aria-label="'+tr('Property Tax','PBB-P2 Bangunan')+'" id="pbbTax" min="1" max="5" value="'+pbb+'">'+
 '<details class="taxEdu"><summary>'+tr('Tax Guide (Economics)','Catatan Pajak RI (Akuntansi)')+'</summary>'+
 tr('<p><b>Income Tax:</b> tax on resident/worker earnings (lower rates boost happiness).</p><p><b>Sales &amp; Corp Tax:</b> consumption &amp; business profit tax on shops, cafes, and offices.</p><p><b>Property Tax:</b> municipal tax on homes and commercial buildings.</p><p><b>Daily Surplus / Deficit:</b> tax and area income minus upkeep and policy costs each midnight.</p>',
    '<p><b>PPh 21:</b> pajak atas penghasilan warga/karyawan (UU HPP RI progresif 5%–35%).</p><p><b>PPN &amp; PPh Badan:</b> pajak konsumsi usaha (PPN standar RI 11%–12%) &amp; pajak laba badan/UMKM.</p><p><b>PBB-P2:</b> Pajak Bumi &amp; Bangunan daerah yang masuk ke Pendapatan Asli Daerah (PAD).</p><p><b>Surplus / Defisit:</b> pajak dan pendapatan area dikurangi biaya perawatan serta kebijakan setiap hari.</p>')+'</details>'+
 check('bus',tr('Free transit bus (95 coins/day)','Bus gratis (95 koin/hari)'),s.bus)+check('festival',tr('City festival (140 coins/day)','Festival kota (140 koin/hari)'),s.festival)+
 '<small>'+tr('Above 9% income, 11% business or 2% property tax, each increase earns less and lowers happiness.','Di atas 9% pajak warga, 11% bisnis, atau 2% bangunan, setiap kenaikan memberi tambahan yang makin kecil dan menurunkan kepuasan.')+'</small>'+
  '<div id="preview"></div>'+actions(btn('apply',tr('Apply','Terapkan'),'primary'),btn('close',tr('Close','Tutup')))+
 '<h3>'+tr('City Services','Layanan kota')+'</h3>'+row(tr('Residents / housing','Warga / hunian'),fmt(s.pop)+' / '+fmt(m.beds))+row(tr('Jobs available','Lowongan kerja'),fmt(m.jobs))+
 [[tr('Power','Listrik'),m.use,m.power],[tr('Water','Air'),m.use,m.water],[tr('Healthcare','Kesehatan'),s.pop,m.health],[tr('Education','Pendidikan'),s.pop,m.edu],[tr('Green space','Ruang hijau'),s.pop,m.green]].map(([n,v,c])=>row(n,fmt(v)+' / '+fmt(c),v>c?'minus':'plus')).join('')+
 '<p>'+(warnings.join(' ')||tr('All citizen needs are met.','Semua kebutuhan warga terpenuhi.'))+'</p>'+(s.money<350&&s.grants!==s.day?btn('grant',tr('Request emergency grant +500','Minta dana darurat +500'),'wide'):'')+
 '<small>'+tr('Taxes and area income arrive at midnight. Extra revenue can also be harvested from gold coins floating above buildings.','Pajak dan pendapatan area masuk ke kas tiap tengah malam. Sebagian pendapatan usaha & hunian juga bisa dipanen langsung dari koin emas di atas bangunan.')+'</small>');
 for(const id of ['tax','bizTax','pbbTax','bus','festival'])$(id).oninput=preview;
 preview();
}
function policy(){return {tax:+$('tax').value,bizTax:+$('bizTax').value,pbbTax:+$('pbbTax').value,bus:$('bus').checked,festival:$('festival').checked}}
function preview(){
 const m=calculate({...state,...policy()});
 $('rate').textContent=$('tax').value+'%';
 $('bizRate').textContent=$('bizTax').value+'%';
 $('pbbRate').textContent=$('pbbTax').value+'%';
 const rate=typeof netPerMinute==='function'?netPerMinute(m):0;
 const rateText=rate>=1?'+'+fmt(Math.floor(rate)):rate>0?'+'+rate.toFixed(1).replace('.',','):'0';
 $('finance').innerHTML=
  row(tr('Income Tax (Residents)','PPh 21 (Warga)'),'+'+fmt(m.pphRev))+
  row(tr('Sales & Corp Tax (Business)','PPN &amp; PPh Badan (Bisnis)')+(m.hiBonus?' · HI +8%':''),'+'+fmt(m.bizRev))+
  row(tr('Property Tax (Buildings)','PBB-P2 (Bangunan)'),'+'+fmt(m.pbbRev))+
  row(tr('Area income per day','Pendapatan area per hari'),'+'+fmt(m.areas.revenue))+
  row(tr('Upkeep & policies','Beban perawatan &amp; kebijakan'),'−'+fmt(m.spend))+
  row(tr('Daily surplus / deficit','Surplus / Defisit harian'),cash(m.netIncome),m.netIncome<0?'minus':'plus')+
  row(tr('Coin harvest / game hour','Koin ketuk / jam game'),'+'+fmt(m.tapPerHour||0),'plus')+
  row(tr('Offline coins / min','Koin offline / menit'),rateText+tr(' · max 8h',' · maks. 8 jam'),rate>0?'plus':'');
 const change=m.netIncome-city.netIncome;
 const difference=(change>0?'+':change<0?'−':'')+fmt(Math.abs(change));
 $('preview').innerHTML=row(tr('Daily balance change','Perubahan saldo harian'),difference,change<0?'minus':change>0?'plus':'')+
  row(tr('Estimated happiness','Perkiraan kebahagiaan'),m.happy+'%')+row(tr('Estimated population','Perkiraan penduduk'),fmt(m.target))+areaSummary(m);
}
function areaSummary(m){
 const a=m.areas;
 return row(tr('Area happiness','Kepuasan area'),'+'+a.mood+' / 6')+
  row(tr('Jobs from transport','Lowongan dari transportasi'),'+'+fmt(a.jobs))+
  row(tr('Education in reach / capacity','Pendidikan terjangkau / kapasitas'),fmt(m.edu)+' / '+fmt(m.eduCapacity))+
  row(tr('Library XP per day','XP perpustakaan per hari'),'+'+a.libraryXP+' XP')+
  row(tr('XP to level ','XP menuju level ')+(m.level+1),fmt(100-state.xp%100)+' XP');
}
function areaDetails(b){
 const id=key(b.x,b.y),areas=city.areas,source=areas.providers.get(id);
 const connect=tr('Connect to a road with power and water to activate bonuses.','Sambungkan ke jaringan jalan, listrik, dan air untuk mengaktifkan bonus.');
 const coinsDay=n=>'+'+fmt(n)+tr(' coins/day',' koin/hari');
 const jobs=n=>'+'+fmt(n)+tr(' jobs',' lowongan');
 if(source){
  const meta=utilityRangeMeta[b.t],covered=source.homes+source.businesses;
  const label=typeof tUtilLabel==='function'?tUtilLabel(b.t):meta.label;
  const area='<div class="areaCard areaProvider"><div class="areaHeader">'+label+' · '+tr('Range ','Radius ')+source.range+tr(' tiles',' petak')+
   '<b class="'+(source.active?'plus':'minus')+'">'+(source.active?tr('Active','Aktif'):tr('Inactive','Nonaktif'))+'</b></div>';
  let body=row(tr('Homes in range','Hunian terjangkau'),source.homes);
  if(source.capacity){
   body+=row(tr('Places assigned / capacity','Tempat terisi / kapasitas'),fmt(source.seats)+' / '+fmt(source.capacity));
   if(source.active&&covered&&!source.seats)body+='<small>'+tr('Nearby homes already have places elsewhere.','Hunian sekitar sudah mendapat tempat di fasilitas lain.')+'</small>';
   if(b.t==='library')body+=row(tr('XP bonus · citywide cap','Bonus XP · batas sekota'),source.active?tr('+1 XP/day','+1 XP/hari'):'0 XP');
  }else{
   body+=row(tr('Businesses in range','Bisnis terjangkau'),source.businesses);
   if(meta.mood){
    body+=row(tr('Local income','Pendapatan sekitar'),coinsDay(source.revenue))+
     (source.active?row(tr('City happiness from ','Kepuasan kota dari ')+label.toLowerCase(),'+'+areas.moodByType[b.t]+' / '+meta.mood):'');
   }else body+=row(tr('Local jobs','Lowongan sekitar'),jobs(source.jobs));
   const rate=meta.homeJobs?tr('Jobs per home / business','Lowongan per hunian / bisnis')+' · +'+meta.homeJobs+' / +'+meta.businessJobs:
    meta.coins?tr('+1 coin per home or business each day.','+1 koin per hunian atau bisnis setiap hari.'):
    tr('+2 coins per business each day.','+2 koin per bisnis setiap hari.');
   body+='<small>'+rate+'</small>';
   if(source.active&&covered>source.credited)body+='<small>'+tr('Lots credited to this provider (nearest only)','Bangunan yang menerima bonus dari sini (layanan terdekat)')+' · '+source.credited+' / '+covered+'</small>';
  }
  return area+body+(!source.active?'<small>'+connect+'</small>':'')+'</div>';
 }
 if(!tapRates[b.t])return '';
 const lot=areas.lots.get(id);
 const rows=(lot?.services||[]).map(s=>{
  const name=typeof tName==='function'?tName(s.t):types[s.t][0];
  const bonuses=[];
  if(utilityRangeMeta[s.t].mood)bonuses.push(tr('Mood','Kepuasan'));
  if(s.coins)bonuses.push(coinsDay(s.coins));
  if(s.jobs)bonuses.push(jobs(s.jobs));
  if(s.seats)bonuses.push(fmt(s.seats)+tr(' places',' tempat'));
  return row(name,bonuses.join(' · '));
 }).join('');
 return '<div class="areaCard"><div class="areaHeader">'+tr('Local services','Layanan sekitar')+'</div>'+
  (rows||'<small>'+(lot?tr('No area bonuses here yet.','Belum ada bonus area di sini.'):connect)+'</small>')+'</div>';
}
function inspect(b){
 selected=b;
 const w=cellSize(b);
 if(b.t==='hall'){
  if(city.v1){manage();return}
  const tier=hallTier(city.level);
  const nextLv=[0,3,6,10,0][tier];
  const pwr=[0,10,20,35,55][tier],jobs=[0,8,14,22,32][tier];
  const ready=city.linked(b.x,b.y,w);
  show(tName('hall'),'hall',
   '<small>'+tr('HALL TIER ','TINGKAT BALAI ')+tier+' / 4 · '+tr('SIZE ','UKURAN ')+w+'×'+w+'</small>'+
   '<p>'+tDesc('hall')+(nextLv?tr(' Next look unlocks automatically at <b>Level '+nextLv+'</b>.',' Tampilan berikutnya terbuka otomatis di <b>Level '+nextLv+'</b>.'):tr(' Peak Golden City Hall unlocked!',' Tampilan puncak Istana Balai Kota Emas sudah aktif!'))+'</p>'+
   row(tr('Built-in power & water','Listrik & air bawaan'),fmt(pwr)+' / '+fmt(pwr))+
   row(tr('Utility range','Jangkauan utilitas'),1+tr(' tile',' petak'))+
   row(tr('Civic staff','Staf pemerintahan'),fmt(jobs)+tr(' jobs',' lowongan'))+
   row(tr('Road access','Akses jalan'),ready?tr('Connected','Terhubung'):tr('Disconnected','Terputus'),ready?'plus':'minus')+
   actions(btn('manage',tr('Manage city','Kelola kota'),'primary'),btn('startMove',tr('Move','Pindah')),btn('close',tr('Close','Tutup'))));
  return
 }
 const [, , ,effects]=types[b.t];
 const name=tName(b.t),info=tDesc(b.t);
 const label=isEN()?{jobs:'Jobs',beds:'Housing',use:'Power & water',green:'Green capacity',cost:'Daily upkeep',tax:'Tax potential (10%)',edu:'Education',health:'Healthcare',water:'Clean water',power:'Power'}:
  {jobs:'Pekerjaan',beds:'Hunian',use:'Listrik dan air',green:'Kapasitas taman',cost:'Biaya per hari',tax:'Potensi pajak (10%)',edu:'Pendidikan',health:'Kesehatan',water:'Air bersih',power:'Listrik'};
 const street=isRoad(b.t),unique=b.t==='bundaran_hi'||b.t==='xmas_tree';
 if(b.t==='xmas_tree'){
  const yr=b.year||2026,ready=city.linked(b.x,b.y,w);
  show(tName('xmas_tree')+' '+yr,'xmas_tree',
   '<small>'+tr('LIMITED KEEPSAKE '+yr+' · EVENT GIFT','KENANGAN NATAL '+yr+' · BARANG LIMITED')+'</small>'+
   '<p>'+tr('Limited '+yr+' holiday keepsake (cannot be bought or lost). Leave it on display year-round or store it safely to place back anytime.','Hadiah limited Natal '+yr+' (tidak bisa dibeli dan tidak bisa hilang). Boleh dipajang terus di luar musim dingin, atau disimpan ke koleksi dan dipasang lagi kapan saja.')+'</p>'+
   row(tr('Green capacity','Ruang hijau'),fmt(types.xmas_tree[3].green))+
   row(tr('Daily upkeep','Biaya perawatan'),tr('0 coins','0 koin'))+
   row(tr('Move / store','Pindah / simpan'),tr('Free','Gratis'),'plus')+
   row(tr('Road access','Akses jalan'),ready?tr('Connected','Terhubung'):tr('Disconnected','Terputus'),ready?'plus':'minus')+
   actions(btn('startMove',tr('Move','Pindah')),btn('storeKeepsake',tr('Store','Simpan'),'primary')));
  return
 }
 const text=Object.entries(effects).filter(([k])=>k!=='edu'||!utilityRangeMeta[b.t]?.area).map(([k,n])=>row(label[k],fmt(n*b.l))).join('');
 let ready=street?city.net.has(key(b.x,b.y)):city.linked(b.x,b.y,w);
 const sub=street?'':(unique?tr('UNIQUE LANDMARK','LANDMARK UNIK'):tr('LEVEL ','TINGKAT ')+b.l+' / 3')+(w>1?' · '+tr('SIZE ','UKURAN ')+w+'×'+w:'');
 const rng=utilityRangeMeta[b.t]&&!utilityRangeMeta[b.t].area?coverageStats(state,city,b):null;
 const needsUtil=needsService(b.t);
 const bk=key(b.x,b.y);
 const pIn=needsUtil&&city.powerCovered?.has(bk),wIn=needsUtil&&city.waterCovered?.has(bk);
 const networkRow=supplyType(b.t)?row(tr('Road network','Jaringan jalan'),tr('1 tile from cables and pipes','1 petak dari kabel dan pipa')):'';
 const extraRows=networkRow+(rng?row(tUtilLabel(b.t)+tr(' range',' · Jangkauan'),rng.range+(rng.range===1?tr(' tile',' petak'):tr(' tiles',' petak')),'plus')+(rng.total?row(tr('Buildings covered','Bangunan terjangkau'),rng.covered+' / '+rng.total,rng.covered===rng.total?'plus':''):''):'')+
  (needsUtil?row(tr('Power flow','Aliran listrik'),pIn?tr('Covered','Terjangkau'):tr('Out of range','Di luar jangkauan'),pIn?'plus':'minus'):'')+
  (needsUtil?row(tr('Water flow','Aliran air'),wIn?tr('Covered','Terjangkau'):tr('Out of range','Di luar jangkauan'),wIn?'plus':'minus'):'');
 show(name,b.t==='bridge'?'future_bridge':b.t,(sub?'<small>'+sub+'</small>':'')+'<p>'+info+'</p>'+areaDetails(b)+text+extraRows+
 (b.t==='bundaran_hi'?row(tr('Landmark bonus','Bonus landmark'),tr('+8% business tax revenue','+8% bisnis (PPN &amp; PPh Badan)'),'plus'):'')+
 row(tr('Road access','Akses jalan'),ready?tr('Connected','Terhubung'):tr('Disconnected','Terputus'),ready?'plus':'minus')+
 (b.t==='love'?'<p>'+tr('A favorite spot for citizens to relax and take photos. ♡','Taman favorit warga untuk bersantai dan berfoto bersama. ♡')+'</p>':'')+
 actions(!street&&!unique&&b.l<buildingById[b.t].max?btn('upgrade',tr('Upgrade ','Tingkatkan ')+coins(upgradeFee(b)),'primary'):'',canMoveBuilding(city,b)?btn('startMove',tr('Move','Pindah')):'',b.t!=='bridge'?btn('remove',tr('Remove','Bongkar'),'danger'):btn('close',tr('Close','Tutup'))))
 if(utilityRangeMeta[b.t]?.area)focusArea();
}
const upgradeFee=b=>Math.floor(types[b.t][1]*(b.l===1?.75:1.25));
function settings(){
 const ver='v'+GAME_VERSION;
 show(tr('Settings','Pengaturan'),'gear','<small>Happy Pixel '+ver+' · '+tr('Day ','Hari ')+state.day+' · <span id="saveStatus">'+saveStatus()+'</span></small>'+
  '<small id="saveLog">'+saveLog()+'</small>'+
 storageHelp()+
 (typeof installPrompt!=='undefined'&&installPrompt?btn('installPWA',tr('Install app','Pasang di layar utama'),'wide primary'):'')+
 (typeof isChristmas==='function'&&isChristmas()?btn('natal',art('gift',24)+tr('Christmas Event','Event Natal'),'wide primary'):'')+
 (typeof isNewYear==='function'&&isNewYear()?btn('newyear',art('firework',24)+tr('New Year Event','Event Tahun Baru'),'wide primary'):'')+
 btn('lang',tr('Language: English (Switch to ID)','Bahasa: Indonesia (Switch to EN)'),'wide')+
 btn('president',art('president',28)+tr('President Guide','Panduan Presiden'),'wide')+
 btn('personal',tr('Edit profile','Ubah profil'),'wide primary')+
 btn('music',tr('Background music: ','Musik latar: ')+(music?tr('On','Aktif'):tr('Off','Nonaktif')),'wide')+
 btn('audio',tr('Sound effects: ','Efek suara: ')+(sound?tr('On','Aktif'):tr('Off','Nonaktif')),'wide')+
 (typeof weatherFx==='boolean'?btn('weatherFx',tr('Snow & light FX: ','Efek salju & lampu: ')+(weatherFx?tr('On','Aktif'):tr('Battery saver','Hemat baterai')),'wide'):'')+
 btn('help',tr('How to play','Cara main'),'wide')+
 actions(btn('download',tr('Export save','Unduh progres')),btn('import',tr('Import save','Muat progres')))+
 actions(btn('copyCode',tr('Copy save code','Salin kode save')),btn('pasteCode',tr('Paste save code','Tempel kode save')))+
 (legacyCity?btn('legacy',tr('Load legacy copy','Muat salinan kota lama'),'wide'):''))
}
function personal(){
 show(tr('City Profile','Profil kota'),mayorAvatar(),avatarPickerHtml(state.avatar||'female','profileAvatar')+'<div class="form"><label>'+tr('City name','Nama kota')+'<input id="inputName" maxlength="22" value="'+esc(state.name)+'"></label><label>'+tr('Mayor name','Nama wali kota')+'<input id="inputMayor" maxlength="24" value="'+esc(state.mayor)+'"></label></div>'+
 '<p>'+tr('Your city saves automatically in this browser.','Progres kotamu tersimpan otomatis di browser ini.')+'</p>'+actions(btn('close',tr('Cancel','Batal')),btn('profileSave',tr('Save','Simpan'),'primary')))
}
function download(name,text,type){
 const url=URL.createObjectURL(new Blob([text],{type}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function personalize(){
 state.name=$('inputName').value.trim()||GAME_TITLE;
 state.mayor=$('inputMayor').value.trim()||tr('Mayor','Wali Kota');
 const picked=$('profileAvatar')?.dataset.value;
 if(picked==='male'||picked==='female')state.avatar=picked;
 closeDialog();changed();
 toast(tr('Profile saved','Profil tersimpan'));ding(true)
}

