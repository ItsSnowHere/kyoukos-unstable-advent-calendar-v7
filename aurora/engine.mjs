import {assessPuzzle} from './puzzles.mjs';
import {buildLevel,GROUND,campaign,isCampaignFinale} from './levels.mjs';
export const WIDTH=768, HEIGHT=430, KEY='kyouko-aurora-run-v1';
export function viewportMetrics(cssWidth,cssHeight,devicePixelRatio=1){
 const height=cssHeight<=540?456:HEIGHT;
 const ratio=Math.max(1,Math.min(2,devicePixelRatio||1));
 const pxW=Math.max(1,Math.round(cssWidth*ratio)),pxH=Math.max(1,Math.round(cssHeight*ratio));
 const scale=pxH/height;
 return {pxW,pxH,scale,width:pxW/scale,height};
}
export function cameraTarget(g){
 const w=g.viewWidth||WIDTH,p=g.player;
 return Math.max(0,Math.min(Math.max(0,g.map.width-w),p.x-w*.32+p.vx*8));
}

export const blankSave=()=>({open:0,runStage:0,records:{},sound:false});
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const overlap=(a,b)=>a.x+a.w>b.x && a.x<b.x+b.w && a.y+a.h>b.y && a.y<b.y+b.h;
const crossX=(a,b)=>a.x+a.w-3>b.x && a.x+3<b.x+b.w;
const bitcount=n=>Number(!!(n&1))+Number(!!(n&2))+Number(!!(n&4));
export {bitcount};
const goldSeconds=[23,27,42,29,30,47,31,34,52,34,38,61];
export function medal(index,ticks){
 const gold=goldSeconds[index]||35;
 return ticks<=gold*60?'Gold':ticks<=Math.round(gold*1.6)*60?'Silver':'Bronze';
}
export const groundSpeed=6.3;
export const sparkReach=56;
export function attractSpark(i,p){
 if(i.type!=='spark'||i.used)return;
 i.anchorX??=i.x;i.anchorY??=i.y;
 const dx=p.x+p.w/2-(i.x+i.w/2),dy=p.y+p.h*.5-(i.y+i.h/2);
 // A small radius and a speed cap keep sparks from following Miso across rooms.
 if(p.y+p.h<GROUND+10 && dx*dx+dy*dy<sparkReach*sparkReach && Math.abs(p.x-i.anchorX)<sparkReach+15){
  const d=Math.hypot(dx,dy), step=Math.min(d,.8+(1-d/sparkReach)*4.15);
  if(d>.1){i.x+=dx*step/d;i.y+=dy*step/d;}
 }else{
  i.x+=(i.anchorX-i.x)*.12;i.y+=(i.anchorY-i.y)*.12;
 }
}


