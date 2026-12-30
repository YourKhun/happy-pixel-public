'use strict';
// Cozy procedural Web Audio engine: seasonal looping BGM + tactile interactive SFX (zero external assets).
let sound=true,music=true,audioCtx=null,masterGain=null,sfxGain=null,bgmGain=null,bgmFilter=null;
let audioUnlocked=false,bgmTimer=0,bgmStep=0,bgmNextTime=0,bgmTheme='normal',noiseBuf=null;

const midiHz=m=>440*Math.pow(2,(m-69)/12);

function initAudioPrefs(){
 sound=localValue('happy-pixel-public.sound')!=='off';
 music=localValue('happy-pixel-public.music')!=='off';
}

function ensureAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return null;
 if(!audioCtx){
  try{
   audioCtx=new AC();
   masterGain=audioCtx.createGain();
   masterGain.gain.value=1;
   masterGain.connect(audioCtx.destination);

   sfxGain=audioCtx.createGain();
   sfxGain.gain.value=.9;
   sfxGain.connect(masterGain);

   bgmFilter=audioCtx.createBiquadFilter();
   bgmFilter.type='lowpass';
   bgmFilter.frequency.value=2100;
   bgmFilter.Q.value=.6;
   bgmFilter.connect(masterGain);

   bgmGain=audioCtx.createGain();
   bgmGain.gain.value=music?.16:0;
   bgmGain.connect(bgmFilter);
  }catch{return null}
 }
 return audioCtx;
}

function getNoiseBuffer(){
 const ctx=ensureAudio();
 if(!ctx)return null;
 if(!noiseBuf){
  const len=Math.floor(ctx.sampleRate*.22);
  noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate);
  const data=noiseBuf.getChannelData(0);
  let last=0;
  for(let i=0;i<len;i++){
   const white=Math.random()*2-1;
   last=(last+.08*white)/1.08;
   data[i]=white*.55+last*.45;
  }
 }
 return noiseBuf;
}

function tone(freq,start,dur,vol,type='sine',endFreq=null,dest=sfxGain,attack=.008){
 if(!audioCtx||!dest||!freq)return;
 try{
  const o=audioCtx.createOscillator(),a=audioCtx.createGain();
  o.type=type;
  o.frequency.setValueAtTime(freq,start);
  if(endFreq!==null&&endFreq>0)o.frequency.exponentialRampToValueAtTime(endFreq,start+dur);
  a.gain.setValueAtTime(.0001,start);
  a.gain.linearRampToValueAtTime(vol,start+Math.min(attack,dur*.35));
  a.gain.exponentialRampToValueAtTime(.0001,start+dur);
  o.connect(a).connect(dest);
  o.start(start);
  o.stop(start+dur+.02);
 }catch{}
}

function noisePop(start,dur,vol,filterFreq=1200,filterType='bandpass',dest=sfxGain){
 const buf=getNoiseBuffer();
 if(!audioCtx||!buf||!dest)return;
 try{
  const src=audioCtx.createBufferSource(),flt=audioCtx.createBiquadFilter(),a=audioCtx.createGain();
  src.buffer=buf;
  flt.type=filterType;
  flt.frequency.setValueAtTime(filterFreq,start);
  flt.Q.value=.9;
  a.gain.setValueAtTime(.0001,start);
  a.gain.linearRampToValueAtTime(vol,start+.006);
  a.gain.exponentialRampToValueAtTime(.0001,start+dur);
  src.connect(flt).connect(a).connect(dest);
  src.start(start);
  src.stop(start+dur+.02);
 }catch{}
}

// --- Original 16-bar (64 eighth-note steps) cozy seasonal BGM ---
// 0 = rest. Chords change every 4 steps (half-bar), bass on strong beats.
const BGM_THEMES={
 normal:{
  stepDur:.357, // ~84 BPM eighth notes
  leadType:'triangle',
  leadVol:.13,
  // Warm F major / cozy town pentatonic melody (64 steps)
  lead:[
   69,0,72,74, 76,0,74,72, 72,0,69,67, 65,0,0,0,
   67,0,69,72, 74,0,72,69, 67,0,64,65, 67,0,0,0,
   74,0,77,76, 74,0,72,69, 72,0,74,76, 77,0,0,0,
   76,0,74,72, 69,0,72,74, 72,0,69,67, 65,0,0,0
  ],
  // 16 chord slots (each lasts 4 steps)
  chords:[
   [53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59],
   [46,50,53,57],[45,48,52,55],[43,46,50,53],[48,52,55,58],
   [53,57,60,64],[50,53,57,60],[46,50,53,57],[48,52,55,58],
   [45,48,52,55],[50,53,57,60],[43,46,50,53],[53,57,60,64]
  ],
  bass:[41,40,38,36, 46,45,43,48, 41,38,46,48, 45,38,43,41]
 },
 snow:{
  stepDur:.341, // ~88 BPM music-box lullaby
  leadType:'sine',
  leadVol:.17,
  // Gentle G major winter/Christmas music box melody (64 steps)
  lead:[
   79,0,78,74, 71,0,74,76, 74,0,71,69, 67,0,0,0,
   76,0,74,71, 74,0,76,79, 81,0,79,78, 74,0,0,0,
   83,0,81,79, 78,0,74,76, 79,0,76,74, 71,0,0,0,
   72,0,74,76, 74,0,71,69, 71,0,69,66, 67,0,0,0
  ],
  chords:[
   [55,59,62,66],[59,62,66,69],[60,64,67,71],[50,54,57,60],
   [52,55,59,62],[57,60,64,67],[50,54,57,60],[55,59,62,66],
   [55,59,62,66],[59,62,66,69],[60,64,67,71],[52,55,59,62],
   [60,64,67,71],[55,59,62,66],[50,54,57,60],[55,59,62,66]
  ],
  bass:[43,47,48,38, 40,45,38,43, 43,47,48,40, 48,43,38,43]
 }
};

