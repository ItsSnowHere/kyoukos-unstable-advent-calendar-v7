import {LOOKS,createWinterSets} from './gift-remix-scenery.mjs?v=day14-12';
import {freshScore,expire,tapAt} from './gift-beat.mjs?v=day14-3';
import {ACTS,actionFor,actionLabel,readyLabel,actionCue,drawAct} from './gift-remix-acts.mjs?v=day14-12';
import {HITS} from './gift-remix-hits.mjs?v=day14-7';

const colors=[
 ['#30106b','#ec5674','#ffe593'],['#103052','#208b9f','#adffde'],['#482457','#a84070','#ffe0c5'],
 ['#14324d','#745bb8','#e7d8ff'],['#4d163f','#f26d55','#ffdfaf'],['#1f3567','#62a8d1','#d5fffb'],
 ['#133c43','#33977c','#efffa6'],['#3d2659','#8553a7','#ffd7e0']
];
// Original Christmas equivalents of the 24 motifs, not Nintendo artwork or cue charts.
export const SCENES=[
 ['gift','Miso’s Workshop','Wrap','Tap','Tie','Bow'],
 ['disc','Chornobyl Dog’s Disc Catch','Ready','Throw','Catch','Woof'],
 ['march','Christmas Audience','Left','Right','Step','March'],
 ['feed','The Cookie Monster','Mix','Toss','Crunch','Yum'],
 ['car','Sleigh School','Glide','Turn','Brake','Go'],
 ['rocket','Frog’s Frost Rocket','Three','Two','One','Hop'],
 ['crab','Claws in the Cocoa','Dip','Clack','Sip','Snap'],
 ['bugs','Firefly Lanterns','Glow','Wait','Catch','Shine'],
 ['catch','Marshmallow Catch','Watch','Float','Catch','Soft'],
 ['hoop','Wreath Jump','Back','Run','Jump','Through'],
 ['bolt','Winter Lightning','Brr','Hold','Flash','Boom'],
 ['recycle','Ribbon Recycling','Paper','Ribbon','Sort','Save'],
 ['moon','The Sneezing Moon','Ah','Ah','Choo','Bless!'],
 ['tea','Midnight Tea','Pour','Steam','Sip','Aaah'],
 ['pop','Bubble-Wrap Lab','Press','Pop','Press','Pop'],
 ['wipe','Frosty Windscreen','Left','Sweep','Right','Clear'],
 ['goal','North Pole Target Booth','Load','Aim','Throw','Goal'],
 ['hurdle','Stocking Hurdles','Run','Up','Over','Go'],
 ['talk','Alien Gift Exchange','Beep','Boop','Hi','Hug'],
 ['chop','Gingerbread Prep','Roll','Slice','Tap','Bake'],
 ['umbrella','Candy-Cane Parasol','Lift','Twirl','Spin','Up'],
 ['dance','Aurora Dance Floor','Step','Slide','Clap','Turn'],
 ['slash','Candy-Cane Duel','Wait','Draw','Slice','Ting'],
 ['brush','Brush the Snow Away','Sweep','Push','Clear','Shine'],
 ['gift','Back to Miso’s Workshop','Love','You','Merry','Christmas']
];
// Calibrated against the exported recording: the broadband attacks are
// consistently ~49–53 ms after the 135 BPM grid, across all 137 seconds.
export const BEAT=4/9, HALF=2*BEAT, OFFSET=.052, LEAD=4, LENGTH=6;
export const END=OFFSET+(LEAD+LENGTH*SCENES.length)*HALF;
export const TRACK='./gift-remix-ado.mp3?v=day14-4';
const when=b=>OFFSET+b*HALF;
const secs=scene=>when(LEAD+scene*LENGTH);
const pad=i=>.13+.74*i/3;
const padEntry=(stage,p)=>HITS[stage].find(n=>n[0]===p);
const pattern=stage=>HITS[stage].map(([p])=>p);
const watchTime=(stage)=>secs(stage), echoTime=(stage)=>secs(stage)+3*HALF;
export const FEEL={tap:28,left:[15,33,15],right:76,turn:[26,25,26,25,26,25,26]};
export function sceneAt(t){return Math.max(0,Math.min(SCENES.length-1,Math.floor((t-secs(0)+1e-8)/(LENGTH*HALF))));}
export function remixChart(){
 const calls=[],targets=[],turns=[];
 SCENES.forEach((_,stage)=>{
   turns.push({time:echoTime(stage),stage,action:'turn'});
   HITS[stage].forEach(([i,show,reply])=>{
     calls.push({time:show/1000,stage,pad:i,action:actionFor(stage,i)});
     targets.push({time:reply/1000,stage,pad:i,action:actionFor(stage,i)});
   });
 });
 return {calls,targets,sounds:[...calls,...turns].sort((a,b)=>a.time-b.time),pulse:HALF,guidedWindow:.32,end:END};
}
export function feelThrough(events,index,t,emit){
 while(events[index]?.time<=t){
   const event=events[index++];
   if(t-event.time<=.090)emit(FEEL[event.action],event);
 }
 return index;
}
export function playAction(score,t,stage,action){
 const expired=expire(score,t);
 const note=score.chart.targets[score.next];
 if(!note||note.stage!==stage||Math.abs(note.time-t)>score.windowSize||phraseAt(t,stage)!=='echo')return {result:'off',expired};
 if(note.action!==action)return {result:'wrong',expired};
 return {result:tapAt(score,t),expired};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function stageFocus(t,stage){
 const watch=phraseAt(t,stage)==='watch';
 const elapsed=t-secs(stage), crop=watch?clamp(elapsed/.24,0,1):elapsed>=3*HALF?clamp((.24-(elapsed-3*HALF))/.24,0,1):0;
 return {watch,zoom:1+.16*(crop*crop*(3-2*crop))};
}
export function beatMotion(t){
 const b=(t-OFFSET)/BEAT, i=Math.floor(b+1e-8), p=clamp(b-i,0,1);
 return {beat:i,contact:Math.pow(1-Math.sin(Math.PI*p),3),lift:Math.sin(Math.PI*p),accent:i%4===0};
}
export function phraseAt(t,stage){
 const p=(t-secs(stage))/HALF;
 return p<-.00001?'count':p<3-.00001?'watch':'echo';
}
export function ballAt(t,stage){
 const phase=phraseAt(t,stage), echo=phase==='echo', start=echo?echoTime(stage):watchTime(stage);
 const n=t-start;
 const nodes=[[0,.055],...HITS[stage].map(([i,show,reply])=>[(echo?reply:show)/1000-start,pad(i)]),[3*HALF,.945]];
 for(let i=1;i<nodes.length;i++){
   const [b,x]=nodes[i], [a,y]=nodes[i-1];
   if(n<=b+1e-8||i===nodes.length-1){
     const u=clamp((n-a)/(b-a),0,1);
     return {x:y+(x-y)*u,lift:Math.sin(Math.PI*u),phase};
   }
 }
}

// The guide lands on every quarter-note beat. Replace the metronome time
// with the measured song attacks wherever that beat has a playable cue.
const GUIDE_HITS=new Map(HITS.flatMap(row=>row.flatMap(([,a,b])=>[a/1000,b/1000]))
 .map(t=>[Math.round((t-OFFSET)/BEAT),t]));
const guideBeat=i=>GUIDE_HITS.get(i)??OFFSET+i*BEAT;
const BEAT_TRAIL=HITS.map((row,stage)=>{
 const head=secs(stage),turn=echoTime(stage),end=secs(stage+1);
 return [[head,.055],...row.map(([p,d])=>[d/1000,pad(p)]),
   [turn,.055],...row.map(([p,,r])=>[r/1000,pad(p)]),[end,.055]];
});
export function beatMarks(t,stage){
 const phase=phraseAt(t,stage);
 return Array.from({length:4},(_,i)=>{
   const n=padEntry(stage,i), lit=Boolean(n&&t>=n[1]/1000-1e-8);
   return {pad:i,x:pad(i),lit,
     newlyLit:phase==='watch'&&lit&&t-n[1]/1000<.23,
     due:phase==='echo'&&lit&&Math.abs(t-n[2]/1000)<.115};
 });
}
export function snowballAt(t,stage=sceneAt(t)){
 let n=Math.floor((t-OFFSET)/BEAT);
 if(t<guideBeat(n)-1e-8)n--;
 else if(t>=guideBeat(n+1)-1e-8)n++;
 const start=guideBeat(n),stop=guideBeat(n+1);
 const p=clamp((t-start)/(stop-start),0,1);
 const trail=BEAT_TRAIL[stage];
 let x=.055;
 for(let i=1;i<trail.length;i++){
   const [b,bx]=trail[i];if(t>b&&i<trail.length-1)continue;
   const [a,ax]=trail[i-1],r=clamp((t-a)/(b-a),0,1);
   const easing=r*r*(3-2*r);x=ax+(bx-ax)*easing;break;
 }
 return {x,phase:phraseAt(t,stage),
   jump:4*p*(1-p),land:Math.pow(1-Math.min(p,1-p)*2,6),
   cue:GUIDE_HITS.has(n)&&t-start<.105};
}

function art(canvas){
 let c; try{c=canvas.getContext('2d');}catch{} if(!c)return ()=>{};
 const dog=new Image(),miso=new Image();miso.src='./assets/cheetah.svg';dog.src='./assets/christmas-dog.svg';
 const ellipse=(x,y,rx,ry,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();};
 const poly=(a,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(...a[0]);for(const p of a.slice(1))c.lineTo(...p);c.closePath();c.fill();};
 const star=(x,y,r,col)=>poly(Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,d=i%2?r*.25:r;return [x+Math.cos(a)*d,y+Math.sin(a)*d];}),col);
 const img=(el,x,y,w,h)=>{if(el.complete&&el.naturalWidth)c.drawImage(el,x,y,w,h);};
 const ramp=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,Math.min(18,h/2));c.fill();};
 const scenery=createWinterSets(canvas);
 return (stage,t,{playing=false,reaction='',guide=true,softMotion=false,impact=0,effect=0,action,next,approach=0,caught=null}={})=>{
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   const d=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}
   c.setTransform(d,0,0,d,0,0);
   const palette=colors[stage%colors.length],m=beatMotion(t);
   const beat=playing&&!softMotion?m.contact:0, hop=playing&&!softMotion?m.lift:0;
   const hit=reaction==='perfect'||reaction==='good', demo=reaction==='demo';
   const kick=softMotion?0:impact;
   const focus=playing?stageFocus(t,stage):{watch:false,zoom:1};
   const zoom=(softMotion?1:focus.zoom)+.014*beat+(m.accent?.008*beat:0)+.036*kick;
   c.save();c.translate(w/2+(m.beat%2?1:-1)*beat*1.65+Math.sin(kick*25)*8*kick,h/2+beat*2.7+kick*4);
   c.scale(zoom,zoom);c.translate(-w/2,-h/2);
   scenery(c,w,h,stage,t,{watch:focus.watch,soft:softMotion,beat});
   const [key,,...words]=SCENES[stage], size=Math.min(w,h),layout=w>h*1.1;
   const scale=Math.min(w*.23,h*.39);

   const game=ACTS[stage], propX=w*(key==='gift'?(layout?.36:.42):.50),propY=h*(layout?.49:.47);
   c.save();c.translate(propX,propY);c.rotate((m.beat%2?1:-1)*beat*.027);c.translate(-propX,-propY);
   c.shadowColor=focus.watch?'#160a1b80':'#0e122877';c.shadowBlur=Math.min(13,size*.016);c.shadowOffsetY=Math.min(7,size*.009);
   drawAct(c,game,{x:propX,y:propY,u:Math.min(w*(layout?.24:.32),h*(layout?.35:.23)),touch:hit||demo,action,next,approach,impact:kick,effect,demo:focus.watch,beat,layout,colors:palette});c.restore();
   if(key==='disc'){c.save();if(focus.watch)c.filter='brightness(.52) sepia(.35)';img(dog,w*.74,h*.57-hop*size*.03,scale*.67,scale*.67);c.restore();}
   if(key==='gift'){
     const x=w*(layout?.80:.77),y=h*(layout?.65:.65), paw=(hit||demo)?size*.030:-hop*size*.037;
     ellipse(x,y+scale*.23,scale*.55,scale*.12,palette[0]+'ac');
     c.save();c.translate(x,y+paw);c.rotate(beat*.07);c.scale(1+beat*.07,1-beat*.07);
     if(focus.watch)c.filter='brightness(.58) sepia(.23)';
     img(miso,-scale*.5,-scale*.76,scale,scale);c.restore();
   }
   if((hit||demo)&&game.id!=='crowd'){
     for(let i=0;i<9;i++){
       const angle=Math.PI*(.17+.083*i),r=size*(.16+effect*.10+i%2*.035);
       star(propX+Math.cos(angle)*r,propY-Math.sin(angle)*r,Math.max(1,(3+i%2*4)*(1-effect)),i%3===0?'#fff5cd':palette[2]);
     }
   }
   c.restore();
   if(!playing)return;
   // The snowball is drawn above the camera layer, so a close-up can
   // never crop it out. It is not a button or an input during watch.
   const snow=snowballAt(t,stage);
   const wide=w>h*1.1, x0=w*(wide?.245:.09), width=w*(wide?.51:.82);
   const floor=Math.min(h*.87,h-72), radius=clamp(size*.032,12,30);
   const hopHeight=Math.min(h*.107,80), bx=x0+snow.x*width;
   const by=floor-radius-(softMotion?0:snow.jump*hopHeight);
   // The demo lights only scored beats, exactly under the landing.
   // Their positions are shared by the demo and reply even as the lens pulls out.
   ramp(x0-10,floor-11,width+20,26,'#10173aaa');
   ramp(x0,floor+2,width,2,'#c7e9ff76');
   for(const mark of beatMarks(t,stage)){
     const tx=x0+mark.x*width;
     const done=caught?.has(stage*4+mark.pad);
     const strong=mark.newlyLit||mark.due;
     const mw=clamp(width*.083,22,57), mh=strong?14:10;
     if(mark.lit){
       ellipse(tx,floor+2,mw*(strong?.73:.51),strong?15:10,done?'#5dfbc470':'#ffd98766');
       ramp(tx-mw*.5,floor-mh*.5,mw,mh,6,done?'#a1f7db':strong?'#fff5b9':'#ffce74');
       ellipse(tx,floor,3,3,done?'#236f63':'#fff5d5');
       if(strong){star(tx-mw*.63,floor-7,5,'#fff3c6');star(tx+mw*.62,floor-7,4,'#fff3c6');}
     }else{
       ramp(tx-mw*.24,floor-2,mw*.48,5,3,'#c7e4f076');
     }
     if(key==='gift'&&!focus.watch&&mark.lit){
       c.textAlign='center';c.textBaseline='top';c.fillStyle=done?'#a6f7df':'#fff0c1';
       c.font='800 '+clamp(width*.043,11,22)+'px system-ui';c.fillText(words[mark.pad],tx,floor+10,width*.20);
     }
   }
   ellipse(bx,floor-4,radius*(.85-snow.jump*.41),radius*.17,'#0c18395a');
   c.save();c.translate(bx,by);c.scale(1+(softMotion?0:snow.land*.15),1-(softMotion?0:snow.land*.13));
   const ice=c.createRadialGradient(-radius*.36,-radius*.49,radius*.07,0,0,radius*1.12);
   ice.addColorStop(0,'#ffffff');ice.addColorStop(.52,'#effaff');ice.addColorStop(.83,'#b8e4f3');ice.addColorStop(1,'#6eadd3');
   c.fillStyle=ice;c.strokeStyle='#e6f9ff';c.lineWidth=1.5;
   c.beginPath();
   for(let i=0;i<=36;i++){
     const a=i/36*Math.PI*2;
     const r=radius*(1+Math.sin(a*7)*.026+Math.cos(a*11)*.021+Math.sin(a*3)*.035);
     const x=Math.cos(a)*r,y=Math.sin(a)*r;
     if(i)c.lineTo(x,y);else c.moveTo(x,y);
   }
   c.closePath();c.fill();c.stroke();
   for(let i=0;i<16;i++){
     const a=i*2.39, r=radius*Math.sqrt((i+.4)/16)*.79;
     const x=Math.cos(a)*r,y=Math.sin(a)*r;
     ellipse(x,y,radius*(.032+i%3*.009),radius*.038,i%2?'#ffffffb8':'#85bfde59');
   }
   star(-radius*.40,-radius*.34,radius*.25,'#ffffff');
   c.restore();
   if(snow.cue){
     const shade=focus.watch?'#fff9ee':'#ffe6ad';
     star(bx-radius*1.28,floor-radius*.37,radius*.30,shade);
     star(bx+radius*1.27,floor-radius*.49,radius*.20,'#d7f8ff');
   }

 };
}

