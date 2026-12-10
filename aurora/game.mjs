import {renderRunePuzzle} from './puzzles.mjs';
import {worlds,campaign} from './levels.mjs';
import {WIDTH,HEIGHT,KEY,readSave,finishStage,createGame,update,bitcount,medal,viewportMetrics,cameraTarget,submitGate,stepBackFromGate} from './engine.mjs';
import {paint} from './art.mjs';

const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'};
function time(ticks){
 const s=Math.floor(ticks/60);
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function audioBox(){
 let ctx,bus;let lastCoin=-1;
 function arm(){
  try{const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){if(!ctx){
   ctx=new Audio();bus=ctx.createGain();const safety=ctx.createDynamicsCompressor();
   safety.threshold.value=-12;safety.ratio.value=5;bus.connect(safety);safety.connect(ctx.destination);
  }
  bus.gain.setValueAtTime(1,ctx.currentTime);
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});}}catch{}
 }
 function tone(note=69,duration=.12,vol=.035,type='triangle',delay=0){
  if(ctx?.state!=='running')return;
  const start=ctx.currentTime+delay, osc=ctx.createOscillator(), gain=ctx.createGain();
  osc.type=type;osc.frequency.value=440*2**((note-69)/12);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(vol,start+.018);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain);gain.connect(bus);
  osc.start(start);osc.stop(start+duration+.01);
 }
 function sfx(name){
  const play=(...v)=>v.forEach(([n,d,delay])=>tone(n,d,.087,'triangle',delay||0));
  switch(name){
   case 'coin':if(ctx&&ctx.currentTime-lastCoin>.07){lastCoin=ctx.currentTime;play([82,.10]);}break;
   case 'note-low':play([57,.27]);break;
   case 'note-middle':play([64,.27]);break;
   case 'note-high':play([69,.27]);break;
   case 'jump':play([57,.10],[63,.1,.036]);break;
   case 'stomp':play([48,.12],[55,.15,.035]);break;
   case 'fall':case 'hurt':play([54,.12],[47,.18,.05]);break;
   case 'shield':play([77,.18],[84,.28,.07]);break;
   case 'shield-break':play([83,.085],[69,.15,.035]);break;
   case 'crack':play([47,.065],[41,.089,.045]);break;
   case 'gate':play([63,.15],[68,.17,.06]);break;
   case 'unlock':play([72,.16],[76,.2,.08],[81,.25,.16]);break;
   case 'spring':play([60,.08],[68,.13,.04],[76,.16,.08]);break;
   case 'bell':case 'checkpoint':play([72,.18],[79,.25,.07],[84,.28,.14]);break;
   case 'guardian-start':play([46,.17],[51,.22,.11]);break;
   case 'guardian':case 'win':play([67,.18],[71,.21,.08],[74,.24,.16],[79,.4,.24]);break;
  }
 }
 return {arm,sfx,mute(){if(ctx&&bus)bus.gain.setValueAtTime(0,ctx.currentTime);},close(){if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});}};
}
export function renderAuroraRun(host){
 const dialog=host.closest('dialog');
 const root=document.createElement('section');
 dialog?.classList.add('aurora-dialog');
 root.className='aurora-game';
 root.tabIndex=-1;
 root.setAttribute('aria-label','Miso’s Aurora Run game');
 root.innerHTML=`
 <div class="au-rotate" hidden role="status">
  <div class="au-rotate-art" aria-hidden="true"><div class="au-phone">✷</div></div>
  <div class="au-kicker">MISO’S AURORA RUN</div>
  <h3>Turn your phone sideways</h3>
  <p>If your screen stays upright, tap Rotate game to turn the game sideways.</p>
  <button type="button" class="au-primary" data-act="rotate">Rotate game</button>
  <button type="button" data-act="exit">Back to calendar</button>
 </div>
 <div class="au-shell">
 <div class="au-head">
  <div class="au-mark"><span aria-hidden="true">✷</span><span class="au-caption">THE AURORA POST <small>DAY 10 · A PLATFORM ADVENTURE</small></span></div>
  <div class="au-tools"><button type="button" class="au-sound">Sound off</button><button type="button" class="au-full" hidden aria-pressed="false">Full screen</button><button type="button" class="au-pause" hidden>Pause</button><button type="button" class="au-flip" data-act="flip" hidden>Flip screen</button><button type="button" class="au-exit" data-act="exit" aria-label="Close adventure">×</button></div>
 </div>
 <div class="au-playfield">
 <div class="au-stage">
  <canvas width="${WIDTH}" height="${HEIGHT}" aria-label="Side-scrolling winter adventure"></canvas>
  <div class="au-hud" hidden><span class="au-hearts"></span><span class="au-sparks"></span><span class="au-bells"></span><span class="au-shield" hidden title="Frost shield protects against one hit">⬡</span></div>
  <div class="au-stage-label" hidden></div>
  <div class="au-boss" hidden><b></b><progress aria-label="Guardian strength"></progress></div>
  <div class="au-note" role="status" hidden></div>
  <div class="au-curtain" aria-live="polite"></div>
  <div class="au-track" hidden><i></i></div>
 </div>
 </div>
 <div class="au-buttons" hidden>
  <div class="au-move"><button type="button" data-control="left" aria-label="Move left">‹</button><button type="button" data-control="right" aria-label="Move right">›</button></div>
  <div class="au-actions"><button type="button" data-control="jump">Jump</button></div>
 </div>
 <div class="au-help" hidden>Move with the arrows or A / D. Hold Jump or Space to go higher. P pauses.</div>
 <div class="au-map" hidden></div></div>`;
 host.replaceChildren(root);
 const q=sel=>root.querySelector(sel);
 const cv=q('canvas'), ctx=cv.getContext('2d');
 const curtain=q('.au-curtain'), buttons=q('.au-buttons'), map=q('.au-map'), pause=q('.au-pause'), sound=q('.au-sound');
 const shell=q('.au-shell'), head=q('.au-head'), gate=q('.au-rotate'), full=q('.au-full'), flip=q('.au-flip'), help=q('.au-help');
 const note=q('.au-note'), hud=q('.au-hud'), stageLabel=q('.au-stage-label'), boss=q('.au-boss'), track=q('.au-track');
 if(!ctx){curtain.textContent='This browser couldn’t start the game canvas.';return;}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const portrait=window.matchMedia('(orientation: portrait) and (max-width: 700px)');
 const fullSupported=!!(root.requestFullscreen&&document.fullscreenEnabled);
 let sideways=false;
 const rotationNeeded=()=>portrait.matches&&!sideways;
 const events=new AbortController(), signal=events.signal, keys=new Set(), pointers=new Map(), snd=audioBox();
 let save=readSave({getItem:key=>window.localStorage.getItem(key)}), game=createGame(save.runStage<campaign.length?save.runStage:0);
 let mode='home', id=0, last=0, acc=0, jumpTap=false, closed=false, hudKey='', statusValue='',nativeFullscreen=false;

 const playfield=q('.au-playfield');
 let view={width:WIDTH,height:HEIGHT,scale:1};
 function sizePlayfield(){
  const w=cv.clientWidth,h=cv.clientHeight;
  if(!w||!h)return false;
  const next=viewportMetrics(w,h,window.devicePixelRatio);
  const resized=next.pxW!==cv.width||next.pxH!==cv.height;
  if(resized){cv.width=next.pxW;cv.height=next.pxH;}
  view=next;
  if(game.viewWidth!==next.width){game.viewWidth=next.width;game.cam=cameraTarget(game);}
  return true;
 }
 function redraw(){if(sizePlayfield())paint(ctx,game,reduced,view);}
 const sizeObserver=new ResizeObserver(redraw);
 sizeObserver.observe(playfield);
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));}catch{}}
 function clear(){keys.clear();pointers.clear();jumpTap=false;syncControls();}
 function syncControls(){
  const pressed=new Set([...keys].map(x=>keyMap[x]).concat([...pointers.values()]));
  root.querySelectorAll('[data-control]').forEach(b=>b.dataset.held=String(pressed.has(b.dataset.control)));
 }
 function settings(){
  sound.textContent=save.sound?'Sound on':'Sound off';
  sound.setAttribute('aria-pressed',String(save.sound));
 }
 function enterFull(){
  if(!fullSupported||portrait.matches||document.fullscreenElement)return;
  try{const req=root.requestFullscreen();if(req?.catch)req.catch(()=>{});}catch{}
 }
 function leaveFull(){
  if(document.fullscreenElement===root)document.exitFullscreen().catch(()=>{});
 }
 function focusPlay(){
  const target=mode==='home'?q('[data-act=start]'):mode==='pause'?q('[data-act=resume]'):mode==='puzzle'?(q('[data-puzzle=continue]')||q('.au-puzzle button')):root;
  target?.focus({preventScroll:true});
 }
 function syncOrientation(){
  const blocked=rotationNeeded();
  const rotated=portrait.matches&&sideways;
  root.toggleAttribute('data-sideways',rotated);
  root.dataset.orientation=blocked?'portrait':'landscape';
  flip.hidden=!rotated;
  full.hidden=!fullSupported||rotated;
  if(blocked&&mode==='play')pauseNow();
  gate.hidden=!blocked;
  shell.hidden=blocked;
  if(blocked)gate.querySelector('button').focus({preventScroll:true});
  else focusPlay();
 }
 function drawMap(){
  const complete=Object.keys(save.records).length, bells=Object.values(save.records).reduce((a,r)=>a+bitcount(r.bells),0);
  map.innerHTML=`<div class="au-map-heading"><div><small>FIELD GUIDE</small><h3>Trail map</h3></div><b>${complete}/12 stages · ${bells}/36 moonbells</b></div>`;
  for(const [w,zone] of worlds.entries()){
   const card=document.createElement('section');
   card.className='au-world';card.dataset.world=String(w);
   card.innerHTML=`<div class="au-world-title"><span aria-hidden="true">${zone.icon}</span><div><small>${zone.tag}</small><h4>${zone.name}</h4></div></div><p>${zone.story}</p><div class="au-levels"></div>`;
   for(let j=0;j<3;j++){
    const i=w*3+j, b=document.createElement('button'), r=save.records[i];
    b.type='button';b.disabled=i>save.open;b.dataset.level=String(i);
    b.innerHTML=`<span>${w+1}.${j+1} &nbsp; ${campaign[i][0]}</span><small>${r?medal(i,r.time)+' · '+bitcount(r.bells)+'/3 bells':b.disabled?'Locked':(j===2?'Guardian stage':'Ready')}</small>`;
    card.querySelector('.au-levels').append(b);
   }
   map.append(card);
  }
 }
 function pane(html){curtain.classList.remove('au-puzzle-curtain');curtain.innerHTML=html;curtain.hidden=false;}
 function home(scroll=true){
  clear();mode='home';root.dataset.mode=mode;head.hidden=false;game=createGame(save.runStage<campaign.length?save.runStage:0);
  const resume=save.runStage>0&&save.runStage<campaign.length;
  const startLabel=resume?'Start over at stage 1':'Start from stage 1';
  const actions=resume?`<button class="au-primary" type="button" data-act="start">Continue at stage ${save.runStage+1}</button><button type="button" data-act="first">${startLabel}</button>`:`<button class="au-primary" type="button" data-act="start">${startLabel}</button>`;
  pause.hidden=buttons.hidden=hud.hidden=stageLabel.hidden=boss.hidden=note.hidden=track.hidden=q('.au-help').hidden=true;
  pane(`<div class="au-cover"><div class="au-kicker">A WINTER NIGHT RESCUE</div><h3>Miso’s<br><em>Aurora Run</em></h3><p>The northern lights have gone dark. Run, leap and solve trail challenges to bring the sky back to life.</p><div class="au-menu">${actions}<button type="button" data-act="map">Trail map</button></div><small>4 worlds · 12 stages · 36 hidden moonbells</small></div>`);
  drawMap();map.hidden=false;redraw();
  if(scroll){q('[data-act=start]').focus({preventScroll:true}); if(dialog)dialog.scrollTop=0;}
 }
 function switchToPlay(){
  if(rotationNeeded())return;
  if(save.sound)snd.arm();
  mode='play';root.dataset.mode=mode;head.hidden=false;curtain.classList.remove('au-puzzle-curtain');curtain.hidden=map.hidden=true;
  buttons.hidden=pause.hidden=hud.hidden=stageLabel.hidden=track.hidden=q('.au-help').hidden=false;
  stageLabel.textContent='World '+(game.map.zone+1)+' · Stage '+(game.map.index+1)+' of '+campaign.length+' · '+game.map.name;
  root.focus({preventScroll:true});
  if(dialog)dialog.scrollTop=0;
  hudKey=statusValue='';render();last=0;acc=0;
  cancelAnimationFrame(id);id=requestAnimationFrame(loop);
 }
 function launch(i){
  if(rotationNeeded()||i<0||i>save.open||i>=campaign.length)return;
  clear();game=createGame(i);
  switchToPlay();
 }
 function leavePuzzle(){
  if(mode!=='puzzle'||rotationNeeded())return;
  stepBackFromGate(game);switchToPlay();
 }
 function showRuneGate(){
  const lock=game.puzzleWaiting;
  if(!lock||mode!=='play')return;
  clear();mode='puzzle';root.dataset.mode=mode;cancelAnimationFrame(id);
  pause.hidden=buttons.hidden=true;
  renderRunePuzzle(curtain,{spec:lock.spec,number:lock.number,
   onSolved(picks){if(submitGate(game,picks)&&save.sound)snd.sfx('unlock');},
   onContinue(){switchToPlay();},onLeave:leavePuzzle,onNote(note){if(save.sound){snd.arm();snd.sfx('note-'+note);}}});
 }
 function pauseNow(){
  if(mode!=='play')return;
  mode='pause';root.dataset.mode=mode;clear();cancelAnimationFrame(id);
  pause.hidden=buttons.hidden=true;
  pane(`<div class="au-message"><div class="au-kicker">CATCH YOUR BREATH</div><h3>Paused</h3><p>${game.map.name}</p><div class="au-menu"><button type="button" class="au-primary" data-act="resume">Resume</button><button type="button" data-act="restart">Restart stage</button><button type="button" data-act="home">Trail map</button></div></div>`);
  q('[data-act=resume]').focus({preventScroll:true});
 }
 function win(){
  if(mode!=='play')return;
  const {index,zone,guardian}=game.map,{stats:r,finale,next}=finishStage(save,game);
  persist();clear();mode='win';root.dataset.mode=mode;cancelAnimationFrame(id);
  head.hidden=buttons.hidden=pause.hidden=hud.hidden=stageLabel.hidden=boss.hidden=note.hidden=track.hidden=q('.au-help').hidden=true;
  if(finale){
   const bells=Object.values(save.records).reduce((total,stage)=>total+bitcount(stage.bells),0);
   pane(`<div class="au-message au-finale"><div class="au-finale-emblem" aria-hidden="true">✦</div><div class="au-kicker">THE AURORA IS BACK</div><h3>You Win!</h3><p>Miso brought the northern lights home. Merry Christmas, sweetheart. ♡</p><div class="au-finale-stats"><span><strong>${campaign.length}/${campaign.length}</strong> stages cleared</span><span><strong>${bells}/${campaign.length*3}</strong> moonbells found</span></div><div class="au-menu"><button type="button" class="au-primary" data-act="exit">Back to calendar</button></div></div>`);
   q('.au-finale [data-act=exit]').focus({preventScroll:true});
  }else{
   const rank=medal(index,game.tick);
   const nextWorld=guardian&&worlds[zone+1];
   const heading=nextWorld?'WORLD '+(zone+1)+' CLEARED':'STAGE CLEARED';
   const worldNote=nextWorld?`<p>Next world: ${nextWorld.name}</p>`:next===null?'<p>To see the finale, clear all 12 stages in order from the main menu.</p>':'';
   const proceed=next===null?'<button type="button" class="au-primary" data-act="exit">Back to calendar</button>':'<button type="button" class="au-primary" data-act="next">Next stage</button>';
   pane(`<div class="au-message au-clear"><div class="au-kicker">${heading} · STAGE ${index+1} OF ${campaign.length}</div><h3>${game.map.name}</h3>${worldNote}<div class="au-results"><b data-medal="${rank.toLowerCase()}">${rank} medal</b> ✦ ${game.sparks} sparks <span>◇ ${bitcount(game.bells)}/3 bells</span> ◷ ${time(game.tick)} <span>Best ${time(r.time)}</span>${game.bells===7?' <span>Moonbell sweep!</span>':''}</div><div class="au-menu">${proceed}</div></div>`);
   q('.au-clear .au-primary').focus({preventScroll:true});
  }
 }
 function render(){
  redraw();
  const p=game.player,h=game.map.guardian;
  const signature=[p.hearts,p.shield,game.sparks,game.bells].join('/');
  if(signature!==hudKey){
   hudKey=signature;q('.au-shield').hidden=!p.shield;
   const hearts=q('.au-hearts');hearts.textContent='♥'.repeat(p.hearts)+'♡'.repeat(3-p.hearts); hearts.setAttribute('aria-label',p.hearts+' hearts');
   const sparks=q('.au-sparks');sparks.textContent='✦ '+game.sparks;sparks.setAttribute('aria-label',game.sparks+' sparks');
   const bells=q('.au-bells');bells.textContent='◇ '+bitcount(game.bells)+'/3';bells.setAttribute('aria-label',bitcount(game.bells)+' of 3 moonbells');
  }
  boss.hidden=!(h?.active&&h.hp>0);
  if(!boss.hidden){ const bar=boss.querySelector('progress');boss.querySelector('b').textContent=h.name;bar.max=h.max;bar.value=h.hp; }
  const msg=game.noteTime>0?game.note:'';
  if(msg!==statusValue){statusValue=msg;note.textContent=msg;note.hidden=!msg;}
  track.firstElementChild.style.width=Math.round(Math.min(1,game.player.x/(game.map.goal.x))*100)+'%';
 }
 function loop(now){
  if(closed||!root.isConnected){dispose();return;}
  if(mode!=='play')return;
  acc+=Math.min(50,last?now-last:1000/60);last=now;
  let steps=0;
  while(acc>=1000/60&&steps<4){
   const active=new Set([...keys].map(k=>keyMap[k]).concat([...pointers.values()]));
   update(game,{left:active.has('left'),right:active.has('right'),jump:active.has('jump')||jumpTap});
   jumpTap=false;
   for(const cue of game.events)if(save.sound)snd.sfx(cue);
   game.events.length=0;
   acc-=1000/60;steps++;
   if(game.puzzleWaiting){render();showRuneGate();return;}
   if(game.won){render();win();return;}
  }
  render();id=requestAnimationFrame(loop);
 }
 function on(el,evt,fn){el.addEventListener(evt,fn,{signal});}
 on(sound,'click',()=>{
  save.sound=!save.sound;settings();persist();
  if(save.sound){snd.arm();snd.sfx('bell');}else snd.mute();
  
 });
 on(pause,'click',pauseNow);
 if(fullSupported){
  full.hidden=false;
  on(full,'click',()=>document.fullscreenElement===root?leaveFull():enterFull());
  on(document,'fullscreenchange',()=>{
   const active=document.fullscreenElement===root;
   full.textContent=active?'Exit full screen':'Full screen';
   full.setAttribute('aria-pressed',String(active));
   if(nativeFullscreen&&!active&&mode==='play')pauseNow();
   nativeFullscreen=active;
  });
 }
 on(portrait,'change',syncOrientation);
 on(help,'copy',e=>e.preventDefault());
 on(help,'selectstart',e=>e.preventDefault());
 on(help,'contextmenu',e=>e.preventDefault());
 on(root,'click',e=>{
  const b=e.target.closest('button');
  if(!b||!root.contains(b)||b.disabled)return;
  if(Object.hasOwn(b.dataset,'level')){launch(Number(b.dataset.level));enterFull();return;}
  if(b.dataset.act==='rotate'){sideways=true;syncOrientation();return;}
  if(b.dataset.act==='flip'){root.toggleAttribute('data-sideways-flipped');return;}
  if(b.dataset.act==='exit'){leaveFull();dialog?.close();return;}
  if(rotationNeeded())return;
  switch(b.dataset.act){
   case 'start':
    if(save.runStage>=campaign.length){save.runStage=0;persist();}
    launch(save.runStage);enterFull();break;
   case 'first':save.runStage=0;persist();launch(0);enterFull();break;
   case 'map':map.scrollIntoView({block:'start'});map.querySelector('button:not(:disabled)')?.focus({preventScroll:true});break;
   case 'home':home();break;
   case 'restart':launch(game.map.index);break;
   case 'resume':switchToPlay();break;
   case 'next':launch(game.map.index+1);break;
  }
 });
 on(root,'keydown',e=>{
  if(rotationNeeded()||e.ctrlKey||e.altKey||e.metaKey)return;
  if(mode==='puzzle'&&e.code==='Escape'){e.preventDefault();leavePuzzle();return;}
  if((e.code==='KeyP'||e.code==='Escape')&&(mode==='play'||mode==='pause')){
   e.preventDefault();if(!e.repeat){if(mode==='play')pauseNow();else switchToPlay();}return;
  }
  const dir=keyMap[e.code];
  if(mode!=='play'||!dir)return;
  e.preventDefault();
  if(dir==='jump'&&!keys.has(e.code)&&!e.repeat)jumpTap=true;
  if(!e.repeat||keys.has(e.code))keys.add(e.code);syncControls();
 });
 on(window,'keyup',e=>{if(keys.delete(e.code))syncControls();});
 on(window,'blur',()=>{setTimeout(()=>{if(closed)return;if(mode==='play')pauseNow();else clear();},0);});
 on(document,'visibilitychange',()=>{if(document.hidden&&mode==='play')pauseNow();});
 for(const b of root.querySelectorAll('[data-control]')){
  on(b,'pointerdown',e=>{
   if(mode!=='play'||(e.pointerType==='mouse'&&e.button!==0))return;
   e.preventDefault();try{b.setPointerCapture(e.pointerId);}catch{}
   pointers.set(e.pointerId,b.dataset.control);
   if(b.dataset.control==='jump')jumpTap=true;
   syncControls();
  });
  const release=e=>{pointers.delete(e.pointerId);syncControls();};
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])on(b,evt,release);
  on(b,'click',e=>{
   if(mode!=='play'||e.detail!==0)return;
   // Keyboard and assistive-technology activation without a pointer.
   const dir=b.dataset.control;
   if(dir==='jump'){jumpTap=true;return;}
   const pseudo='virtual-'+dir;
   pointers.set(pseudo,dir);syncControls();setTimeout(()=>{pointers.delete(pseudo);syncControls();},145);
  });
 }
 let observer;
 function dispose(){if(closed)return;closed=true;cancelAnimationFrame(id);events.abort();observer?.disconnect();sizeObserver.disconnect();snd.close();leaveFull();dialog?.classList.remove('aurora-dialog');}
 if(dialog){
  on(dialog,'close',dispose);
  on(dialog,'cancel',e=>{if(!rotationNeeded()&&mode==='puzzle'){e.preventDefault();leavePuzzle();return;}if(!rotationNeeded()&&(mode==='play'||mode==='pause')){e.preventDefault();if(mode==='play')pauseNow();else switchToPlay();}});
  observer=new MutationObserver(()=>{if(!root.isConnected||!dialog.open)dispose();});
  observer.observe(host,{childList:true});
  observer.observe(dialog,{attributes:true,attributeFilter:['open']});
 }
 settings();home(false);syncOrientation();
};