export function readSave(storage) {
 try{
  const v=JSON.parse(storage.getItem(KEY)), out=blankSave();
  if(v&&typeof v==='object'){
   const records=v.records||{};
   for(let i=0;i<campaign.length;i++){
    const r=records[i]; if(!r||!Number.isInteger(r.time)||r.time<=0) break;
    out.records[i]={time:r.time,sparks:clamp(Number(r.sparks)||0,0,999),bells:(r.bells|0)&7};
    out.open=Math.min(i+1,campaign.length-1);
   }
   // Legacy saves used "open" for both trail-map access and continuing the run.
   // Preserve the record book, but never silently load its highest stage.
   out.runStage=Number.isInteger(v.runStage)?clamp(v.runStage,0,Object.keys(out.records).length):0;
   out.sound=v.sound===true;
  }
  return out;
 }catch{return blankSave();}
}
export function record(save,index,clock,sparks,bells){
 const old=save.records[index];
 save.records[index]={time:old?Math.min(clock,old.time):clock,sparks:old?Math.max(sparks,old.sparks):sparks,bells:(old?.bells||0)|bells};
 save.open=Math.min(campaign.length-1,Math.max(save.open,index+1));
 return save.records[index];
}
export function finishStage(save,game){
 const {index}=game.map;
 const stats=record(save,index,game.tick,game.sparks,game.bells);
 const onRoute=save.runStage===index;
 const finale=onRoute&&isCampaignFinale(game);
 if(onRoute&&(index<campaign.length-1||finale))save.runStage=index+1;
 return {stats,finale,next:index+1<campaign.length?index+1:null};
}
export function createGame(index){
 const map=buildLevel(index);
 return {map,player:{x:72,y:GROUND-37,w:27,h:37,vx:0,vy:0,face:1,grounded:true,support:null,coyote:0,buffer:0,inv:0,hearts:3,shield:false},tick:0,cam:0,viewWidth:WIDTH,sparks:0,bells:0,checkpoint:0,puzzleWaiting:null,deaths:0,particles:[],events:[],won:false,prevJump:false,note:'',noteTime:0,goalHint:0};
}
function shout(g,txt){g.note=txt;g.noteTime=155;}
function burst(g,x,y,color,count=9){
 for(let i=0;i<count;i++){
  const angle=i/count*Math.PI*2+g.tick*.15, speed=1.2+(i%5)*.51;
  if(g.particles.length<115) g.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-1,life:27+i%8,color});
 }
}
function respawn(g){
 const p=g.player, cp=g.map.checks[g.checkpoint];
 Object.assign(p,{x:cp.x+5,y:GROUND-p.h,vx:0,vy:0,hearts:3,shield:false,grounded:true,coyote:0,buffer:0,inv:86,support:null});
 g.cam=cameraTarget(g);
 for(const q of g.map.shelf){if(q.kind==='fragile'){q.breakAt=0;q.restoreAt=0;}}
 g.deaths++;g.events.push('fall');
 shout(g,g.checkpoint?'Back at the lantern. Keep going!':'Back at the start. Give it another go!');
}
function hurt(g,target){
 const p=g.player;
 if(p.inv) return;
 if(p.shield){
  p.shield=false;p.inv=65;g.events.push('shield-break');
  burst(g,p.x+p.w/2,p.y+18,'#b7fff8',21);shout(g,'Frost shield blocked the hit!');return;
 }
 p.hearts--;g.events.push('hurt');
 burst(g,p.x+p.w/2,p.y+18,'#ffb49a',12);
 if(!p.hearts){respawn(g);return 'reset';}
 p.inv=85;p.vy=-6.1;p.vx=p.x+p.w/2<target.x+target.w/2?-5.5:5.5;
 p.grounded=false;p.support=null;p.coyote=0;
}
function stomp(g,enemy){
 const p=g.player;
 p.y=enemy.y-p.h;p.vy=-10;p.grounded=false;p.support=null;p.coyote=0;
 burst(g,enemy.x+enemy.w/2,enemy.y+10,'#ffe297',13);
 if(enemy===g.map.guardian){enemy.hp--;enemy.hit=36;g.events.push(enemy.hp?'stomp':'guardian');if(!enemy.hp){shout(g,'Guardian calmed! The gate is open.');p.hearts=3;}}
 else{enemy.alive=false;g.events.push('stomp');}
}
export function submitGate(g,selected){
 const gate=g.puzzleWaiting;
 if(!gate)return false;
 if(!assessPuzzle(gate.spec,selected).ok)return false;
 gate.solved=true;g.puzzleWaiting=null;
 shout(g,'Rune gate opened!');
 burst(g,gate.x+gate.w/2,gate.y+31,'#b4ffe7',22);
 return true;
}
export function stepBackFromGate(g){
 const gate=g.puzzleWaiting;
 if(!gate)return;
 g.puzzleWaiting=null;g.player.x=gate.x-88;g.player.vx=0;
}
export function update(g,k={}){
 if(g.won||g.puzzleWaiting)return;
 const m=g.map,p=g.player;
 g.tick++;
 if(g.noteTime>0)g.noteTime--;
 if(g.goalHint>0)g.goalHint--;
 if(p.inv>0)p.inv--;
 for(const q of g.particles){q.x+=q.vx;q.y+=q.vy;q.vy+=.12;q.life--;}
 g.particles=g.particles.filter(q=>q.life>0);
 for(const q of m.shelf) if(q.ax||q.ay){
  const px=q.x,py=q.y,t=(g.tick+(q.shift||0))/61;
  q.x=q.ox+Math.sin(t)*q.ax;q.y=q.oy+Math.sin(t*.83)*q.ay;q.dx=q.x-px;q.dy=q.y-py;
 }
 if(p.support){p.x+=(p.support.dx||0);p.y+=(p.support.dy||0);}
 const dx=Number(!!k.right)-Number(!!k.left);
 const cap=groundSpeed, onIce=p.support?.kind==='ice';
 if(dx){p.face=dx;p.vx+=dx*(p.grounded?(onIce?.38:.66):.48);p.vx=clamp(p.vx,-cap,cap);}
 else{p.vx*=p.grounded?(onIce?.94:.72):.978;if(Math.abs(p.vx)<.08)p.vx=0;}
 if(p.grounded) p.coyote=7;else if(p.coyote>0)p.coyote--;
 if(k.jump && !g.prevJump)p.buffer=8;else if(p.buffer>0)p.buffer--;
 if(p.buffer>0&&p.coyote>0){
  p.vy=-11.55;p.buffer=0;p.coyote=0;p.grounded=false;p.support=null;g.events.push('jump');burst(g,p.x+14,p.y+p.h,'#d7f0ff',5);
 }
 if(!k.jump&&g.prevJump&&p.vy<-4.7)p.vy=-4.7;
 g.prevJump=!!k.jump;
 const foot=p.y+p.h, oldX=p.x;
 p.x=clamp(p.x+p.vx,0,m.width-p.w);
 p.vy=Math.min(13,p.vy+.5);
 const nextY=p.y+p.vy;
 for(const q of m.shelf) if(q.kind==='fragile'&&q.restoreAt&&g.tick>=q.restoreAt){q.breakAt=0;q.restoreAt=0;}
 p.grounded=false;p.support=null;
 let landed=null;
 if(p.vy>=0)for(const q of [...m.floor,...m.shelf]){
  if(q.kind==='fragile'&&q.breakAt&&g.tick>=q.breakAt)continue;
  const oldTop=q.y-(q.dy||0);
  if(crossX(p,q)&&foot<=Math.max(oldTop,q.y)+4 && nextY+p.h>=q.y-0.01 && (!landed||q.y<landed.y))landed=q;
 }
 if(landed){
  p.y=landed.y-p.h;p.vy=0;p.grounded=true;p.support=landed;
  if(landed.kind==='fragile'&&!landed.breakAt){
   landed.breakAt=g.tick+37;landed.restoreAt=g.tick+202;
   g.events.push('crack');burst(g,p.x+12,landed.y,'#a8ffee',9);
  }
 }
 else p.y=nextY;
 for(const q of m.shelf)if(q.kind==='fragile'&&q.breakAt===g.tick)burst(g,q.x+q.w/2,q.y,'#adfff2',18);
 if(p.y>HEIGHT+104){respawn(g);return;}
 const gate=m.gates.find(q=>!q.solved&&oldX+p.w<=q.x+.01&&p.x+p.w>=q.x);
 if(gate){p.x=gate.x-p.w;p.vx=0;g.puzzleWaiting=gate;g.events.push('gate');return;}
 if(p.vy>=0&&p.y+p.h>=GROUND-13&&p.y+p.h<=GROUND+2){
  for(const a of m.springs)if(crossX(p,a)){p.y=GROUND-p.h-10;p.vy=-16.6;p.coyote=0;p.grounded=false;p.support=null;g.events.push('spring');burst(g,p.x+14,GROUND-7,'#b3ffde',12);break;}
 }
 for(const a of m.spikes) if(overlap(p,a)&&hurt(g,a)==='reset')return;
 for(let i=g.checkpoint+1;i<m.checks.length;i++){
  const cp=m.checks[i];
  if(p.x+p.w>=cp.x && p.x<cp.x+155 && p.y<GROUND){g.checkpoint=i;p.hearts=3;g.events.push('checkpoint');shout(g,'Lantern lit · checkpoint saved');burst(g,cp.x+14,cp.y+9,'#ffdf95',17);}
 }
 for(const i of m.items){
  if(i.used)continue;
  if(i.type==='spark'&&Math.abs((i.anchorX??i.x)-p.x)<120)attractSpark(i,p);
  if(!overlap(p,i))continue;
  if(i.type==='shield'&&p.shield)continue;
  i.used=true;
  if(i.type==='spark'){g.sparks++;g.events.push('coin');burst(g,i.x+7,i.y+7,'#ffdb8d',5);}
  if(i.type==='shield'){p.shield=true;g.events.push('shield');shout(g,'Frost shield · absorbs one hit');burst(g,i.x+12,i.y+12,'#b6f9ff',16);}
  if(i.type==='bell'){g.bells|=1<<i.bit;g.events.push('bell');shout(g,'Moonbell found · '+bitcount(g.bells)+' / 3');burst(g,i.x+13,i.y+13,'#c7ffef',18);}
 }
 for(const e of m.enemies){
  if(!e.alive)continue;
  const time=(g.tick+e.phase)/(e.kind==='mite'?33:47);
  const x=e.ox+Math.sin(time)*e.range;
  e.face=x<e.x?-1:1;e.x=x;
  e.y=e.oy-(e.kind==='wing'?27+Math.sin(time*1.8)*27:e.kind==='mite'?Math.max(0,Math.sin(time*1.38))*40:0);
  if(overlap(p,e)){
   if(p.vy>0&&foot<=e.y+15)stomp(g,e);
   else if(hurt(g,e)==='reset')return;
  }
 }
 const b=m.guardian;
 if(b&&b.hp>0){
  if(!b.active&&p.x>=b.entry){b.active=true;b.t=0;shout(g,b.name+' · stomp its crown!');g.events.push('guardian-start');}
  if(b.active){
   b.t++;if(b.hit>0)b.hit--;
   const boost=1+(b.max-b.hp)*.14;const speed=[.026,.028,.022,.031][m.zone];
   const tx=(b.left+b.right)/2+Math.sin(b.t*speed*boost)*((b.right-b.left)/2);
   b.face=tx<b.x?-1:1;b.x=tx;
   const wave=Math.max(0,Math.sin((b.t-20)*[.031,.055,.041,.038][m.zone]));
   b.y=b.base-(b.t<25?0:Math.pow(wave,m.zone===2?3:2)*[14,42,76,62][m.zone]);
   if(overlap(p,b)){
    if(p.vy>0&&foot<=b.y+22){if(!b.hit)stomp(g,b);else {p.vy=-7.8;p.y=b.y-p.h;}}
    else if(!b.hit&&hurt(g,b)==='reset')return;
   }
  }
 }
 if(overlap(p,m.goal)){
  if(!b||!b.hp){g.won=true;g.events.push('win');burst(g,m.goal.x+24,m.goal.y+18,'#ffe1a3',25);}
  else if(!g.goalHint){shout(g,'The gate needs the guardian’s bell.');g.goalHint=220;}
 }
 const to=cameraTarget(g);
 g.cam+=(to-g.cam)*.105;
 if(p.grounded&&Math.abs(p.x-oldX)>2.2&&g.tick%10===0)burst(g,p.x+13,p.y+p.h,'#e4f8ff',2);
}