export function renderGiftRemix(host){
 const doc=host.ownerDocument, modal=host.closest('dialog');
 const shell=doc.createElement('section');shell.className='gift-remix';
 shell.setAttribute('aria-label','Miso’s Christmas Remix');
 shell.innerHTML=`
 <canvas class="gr-art" aria-hidden="true"></canvas><div class="gr-impact" aria-hidden="true"></div>
 <header class="gr-top"><div><p>DAY 15 • THE KYOUKO ARC</p><strong class="gr-scene">Miso’s Workshop</strong><small class="gr-index">Scene 01 / 25</small><span class="gr-set">Copper Ribbon</span></div>
 <div class="gr-tools"><button type="button" class="gr-full">Fullscreen</button><button type="button" class="gr-back" aria-label="Back to calendar">✕</button></div></header>
 <div class="gr-main"><p class="gr-phase" aria-hidden="true"></p><p class="gr-cue">Get ready</p><p class="gr-how"></p><strong class="gr-demo-action" aria-hidden="true"></strong><p class="gr-status" aria-live="polite"></p></div>
 <div class="gr-overlay"><div class="gr-card"><div class="gr-seal" aria-hidden="true">❄</div><span>THE CHRISTMAS SPECIAL · 15</span><h2>Miso’s<br>Christmas Remix</h2><p class="gr-copy">Watch the snowball light up the beats, then tap when it lands on those same marks.</p><p class="gr-credit">♪ Love me forever! · Ado</p><details class="gr-feel"><summary>Play by feel</summary><p>Short buzz: tap. Two short: left. One long: right. Four pulses and a chime mean it’s your turn. In two-button scenes, use either half of the playfield.</p></details><label><input type="checkbox" class="gr-guide" checked> Easy timing</label><button type="button" class="gr-start">Start remix</button></div></div>
 <footer class="gr-bottom"><progress class="gr-progress" max="1" value="0" aria-label="Song progress"></progress><div class="gr-controls"><span class="gr-score">0 hits · 0 misses</span><div class="gr-inputs"><button type="button" class="gr-tap">Stamp</button><button type="button" class="gr-alt" hidden></button></div><button type="button" class="gr-pause">Pause</button></div></footer>`;
 if(modal)modal.classList.add('gr-modal');host.append(shell);
 const $=s=>shell.querySelector('.gr-'+s),render=art($('art'));
 const audio=new Audio(TRACK);audio.preload='auto';
 const caught=new Set();
 const chart=remixChart(), easy=$('guide'), start=$('start'), overlay=$('overlay');
 const text=(x,s)=>{if(x.textContent!==s)x.textContent=s;};
 let running=false,resuming=false,paused=false,finished=false,last=0,frame=0,attempt=0,score,reaction='',reactUntil=0,scene=-1,ctx,disposed=false,soundIndex=0, feelIndex=0, callIndex=0, impactAt=-1, lastAction='', wrongUntil=0;
 const soft=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const setScore=()=>text($('score'),(score.good+score.perfect)+' hits · '+score.missed+' misses');
 const activeSounds=new Set();
 const vibrate=(pattern)=>{try{window.navigator.vibrate?.(pattern);}catch{}};
 const sound=(frequency,delay=0,volume=.075,floor=.6)=>{
   if(!ctx||ctx.state!=='running')return;
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+Math.max(0,delay);
   o.type=frequency<450?'square':'triangle';o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(frequency*floor,t+.09);
   g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);
   o.connect(g);g.connect(ctx.destination);activeSounds.add(o);o.onended=()=>{activeSounds.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+.12);
 };
 function sync(t){
   const nextStage=sceneAt(t), game=ACTS[nextStage];
   if(nextStage!==scene){
     scene=nextStage;text($('scene'),SCENES[scene][1]);text($('index'),'Scene '+String(scene+1).padStart(2,'0')+' / '+SCENES.length);
     text($('set'),LOOKS[scene][1]);shell.dataset.set=LOOKS[scene][0];
     text($('how'),game.help+' '+(game.mode==='choose'?'(← / → keys)':'(or Space)'));
     text($('tap'),game.labels[0]);
     text($('alt'),game.labels[1]??'');$('alt').hidden=game.mode!=='choose';
     shell.dataset.control=game.mode;
   }
   $('progress').value=t/chart.end;
   const phase=phraseAt(t,scene), target=score?.chart.targets[score.next];
   const cue=Boolean(phase==='echo'&&target?.stage===scene&&Math.abs(target.time-t)<=score.windowSize);
   if(!audio.paused&&audio.readyState>=2){
     while(chart.sounds[soundIndex]?.time<=t+.045){
       const n=chart.sounds[soundIndex++];
       if(n.time<t-.090)continue;
       const d=n.time-t;
       if(n.action==='turn'){sound(585,d,.12,.99);sound(844,d+.085,.13,.99);}
       else if(n.action==='left'){sound(385,d,.125,.86);}
       else if(n.action==='right'){sound(1270,d,.12,.89);}
       else sound(actionCue(ACTS[n.stage],n.action),d,.13);
     }
     feelIndex=feelThrough(chart.sounds,feelIndex,t,vibrate);
   }
   while(chart.calls[callIndex]?.time<t-.38)callIndex++;
   const first=chart.calls[callIndex], demo=phase==='watch'&&first?.stage===scene&&t>=first.time&&t<first.time+.36?first:null;
   const nearby=chart.calls.slice(callIndex,callIndex+2);
   const coming=phase==='watch'?demo??nearby.find(n=>n.stage===scene&&n.time>t):target?.stage===scene?target:null;
   const hit=t<reactUntil&&!!(reaction==='perfect'||reaction==='good'), impact=clamp(1-(t-impactAt)/.155,0,1);
   const visualHit=t-impactAt<.37&&t>=impactAt;
   text($('cue'),phase==='count'?'Get ready…':phase==='watch'?'LOOK AT THIS!':hit?(reaction==='perfect'?'Perfect!':'On beat!'):t<wrongUntil?'Other side!':cue?readyLabel(game,target.action):'YOUR TURN!');
   text($('phase'),phase==='watch'?'01 · THE DEMO':phase==='echo'?'02 · YOUR TURN':'COUNT IN');
   shell.dataset.cue=cue?'now':'wait';shell.dataset.phase=phase;shell.dataset.action=demo?.action??(cue?target.action:'');
   text($('demo-action'),demo?actionLabel(game,demo.action).toUpperCase():'');
   $('bottom').hidden=phase==='watch';
   shell.style.setProperty('--gr-hit',soft?0:impact);
   render(scene,t,{playing:true,reaction:visualHit?'good':demo?'demo':'',guide:true,softMotion:soft,impact,
     effect:demo?clamp((t-demo.time)/.36,0,1):visualHit?clamp((t-impactAt)/.37,0,1):0,
     action:visualHit?lastAction:demo?.action,next:coming?.action,approach:coming?clamp(1-(coming.time-t)/.55,0,1):0,caught});

 }
 function finish(){
   running=false;paused=false;finished=true;audio.pause();vibrate(0);for(const tone of activeSounds)try{tone.stop();}catch{}cancelAnimationFrame(frame);
   expire(score,chart.end);setScore();overlay.hidden=false;shell.dataset.running='false';shell.dataset.phase='idle';$('bottom').hidden=false;
   text($('copy'),(score.perfect+score.good)+' / '+chart.targets.length+' beats caught · Best streak '+score.bestStreak+'. Merry Christmas, sweetheart. ♡');
   text(start,'Play again');start.focus({preventScroll:true});
 }
 function loop(){
   if(!running||disposed)return;
   const t=audio.currentTime;last=t;
   if(t>=chart.end||audio.ended){finish();return;}
   if(doc.hidden){pause();return;}
   if(expire(score,t)){reaction='miss';reactUntil=t+.28;setScore();}
   sync(t);frame=requestAnimationFrame(loop);
 }
 async function play(){
   if(running||resuming||disposed)return;
   const id=++attempt;resuming=true;start.disabled=true;
   const resume=paused;
   wrongUntil=0;if(!resume){caught.clear();audio.currentTime=0;last=0;scene=-1;score=freshScore(chart,easy.checked);setScore();reaction='';reactUntil=0;soundIndex=0;feelIndex=0;callIndex=0;impactAt=-1;}
   const C=window.AudioContext||window.webkitAudioContext;
   try{if(!ctx&&C)ctx=new C();ctx?.resume().catch(()=>{});}catch{}
   try{
    await audio.play();if(id!==attempt||disposed){audio.pause();return;}
    running=true;paused=false;finished=false;overlay.hidden=true;shell.dataset.running='true';
    $('tap').focus({preventScroll:true});loop();
   }catch{if(id===attempt)text($('copy'),'The song didn’t start. Tap again to retry.');}
   finally{resuming=false;start.disabled=false;}
 }
 function pause(){
   if(!running)return;
   running=false;paused=true;audio.pause();vibrate(0);for(const tone of activeSounds)try{tone.stop();}catch{}cancelAnimationFrame(frame);
   overlay.hidden=false;shell.dataset.running='false';shell.dataset.phase='idle';$('bottom').hidden=false;text($('copy'),'The music is paused right where you left off.');text(start,'Resume');start.focus({preventScroll:true});
 }
 function strike(action){
   if(!running)return;
   const t=audio.currentTime, stage=sceneAt(t), {result,expired}=playAction(score,t,stage,action);
   if(expired)setScore();
   if(result==='off')return;
   if(result==='wrong'){wrongUntil=t+.28;return;}
   const scored=score.chart.targets[score.next-1];if(scored)caught.add(scored.stage*4+scored.pad);
   reaction=result;lastAction=action;reactUntil=t+.21;impactAt=t;setScore();sound(actionCue(ACTS[stage],action)*(result==='perfect'?1.33:1.04),0,.14);
   vibrate(result==='perfect'?28:18);
 }
 function current(){return ACTS[sceneAt(audio.currentTime)];}
 function down(side){strike(current().mode==='choose'?side:'tap');}
 function dispose(){
   if(disposed)return;disposed=true;attempt++;running=false;audio.pause();vibrate(0);for(const tone of activeSounds)try{tone.stop();}catch{}cancelAnimationFrame(frame);watch.disconnect();
   if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
   doc.removeEventListener('keydown',key);doc.removeEventListener('fullscreenchange',fullState);doc.removeEventListener('visibilitychange',visibility);
   if(doc.fullscreenElement===shell)doc.exitFullscreen?.()?.catch(()=>{});
   modal?.classList.remove('gr-modal');
 }
 function direction(code){return /^(ArrowLeft|KeyA)$/.test(code)?'left':/^(ArrowRight|KeyD)$/.test(code)?'right':code==='Space'?'left':null;}
 function key(e){
   if(e.code==='Escape'&&running&&!doc.fullscreenElement){e.preventDefault();pause();return;}
   const side=direction(e.code);if(!side||!running||e.repeat||e.target.closest?.('.gr-tools,.gr-pause'))return;
   e.preventDefault();down(e.code==='Space'&&e.target===$('alt')?'right':side);
 }
 function visibility(){if(doc.hidden)pause();}
 function fullState(){text($('full'),doc.fullscreenElement===shell?'Exit fullscreen':'Fullscreen');}
 $('full').onclick=async()=>{
  if(doc.fullscreenElement===shell){await doc.exitFullscreen();return;}
  if(shell.requestFullscreen){try{await shell.requestFullscreen();return;}catch{}}
  text($('status'),'The game already fills this browser window.');
 };
 $('pause').onclick=pause;start.onclick=play;
 $('back').onclick=()=>{dispose();modal?.close();};
 shell.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||!running||e.target.closest('.gr-tools,.gr-pause'))return;
   const clicked=e.target.closest('.gr-inputs button');
   e.preventDefault();
   const bounds=shell.getBoundingClientRect();
   const side=clicked?(clicked===$('alt')?'right':'left'):(e.clientX<bounds.left+bounds.width/2?'left':'right');
   down(side);
 });
 for(const [button,side] of [[$('tap'),'left'],[$('alt'),'right']]){
   button.onclick=e=>{if(e.detail!==0||!running)return;down(side);};
 }
 audio.addEventListener('ended',()=>{if(running)finish();});
 doc.addEventListener('keydown',key);doc.addEventListener('visibilitychange',visibility);doc.addEventListener('fullscreenchange',fullState);
 modal?.addEventListener('close',dispose,{once:true});
 const watch=new ResizeObserver(()=>{if(!running)render(sceneAt(last),last,{playing:paused||finished,softMotion:soft,caught});});watch.observe(shell);
 $('art').style.touchAction='none';render(0,0,{softMotion:soft});
}