function currentBgmTheme(){
 return typeof activeSeason==='function'&&activeSeason()==='snow'?'snow':'normal';
}

function updateBgmFilter(){
 if(!bgmFilter||!audioCtx)return;
 const night=typeof state!=='undefined'&&state&&(state.minute>=1080||state.minute<360);
 const target=night?1350:2200;
 try{bgmFilter.frequency.setTargetAtTime(target,audioCtx.currentTime,.45)}catch{}
}

function scheduleBgmNote(step,at){
 const theme=BGM_THEMES[bgmTheme]||BGM_THEMES.normal;
 const dur=theme.stepDur;
 const m=theme.lead[step];
 if(m){
  const f=midiHz(m);
  if(bgmTheme==='snow'){
   // Music box bell: pure sine + delicate octave shimmer
   tone(f,at,dur*2.4,theme.leadVol,'sine',null,bgmGain,.012);
   tone(f*2,at,dur*1.3,theme.leadVol*.22,'triangle',null,bgmGain,.008);
  }else{
   // Cozy celesta / soft e-piano
   tone(f,at,dur*2.05,theme.leadVol,theme.leadType,null,bgmGain,.018);
   tone(f,at,dur*1.5,theme.leadVol*.42,'sine',null,bgmGain,.01);
  }
 }
 // Soft pad chord every 4 steps
 if(step%4===0){
  const ci=Math.floor(step/4)%theme.chords.length;
  const chord=theme.chords[ci];
  for(let i=0;i<chord.length;i++){
   tone(midiHz(chord[i]),at+i*.015,dur*3.8,.032,'sine',null,bgmGain,.09);
  }
  // Gentle pizzicato bass on strong beats
  if(step%8===0||step%8===4){
   const b=theme.bass[ci];
   if(b)tone(midiHz(b),at,dur*2.6,.075,'sine',null,bgmGain,.02);
  }
 }
 // Whisper-soft sparkle chime at bar starts in snow theme
 if(bgmTheme==='snow'&&step%8===0){
  tone(midiHz(86+(step%16?0:5)),at+.04,dur*2.8,.03,'sine',null,bgmGain,.01);
 }
}

function scheduleBgm(){
 if(!music||!audioCtx||document.hidden)return;
 updateBgmFilter();
 const lookAhead=.26;
 while(bgmNextTime<audioCtx.currentTime+lookAhead){
  if(bgmStep===0)bgmTheme=currentBgmTheme();
  const theme=BGM_THEMES[bgmTheme]||BGM_THEMES.normal;
  scheduleBgmNote(bgmStep,bgmNextTime);
  bgmNextTime+=theme.stepDur;
  bgmStep=(bgmStep+1)%64;
 }
}

function startBgm(){
 if(!music||!audioUnlocked||document.hidden)return;
 const ctx=ensureAudio();
 if(!ctx)return;
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 try{bgmGain.gain.setTargetAtTime(.16,ctx.currentTime,.2)}catch{}
 if(bgmTimer)return;
 bgmTheme=currentBgmTheme();
 bgmNextTime=ctx.currentTime+.08;
 scheduleBgm();
 bgmTimer=setInterval(scheduleBgm,120);
}

function stopBgm(){
 if(bgmTimer){clearInterval(bgmTimer);bgmTimer=0}
 if(bgmGain&&audioCtx){
  try{bgmGain.gain.setTargetAtTime(0,audioCtx.currentTime,.12)}catch{}
 }
}

function unlockAudio(){
 const ctx=ensureAudio();
 if(!ctx)return;
 audioUnlocked=true;
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 if(music&&!document.hidden)startBgm();
}

function bgmState(){
 return {unlocked:audioUnlocked,running:!!bgmTimer,theme:bgmTheme,music,sound,state:audioCtx?.state||'none'};
}

