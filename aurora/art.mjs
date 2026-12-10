import {WIDTH,HEIGHT} from './engine.mjs';
import {GROUND} from './levels.mjs';
const seed=n=>{const x=Math.sin(n*12.9898+34.757)*43758.5453;return x-Math.floor(x);};
const wrap=(n,m)=>((n%m)+m)%m;
const box=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
const circle=(c,color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
const poly=(c,color,points)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
function burstStar(c,x,y,r,color){
 poly(c,color,[[x,y-r],[x+r*.23,y-r*.25],[x+r*.8,y],[x+r*.23,y+r*.25],[x,y+r],[x-r*.23,y+r*.25],[x-r*.8,y],[x-r*.23,y-r*.25]]);
}
function mountain(c,n,y,h,s,color,cam,W,H){
 const x=wrap(n*155-cam*s,W+320)-160;
 poly(c,color,[[x-92,H],[x-76,y+20],[x-17,y-h*.33],[x+10,y-h],[x+44,y-h*.61],[x+94,y-h*.24],[x+124,H]]);
}
function pine(c,x,y,size,color,cap){
 box(c,color,x-size*.05,y-size*.17,size*.1,size*.18);
 for(let i=0;i<3;i++){const dy=i*size*.245, span=size*(.35+i*.09);
  poly(c,color,[[x,y-size+dy],[x-span,y-size+dy+size*.43],[x+span,y-size+dy+size*.43]]);
  if(cap)poly(c,cap,[[x,y-size+dy],[x-span*.56,y-size+dy+size*.24],[x+span*.49,y-size+dy+size*.21]]);
 }
}
function atmosphere(c,g,reduce,W,H){
 const {world,zone}=g.map, cam=g.cam, t=g.tick;
 const sky=c.createLinearGradient(0,0,0,H);
 world.sky.forEach((v,i)=>sky.addColorStop(i/2,v));
 box(c,sky,0,0,W,H);
 const moonX=W*.77-cam*.012, moonY=106;
 if(zone!==2){
  const halo=c.createRadialGradient(moonX,moonY,22,moonX,moonY,91);
  halo.addColorStop(0,zone===0?'#ffe9b680':'#ccfff596');halo.addColorStop(1,'#ffffff00');
  circle(c,halo,moonX,moonY,91);circle(c,zone===0?'#ffe6b4':'#eaffee',moonX,moonY,29);
  c.globalAlpha=.22;circle(c,'#a8b7b1',moonX-8,moonY+5,9);circle(c,'#a8b7b1',moonX+10,moonY-10,6);c.globalAlpha=1;
 }
 if(zone===3||zone===1){
  for(let b=0;b<3;b++){
   c.beginPath();c.moveTo(-20,128+b*18);
   for(let x=-20;x<=W+22;x+=18)c.lineTo(x,112+b*19+Math.sin(x*.0066+b*.5+(reduce?0:t*.008))*39+Math.cos(x*.004)*29);
   c.strokeStyle=['#7bffd77a','#9becffa1','#dd89fa65'][b];c.lineWidth=7+b*2;c.stroke();
  }
 }
 for(let i=0;i<Math.max(30,Math.round(W/14));i++){
  const x=wrap(seed(i+100)*W-cam*.085,W),y=25+seed(i+50)*210;
  if(i<11)burstStar(c,x,y,2.4+seed(i+28)*2,'#fbfff7a9');else box(c,'#fff5ce80',x,y,i%3+1,i%3+1);
 }
 for(let i=0;i<Math.ceil((W+320)/155)+1;i++)mountain(c,i,336,115+seed(i+15)*67,.17,world.far,cam,W,H);
 if(zone!==2){
  for(let i=0;i<Math.ceil((W+320)/64)+1;i++){
   const x=wrap(i*64-cam*.34,W+320)-120,base=370+seed(i+56)*35;
   if(zone===0)pine(c,x,base,53+seed(i+49)*110,world.near);
   if(zone===1)poly(c,world.near,[[x-40,H],[x-23,base-22],[x+9,base-100-seed(i+8)*65],[x+35,base-55],[x+61,H]]);
   if(zone===3){c.globalAlpha=.51;circle(c,world.near,x,base-65+seed(i)*60,30+seed(i+64)*25);c.globalAlpha=1;}
  }
 }else{
  for(let i=0;i<Math.ceil((W+320)/89)+1;i++){
   const x=wrap(i*89-cam*.34,W+320)-99;
   poly(c,world.near,[[x-47,0],[x+39,0],[x+29,37],[x+14,58+seed(i)*75],[x+3,39],[x-22,56]]);
   poly(c,world.near,[[x-53,H],[x-35,350],[x-11,329-seed(i+4)*60],[x+8,361],[x+32,H]]);
  }
 }
 if(!reduce)for(let i=0;i<29;i++){
  const x=wrap(seed(i+70)*W-t*(i%3*.15+.35),W);
  const y=wrap(seed(i+29)*H+(zone===2?-1:1)*t*(i%4*.11+.16),H);
  circle(c,zone===2?'#ffbf8490':'#eefcff81',x,y,i%4===0?2:1.15);
 }
}
function terrain(c,g,rect,x,W){
 const {world,zone}=g.map,y=rect.y,w=rect.w;
 box(c,world.land,x,y,w,rect.h);
 box(c,rect.kind==='lift'?'#ffcc7c':rect.kind==='fragile'?'#b6ffe9':world.rim,x,y,w,rect.kind==='shelf'?4:6);
 box(c,'#ffffff39',x,y+6,w,2);
 const start=Math.max(0,Math.floor((-x)/32)*32);
 for(let i=start;i<w&&x+i<W+16;i+=32){
  let k=(rect.ox||rect.x)+i+zone, xx=x+i;
  if(rect.h>25){
   box(c,'#0c163a35',xx+2,y+14+seed(k)*20,Math.min(w-i-2,16),4);
   box(c,'#ffffff22',xx+7,y+35+seed(k+2)*20,Math.min(w-i-6,9),2);
   if(zone===1)poly(c,'#7be3ee55',[[xx,y+4],[xx+12,y+4],[xx+5,y+29]]);
   if(zone===2)box(c,'#f8985961',xx+3,y+10,4,10+seed(k)*18);
  }else if(i>0&&i<w-2)box(c,'#131d3e50',xx,y+7,2,6);
 }
 if(rect.kind==='fragile'){
  const cracks=rect.breakAt?Math.min(5,Math.round((37-(rect.breakAt-g.tick))/7)+1):2;
  for(let i=0;i<cracks;i++){
   const off=w*(i+1)/(cracks+1);poly(c,'#135765',[[x+off,y+1],[x+off+2,y+5],[x+off-2,y+8],[x+off,y+13],[x+off-3,y+8],[x+off+1,y+5]]);
  }
 }
 if(rect.kind==='lift'){
  circle(c,'#ffecaf',x+8,y+7,2.8);circle(c,'#ffecaf',x+w-8,y+7,2.8);
 }
}
function lantern(c,x,y,lit){
 box(c,'#293659',x+12,y+17,5,39);
 if(lit){const halo=c.createRadialGradient(x+15,y+10,3,x+15,y+10,34);halo.addColorStop(0,'#ffcb71b0');halo.addColorStop(1,'#ffcb7100');circle(c,halo,x+15,y+10,34);}
 box(c,'#251d44',x+5,y+3,20,19);box(c,lit?'#ffe4a0':'#52717b',x+8,y+6,14,12);
 poly(c,'#30365e',[[x+2,y+5],[x+15,y-4],[x+28,y+5]]);
 if(lit)burstStar(c,x+15,y+12,6,'#fff5d5');
}
function bell(c,x,y,color){
 poly(c,'#25314c',[[x+1,y+22],[x+4,y+11],[x+7,y+6],[x+11,y+3],[x+17,y+5],[x+20,y+11],[x+25,y+22]]);
 poly(c,color,[[x+4,y+20],[x+8,y+9],[x+11,y+6],[x+16,y+7],[x+20,y+16],[x+22,y+20]]);
 box(c,'#fff8dd',x+9,y+10,4,8);box(c,'#284456',x+5,y+20,17,3);circle(c,color,x+13,y+25,3);
}
function fox(c,p,g){
 const x=Math.floor(p.x),y=Math.floor(p.y),run=Math.abs(p.vx)>1&&p.grounded;
 c.save();
 c.translate(x+p.w/2,y+3);c.scale(p.face,1);
 if(p.inv&&Math.floor(p.inv/5)%2)c.globalAlpha=.36;
 if(p.shield){
  const ring=c.createRadialGradient(0,18,14,0,18,28);
  ring.addColorStop(0,'#aafff500');ring.addColorStop(.8,'#adffef90');ring.addColorStop(1,'#a0f7ff00');
  circle(c,ring,0,18,28);
 }
 const phase=run?Math.sin(g.tick*.39)*4:0,tuck=p.grounded?0:4;
 c.lineCap='round';c.lineWidth=5;c.strokeStyle='#f9b273';c.beginPath();c.moveTo(-9,23);c.quadraticCurveTo(-22,23+phase,-23,14+phase);c.stroke();
 circle(c,'#75445c',-23,14+phase,2.9);
 box(c,'#3f2a4c',-11,27,9,7+tuck-phase*.33);box(c,'#3f2a4c',3,27,9,7+tuck+phase*.33);
 box(c,'#efaa5f',-12,9,25,22);box(c,'#f8cb7c',-11,5,25,16);
 circle(c,'#f8c779',-8,5,5);circle(c,'#f8c779',9,4,5);
 circle(c,'#9b615e',-8,5,2.5);circle(c,'#9b615e',9,4,2.5);
 box(c,'#fff0c4',5,14,9,7);box(c,'#30243e',5,10,3,4);box(c,'#30243e',12,10,3,4);box(c,'#332747',11,14,4,2);
 for(const [a,b] of [[-8,12],[-4,8],[-1,27],[-7,26],[5,26]])box(c,'#9d5a58',a,b,2,2);
 box(c,'#965bdf',-13,20,28,5);
 poly(c,'#cc91ff',[[-11,21],[-16,22],[-22,25+phase],[-19,27+phase],[-10,25]]);
 c.restore();
}
function creature(c,o,x,t,boss=false,zone=0){
 const y=Math.floor(o.y), w=o.w, h=o.h;
 const colors=boss?['#cb9bf5','#90d7fa','#ff9773','#a887f2']:['#a9dc9d','#b6ddf7','#f7a685','#b2a1ed'];
 const body=colors[zone];
 if(boss&&o.hit&&o.hit%7<3)c.globalAlpha=.41;
 if(boss&&zone===0){
  poly(c,'#487e69',[[x+14,y+16],[x-8,y+7],[x-13,y-8],[x-2,y-2],[x+2,y-17],[x+11,y-6],[x+20,y+11]]);
  poly(c,'#487e69',[[x+w-14,y+16],[x+w+8,y+7],[x+w+13,y-8],[x+w+2,y-2],[x+w-2,y-17],[x+w-11,y-6],[x+w-20,y+11]]);
 }
 if(boss&&zone===1){
  poly(c,'#a6f1ff',[[x+4,y+h],[x-13,y+h-10],[x-6,y+5],[x+4,y+12],[x+10,y-2],[x+21,y+25]]);
  poly(c,'#a6f1ff',[[x+w-4,y+h],[x+w+13,y+h-10],[x+w+6,y+5],[x+w-4,y+12],[x+w-10,y-2],[x+w-21,y+25]]);
 }
 if(boss&&zone===2){
  circle(c,'#ef81544f',x+w/2,y+26,37);
  for(let i=0;i<5;i++){
   const ex=x-7+i*17,ey=y-8+(i%2)*14;
   burstStar(c,ex,ey,5+i%2,'#ffd1a4');
  }
 }
 if(boss&&zone===3){
  const swing=Math.sin(t*.19)*11;
  poly(c,'#c098ff',[[x+11,y+17],[x-23,y-5-swing],[x-31,y+16],[x-10,y+10],[x+4,y+32]]);
  poly(c,'#c098ff',[[x+w-11,y+17],[x+w+23,y-5-swing],[x+w+31,y+16],[x+w+10,y+10],[x+w-4,y+32]]);
 }
 if(o.kind==='wing'){
  const flap=Math.sin(t*.25)*7;
  poly(c,'#f1a8da',[[x+7,y+14],[x-8,y+3+flap],[x-11,y+20],[x+7,y+21]]);
  poly(c,'#f1a8da',[[x+w-7,y+14],[x+w+8,y+3+flap],[x+w+11,y+20],[x+w-7,y+21]]);
 }else{
  box(c,'#222a4c',x+4,y+h-5,Math.min(11,w/3),5);
  box(c,'#222a4c',x+w-14,y+h-5,Math.min(11,w/3),5);
 }
 c.fillStyle='#252a4c';c.beginPath();c.roundRect(x,y+3,w,h-6,boss?14:7);c.fill();
 c.fillStyle=body;c.beginPath();c.roundRect(x+3,y+5,w-6,h-12,boss?12:5);c.fill();
 const eyes=o.face===-1?7:w*.38;
 box(c,'#222840',x+eyes,y+h*.42,3+(boss?2:0),4+(boss?2:0));
 box(c,'#222840',x+eyes+w*.25,y+h*.42,3+(boss?2:0),4+(boss?2:0));
 if(boss){
  poly(c,'#ffda87',[[x+10,y+11],[x+6,y-2],[x+17,y+3],[x+w/2,y-8],[x+w-16,y+3],[x+w-6,y-2],[x+w-10,y+11]]);
  circle(c,'#fff4c9',x+w/2,y+3,3);
 }else if(o.kind==='bud'){
  poly(c,'#85dbb0',[[x+11,y+7],[x+6,y-3],[x+13,y-4],[x+16,y+1],[x+22,y-5],[x+23,y+5]]);
 }
 c.globalAlpha=1;
}
export function paint(ctx,g,reduce=false,view={width:WIDTH,height:HEIGHT,scale:1}){
 const {width:W,height:H,scale}=view;
 ctx.setTransform(scale,0,0,scale,0,0);
 const c=ctx,m=g.map,t=g.tick,cam=g.cam,onscreen=(x,w=32)=>x+w>=cam-40&&x<cam+W+40;
 c.clearRect(0,0,W,H);
 atmosphere(c,g,reduce,W,H);
 for(const rect of m.floor)if(onscreen(rect.x,rect.w)){
  terrain(c,g,rect,Math.floor(rect.x-cam),W);
  const n=Math.floor(rect.w/190);
  for(let i=0;i<n;i++){
   const x=rect.x-cam+77+i*190, s=12+seed(rect.x+i)*18;
   if(x<-35||x>W+35)continue;
   if(m.zone===0)pine(c,x,GROUND,s,'#6187a3','#daf7fa');
   else if(i%2===0)poly(c,m.world.rim,[[x-12,GROUND],[x,GROUND-s],[x+9,GROUND]]);
  }
 }
 for(const s of m.shelf)if(onscreen(s.x,s.w)){
  if(s.kind==='fragile'&&s.breakAt&&t>=s.breakAt){box(c,'#a6f1e12c',s.x-cam,s.y,s.w,2);continue;}
  terrain(c,g,s,Math.floor(s.x-cam),W);
 }
 for(const s of m.spikes)if(onscreen(s.x,s.w))for(let i=0;i<s.w;i+=16){
  const x=s.x+i-cam;
  poly(c,'#332745',[[x-1,GROUND],[x+7,GROUND-18],[x+16,GROUND]]);
  poly(c,'#ff8b89',[[x+1,GROUND],[x+7,GROUND-15],[x+13,GROUND]]);
 }
 for(const s of m.springs)if(onscreen(s.x,s.w)){
  const x=s.x-cam;box(c,'#234055',x,GROUND-7,43,9);box(c,'#85e8c1',x-2,GROUND-12,47,5);
  box(c,'#fbf2ad',x+5,GROUND-11,5,3);box(c,'#fbf2ad',x+31,GROUND-11,5,3);
 }
 for(const [i,s] of m.checks.entries())if(onscreen(s.x))lantern(c,s.x-cam,s.y,i<=g.checkpoint);
 for(const a of m.items)if(!a.used&&onscreen(a.x)){
  const x=a.x-cam,y=a.y+(reduce?0:Math.sin(t*.097+a.x*.02)*3);
  if(a.type==='bell'){
   circle(c,'#a7fce54d',x+13,y+15,19);bell(c,x,y,'#b3ffdb');
  }else if(a.type==='shield'){
   circle(c,'#83ecf85c',x+12,y+13,18);
   poly(c,'#b2f6ff',[[x+12,y],[x+23,y+5],[x+21,y+17],[x+12,y+25],[x+3,y+17],[x+1,y+5]]);
   poly(c,'#28729a',[[x+12,y+3],[x+20,y+7],[x+18,y+16],[x+12,y+22],[x+6,y+16],[x+4,y+7]]);
   burstStar(c,x+12,y+12,7,'#c5fff3');
  }else{
   circle(c,'#ffeaba42',x+7,y+7,9);burstStar(c,x+7,y+7,8,'#ffe29a');
  }
 }
 for(const a of m.labels)if(onscreen(a.x,206)){
  const x=a.x-cam,y=GROUND-68;
  c.font='700 10px system-ui';const w=c.measureText(a.text).width+14;
  box(c,'#344360',x+11,y+13,5,52);box(c,'#17243ddd',x,y,w,21);
  box(c,'#f7d598',x,y+20,w,2);c.fillStyle='#fff0c2';c.fillText(a.text,x+7,y+14);
 }
 for(const lock of m.gates) if(onscreen(lock.x,lock.w)){
  const x=lock.x-cam,y=lock.y;
  box(c,'#2d3154',x,y+13,lock.w,lock.h-13);
  box(c,lock.solved?'#2f5263':'#4a3871',x+6,y+9,lock.w-12,lock.h-9);
  poly(c,lock.solved?'#a8ffe1':'#d6b3ff',[[x-5,y+16],[x+lock.w/2,y-9],[x+lock.w+5,y+16]]);
  box(c,'#202a46',x+9,y+33,lock.w-18,lock.h-33);
  if(lock.solved){box(c,'#538774',x+10,y+72,lock.w-20,lock.h-72);}
  else for(let j=0;j<3;j++)box(c,'#a898d9',x+12+j*10,y+49,3,lock.h-49);
  burstStar(c,x+lock.w/2,y+22,9,lock.solved?'#b9ffda':'#ffe1a3');
  c.font='800 10px system-ui';c.fillStyle='#ffedcd';c.textAlign='center';
  c.fillText(lock.solved?'OPEN':'RUNE GATE',x+lock.w/2,y-14);c.textAlign='left';
 }
 if(onscreen(m.goal.x,m.goal.w)){
  const o=m.goal,x=o.x-cam,locked=m.guardian?.hp>0;
  c.fillStyle=locked?'#30334e':'#ffe6a4';c.beginPath();c.roundRect(x,o.y,o.w,o.h,[24,24,3,3]);c.fill();
  c.fillStyle=locked?'#241f37':'#75599b';c.beginPath();c.roundRect(x+5,o.y+5,o.w-10,o.h-5,[19,19,3,3]);c.fill();
  burstStar(c,x+o.w/2,o.y+29,16,locked?'#66637b':'#f9ffda');
  if(!locked)circle(c,'#fff8c6',x+43,o.y+54,3);
 }
 for(const e of m.enemies)if(e.alive&&onscreen(e.x,e.w))creature(c,e,e.x-cam,t,false,m.zone);
 const guardian=m.guardian;
 if(guardian&&guardian.hp>0&&onscreen(guardian.x,guardian.w))creature(c,guardian,guardian.x-cam,t,true,m.zone);
 const p=g.player;fox(c,{...p,x:p.x-cam},g);
 if(!reduce)for(const p of g.particles){
  c.globalAlpha=Math.min(1,p.life/20);box(c,p.color,p.x-cam,p.y,2+p.life%3,2+p.life%3);
 }
 c.globalAlpha=1;
 const shadow=c.createLinearGradient(0,0,0,63);shadow.addColorStop(0,'#12162f9a');shadow.addColorStop(1,'#13162f00');
 box(c,shadow,0,0,W,63);
}