// --- Distinct tactile SFX ---
function sfx(kind,opts={}){
 if(!sound)return;
 const ctx=ensureAudio();
 if(!ctx)return;
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 const t=ctx.currentTime;
 switch(kind){
  case 'tap':
   tone(520,t,.048,.045,'sine',680,sfxGain,.005);
   break;
  case 'open':
   tone(440,t,.07,.04,'triangle',null,sfxGain,.006);
   tone(660,t+.045,.095,.038,'sine',null,sfxGain,.006);
   break;
  case 'close':
   tone(520,t,.058,.04,'sine',360,sfxGain,.005);
   break;
  case 'error':
   tone(220,t,.085,.05,'triangle',165,sfxGain,.005);
   tone(196,t+.075,.095,.048,'triangle',148,sfxGain,.005);
   break;
  case 'pick':
   tone(392,t,.065,.048,'triangle',587,sfxGain,.005);
   break;
  case 'move':
   tone(190,t,.07,.055,'sine',95,sfxGain,.005);
   tone(330,t,.07,.04,'triangle',null,sfxGain,.006);
   tone(494,t+.045,.085,.042,'triangle',null,sfxGain,.006);
   tone(659,t+.09,.13,.046,'sine',null,sfxGain,.006);
   break;
  case 'undo':
   tone(659,t,.065,.045,'triangle',null,sfxGain,.005);
   tone(494,t+.048,.09,.042,'sine',null,sfxGain,.005);
   break;
  case 'demolish':
   noisePop(t,.095,.075,680,'lowpass',sfxGain);
   tone(210,t,.14,.075,'sine',90,sfxGain,.005);
   tone(145,t+.04,.1,.04,'triangle',72,sfxGain,.004);
   break;
  case 'build':{
   // Wooden block thump + soft brush click + joyful chime scaled by building size
   tone(195,t,.075,.07,'sine',85,sfxGain,.004);
   noisePop(t,.028,.045,1600,'bandpass',sfxGain);
   const size=opts.size||1;
   const type=opts.type||'';
   if(isDragRoad(type)){
    tone(587,t+.015,.085,.042,'triangle',620,sfxGain,.005);
   }else if(size>=2||type==='hall'||type==='bundaran_hi'){
    [523,659,784,1046].forEach((f,i)=>tone(f,t+.02+i*.055,.19,.048,i===3?'sine':'triangle',null,sfxGain,.006));
   }else{
    tone(523,t+.015,.11,.045,'triangle',null,sfxGain,.005);
    tone(659,t+.06,.15,.048,'sine',null,sfxGain,.006);
   }
   break;
  }
  case 'coin':{
   const scale=[659,740,880,988,1175,1319,1480,1568,1760];
   const streak=Math.max(0,Math.min(scale.length-1,opts.streak||0));
   const f=scale[streak];
   tone(f,t,.085,.055,'triangle',null,sfxGain,.004);
   tone(f*1.3348,t+.042,.15,.058,'sine',null,sfxGain,.004);
   tone(f*2,t+.042,.13,.022,'sine',null,sfxGain,.004);
   break;
  }
  case 'upgrade':
   [523,659,784,988,1046].forEach((f,i)=>tone(f,t+i*.05,.18,.046,i%2?'sine':'triangle',null,sfxGain,.005));
   break;
  case 'firework':
   // Soft airy launch pop + warm sparkling crackle
   tone(160,t,.09,.042,'sine',68,sfxGain,.005);
   noisePop(t,.11,.05,1900,'bandpass',sfxGain);
   tone(1319+Math.random()*360,t+.03,.11,.026,'sine',null,sfxGain,.004);
   tone(1760+Math.random()*440,t+.075,.14,.022,'triangle',null,sfxGain,.004);
   break;
  case 'newyear':
   [523,659,784,988,1175,1046].forEach((f,i)=>tone(f,t+i*.065,.28,.052,i%2?'sine':'triangle',null,sfxGain,.006));
   noisePop(t+.08,.12,.042,2100,'bandpass',sfxGain);
   tone(1568,t+.4,.36,.032,'sine',null,sfxGain,.01);
   break;
  case 'win':
   [523,659,784,1046].forEach((f,i)=>tone(f,t+i*.08,.24,.055,'triangle',null,sfxGain,.006));
   tone(1046,t+.24,.32,.038,'sine',null,sfxGain,.01);
   break;
 }
}

function ding(win=false){sfx(win?'win':'tap')}
function dingCoin(streak=0){sfx('coin',{streak})}

function toggleSound(){
 sound=!sound;
 try{localStorage.setItem('happy-pixel-public.sound',sound?'on':'off')}catch{}
 if(sound)sfx('tap');
}
function toggleMusic(){
 music=!music;
 try{localStorage.setItem('happy-pixel-public.music',music?'on':'off')}catch{}
 if(music)startBgm();else stopBgm();
 if(sound)sfx('tap');
}

for(const ev of ['pointerdown','touchstart','click','keydown'])window.addEventListener(ev,unlockAudio,{passive:true});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  stopBgm();
  if(audioCtx&&audioCtx.state==='running')audioCtx.suspend().catch(()=>{});
 }else if(music&&audioUnlocked){
  startBgm();
 }
});
window.addEventListener('pagehide',stopBgm);
