export const FINISH = 1840;
export const LEGS = [
  {from:0,name:"Snowy Village",sky:["#171436","#446080","#b7d5e0"]},
  {from:620,name:"Frostwood",sky:["#112d3b","#386578","#a3dad8"]},
  {from:1220,name:"Aurora Ridge",sky:["#22183e","#465076","#b8b2df"]}
];
export function currentLeg(distance){
  return distance>=LEGS[2].from?LEGS[2]:distance>=LEGS[1].from?LEGS[1]:LEGS[0];
}
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const sequence = [
  ["clear", "drift", "bell"], ["bell", "clear", "parcel"], ["ribbon", "bell", "clear"],
  ["parcel", "bell", "drift"], ["drift", "drift", "bell"], ["bell", "ribbon", "parcel"],
  ["bell", "clear", "drift"], ["clear", "parcel", "bell"], ["ribbon", "drift", "bell"],
  ["bell", "parcel", "drift"], ["drift", "bell", "ribbon"], ["parcel", "drift", "bell"]
];
const lateSequence = [
  ["drift", "bell", "parcel"], ["bell", "drift", "ribbon"], ["parcel", "ribbon", "bell"],
  ["ribbon", "bell", "parcel"], ["drift", "ribbon", "bell"], ["bell", "parcel", "ribbon"],
  ["parcel", "bell", "ribbon"], ["bell", "drift", "drift"], ["ribbon", "parcel", "bell"],
  ["drift", "bell", "drift"], ["bell", "ribbon", "parcel"], ["parcel", "drift", "bell"]
];
export const course = Array.from({length: 60}, (_, i) => {
  const pattern=i<29?sequence[i%sequence.length]:lateSequence[(i-29)%lateSequence.length];
  const lanes=Math.floor(i/sequence.length)%2?[...pattern].reverse():pattern;
  return lanes.flatMap((kind,lane)=>kind==="clear"?[]:[{kind,lane:lane-1,at:42+i*30}]);
}).flat();
export function freshRun(layout = course) {
  return {distance:0,lane:0,laneVisual:0,action:null,remaining:0,hearts:3,bells:0,flash:0,result:null,next:0,layout,lastHit:null};
}
export function input(run, command) {
  if (run.result) return;
  if (command === "left" || command === "right") run.lane=clamp(run.lane+(command==="left"?-1:1),-1,1);
  if (command === "jump" || command === "slide") {
    if (run.remaining>0) return;
    run.action=command;
    run.remaining=.78;
  }
}
export function step(run, dt) {
  if (run.result || dt<=0) return;
  const speed=22+10*Math.min(1,run.distance/FINISH);
  const old=run.distance;
  run.distance=Math.min(FINISH,old+speed*dt);
  run.laneVisual+=(run.lane-run.laneVisual)*Math.min(1,dt*13);
  run.flash=Math.max(0,run.flash-dt);
  while (run.next<run.layout.length && run.layout[run.next].at<=run.distance) {
    const item=run.layout[run.next++];
    if (item.lane!==run.lane) continue;
    const ageAtItem=(item.at-old)/speed;
    const actionRemaining=run.remaining-ageAtItem;
    if (item.kind==="bell") run.bells++;
    else if (!((item.kind==="parcel" && run.action==="jump")||(item.kind==="ribbon"&&run.action==="slide")) || actionRemaining<.08 || actionRemaining>.73) {
      run.hearts--; run.flash=.42; run.lastHit=item.kind;
      if (!run.hearts){run.result="lost";return;}
    }
  }
  run.remaining=Math.max(0,run.remaining-dt);
  if (!run.remaining) run.action=null;
  if (run.distance===FINISH) run.result="won";
}

const W=720,H=460,HORIZON=132;
const palette={bell:"#ffda80",drift:"#bce9fa",parcel:"#f5a1b5",ribbon:"#fce3a2"};
const far=155;
function point(lane,z){
  const k=1/(1+Math.max(-8,z)*.034);
  return [W/2+lane*133*k,HORIZON+(367-HORIZON)*k,k];
}
function paint(ctx,run,time) {
  function shape(color,points){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
  function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function rect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill();}
  function segment(x,y,a,b,w,color){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();}
  const sky=ctx.createLinearGradient(0,0,0,H);
  const leg=currentLeg(run.distance);
  for(const [i,stop] of [0,.45,1].entries())sky.addColorStop(stop,leg.sky[i]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  dot(558,65,66,"#b0e1fc11");dot(558,65,30,"#e7f6fe");
  for(let i=0;i<37;i++){
    const x=(i*173+23)%W,y=(i*37+12)%173;
    dot(x,y,i%7===0?2.2:1.05,i%3===0?"#f7d8ac":"#c5ecffbc");
  }
  shape("#6c7699",[[0,133],[70,72],[138,120],[217,61],[335,150],[442,88],[532,121],[600,83],[720,141],[720,H],[0,H]]);
  shape("#adb7d3",[[171,97],[217,61],[258,97],[231,91],[219,102],[207,90]]);
  shape("#283a58",[[0,146],[96,110],[187,150],[281,132],[343,153],[417,124],[610,136],[720,107],[720,H],[0,H]]);
  if(leg===LEGS[1]){
    for(let i=0;i<14;i++){
      const x=i<7?i*41:W-(i-7)*41,y=161+(i*11)%16,h=28+(i*17)%47;
      shape(i%2?"#21545a":"#2a6061",[[x-11,y],[x,y-h],[x+11,y]]);
      shape("#96c2c6",[[x-4,y-h*.68],[x,y-h],[x+5,y-h*.64]]);
    }
  }else if(leg===LEGS[2]){
    ctx.lineCap="round";
    for(let i=0;i<3;i++){
      ctx.strokeStyle=["#8ae6ce5e","#93badb68","#e0a0eb66"][i];ctx.lineWidth=7+i*2;
      ctx.beginPath();ctx.moveTo(-20,104+i*7);ctx.bezierCurveTo(203,20+i*9,342,132+i*4,742,37+i*8);ctx.stroke();
    }
    ctx.lineCap="butt";
  }
  const road=(a,b,color)=>shape(color,[point(a,far),point(b,far),point(b,-8),point(a,-8)]);
  road(-1.64,1.64,"#b4d7e7");road(-1.51,1.51,"#323a60");
  for(let z=far-(run.distance%8);z>-8;z-=8){
    shape("#687495",[point(-1.51,z),point(1.51,z),point(1.51,z-0.7),point(-1.51,z-0.7)]);
  }
  [-1,0,1].forEach(lane=>{
    road(lane-.28,lane-.245,"#9ea9c2");
    road(lane+.245,lane+.28,"#9ea9c2");
  });
  const lampPeriod=21;
  for(let z=far-((run.distance+7)%lampPeriod);z>-8;z-=lampPeriod){
    for(const lane of [-1.76,1.76]){
      const [x,y,k]=point(lane,z);
      segment(x,y,x,y-62*k,3*k,"#273452");
      dot(x,y-62*k,14*k,"#fbd98946");
      dot(x,y-62*k,4*k,"#ffeab1");
    }
  }
  const visible=run.layout.slice(run.next).filter(o=>o.at-run.distance<far);
  for(const item of visible.reverse()){
    const [x,y,k]=point(item.lane,item.at-run.distance);
    if(item.kind==="bell"){
      dot(x,y-30*k,24*k,"#ffd77c25");
      dot(x,y-30*k,14*k,palette.bell);
      segment(x-8*k,y-28*k,x+8*k,y-28*k,2.7*k,"#935c4b");
      dot(x,y-32*k,2.2*k,"#fff4c9");
    } else if(item.kind==="drift"){
      shape("#6398c4",[[x-42*k,y],[x-39*k,y-66*k],[x-27*k,y-96*k],[x-3*k,y-87*k],[x+13*k,y-99*k],[x+43*k,y-67*k],[x+44*k,y]]);
      shape(palette.drift,[[x-39*k,y-66*k],[x-27*k,y-96*k],[x-3*k,y-87*k],[x+13*k,y-99*k],[x+43*k,y-67*k],[x+21*k,y-75*k],[x+3*k,y-68*k],[x-17*k,y-77*k]]);
      rect(x-32*k,y-31*k,64*k,13*k,4*k,"#94d4ee");
    } else if(item.kind==="parcel"){
      rect(x-34*k,y-40*k,68*k,40*k,6*k,"#ba658f");
      rect(x-36*k,y-44*k,72*k,12*k,4*k,palette.parcel);
      ctx.fillStyle="#ffdda3";ctx.fillRect(x-5*k,y-43*k,10*k,43*k);
      segment(x-3*k,y-45*k,x-14*k,y-56*k,5*k,"#ffdda3");
      segment(x+3*k,y-45*k,x+14*k,y-56*k,5*k,"#ffdda3");
    } else {
      for(const side of [-1,1]) rect(x+(side*39-4)*k,y-98*k,8*k,98*k,3*k,"#6b4d80");
      rect(x-44*k,y-85*k,88*k,22*k,4*k,palette.ribbon);
      for(let j=0;j<4;j++) segment(x+(-34+j*19)*k,y-65*k,x+(-24+j*19)*k,y-83*k,4*k,"#9d5472");
      dot(x,y-92*k,5*k,"#ffafce");
    }
  }
  const endZ=FINISH-run.distance;
  if(endZ<far){
    const [x,y,k]=point(0,endZ);
    rect(x-198*k,y-141*k,9*k,141*k,3*k,"#a4f0e2");
    rect(x+188*k,y-141*k,9*k,141*k,3*k,"#a4f0e2");
    rect(x-199*k,y-145*k,398*k,27*k,8*k,"#225965");
    ctx.fillStyle="#e1fff6";ctx.font="bold "+Math.max(4,17*k)+"px system-ui";ctx.textAlign="center";ctx.fillText("MISO’S STATION",x,y-126*k);
  }
  const [x,y]=point(run.laneVisual,0);
  const height=run.action==="jump"?Math.sin(Math.PI*(1-run.remaining/.78))*87:0;
  const crouch=run.action==="slide"? .58:1;
  ctx.save();
  ctx.translate(x,y+3);
  ctx.fillStyle="#191b3577";ctx.beginPath();ctx.ellipse(0,0,30,8,0,0,Math.PI*2);ctx.fill();
  ctx.translate(0,-height);
  if(run.flash>0&&Math.floor(run.flash*21)%2===0)ctx.globalAlpha=.52;
  ctx.scale(1,crouch);
  ctx.save();
  ctx.rotate(Math.sin(time*16)*.06);
  segment(-17,-18,-34,-35,7,"#daab65");
  dot(-34,-35,4,"#693d56");
  rect(-22,-29,44,28,12,"#f6c477");
  dot(-18,-45,10,"#f4c779");dot(18,-45,10,"#f4c779");
  dot(-18,-46,5,"#916276");dot(18,-46,5,"#916276");
  rect(-26,-45,52,29,12,"#ffdda0");
  for(const [a,b] of [[-13,-30],[12,-28],[-7,-37],[6,-36],[-11,-14],[12,-12]])dot(a,b,2.8,"#62425d");
  rect(-23,-21,48,8,4,"#d9749e");
  shape("#f99abb",[[-15,-17],[-12,-2],[-2,-8],[-4,-17]]);
  ctx.restore();
  ctx.restore();
  for(let i=0;i<31;i++){
    const speck=(time*(10+i%6*4));
    dot((i*73+speck*.5)%W,(i*61+speck)%H,1+i%3*.55,i%4?"#f2fbff99":"#f2fbffcc");
  }
}

export function renderMidnightExpress(host) {
  const doc=host.ownerDocument, modal=host.closest("dialog");
  function el(tag,css,text){const node=doc.createElement(tag); if(css)node.className=css;if(text)node.textContent=text;return node;}
  function button(label,fn,css){const b=el("button",css,label);b.type="button";b.onclick=fn;return b;}
  const panel=el("section","express");
  panel.setAttribute("aria-label","Miso’s Midnight Express");panel.tabIndex=-1;
  const hud=el("div","express-hud");
  const count=el("span","express-stat"),health=el("span","express-stat"), distance=el("span","express-stat");
  const legLabel=el("p","express-leg");
  const pauseButton=button("Pause",togglePause);pauseButton.disabled=true;
  hud.append(count,health,distance,pauseButton);
  const bar=el("progress","express-bar");bar.max=FINISH;bar.setAttribute("aria-label","Distance to the station");
  const stage=el("div","express-stage");
  const canvas=el("canvas","express-canvas");canvas.width=W;canvas.height=H;
  canvas.setAttribute("aria-label","Snowy three-lane tracks. Swipe to change lanes, jump, or slide.");
  const ctx=canvas.getContext("2d");
  if(!ctx){host.append(el("p","","This game needs a browser that supports canvas."));return;}
  const overlay=el("div","express-overlay"), card=el("div","express-card");
  overlay.append(card);stage.append(canvas,overlay);
  const controls=el("div","express-controls");
  const controlButtons=new Map();
  for(const [command,label] of [["left","← Left"],["jump","↑ Jump"],["slide","↓ Slide"],["right","Right →"]]){
    const b=button(label,()=>move(command));b.dataset.move=command;controlButtons.set(command,b);controls.append(b);
  }
  const tip=el("p","express-tip","Swipe on the tracks, use the buttons, or press the arrow keys.");
  panel.append(hud,bar,legLabel,stage,controls,tip);host.append(panel);
  const reduce=doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let run=freshRun(), phase="ready", request=0,last=0,sceneTime=0, best=0;
  try {best=Number(doc.defaultView.localStorage.getItem("day13-express-best"))||0;}catch{}
  function hudRefresh(){
    const values=["✦ "+run.bells+" bells","♥ "+run.hearts+" lives",Math.floor(run.distance/FINISH*100)+"%"];
    [count,health,distance].forEach((n,i)=>{if(n.textContent!==values[i])n.textContent=values[i];});
    bar.value=Math.floor(run.distance);
    const leg=currentLeg(run.distance), label="Leg "+(LEGS.indexOf(leg)+1)+" of 3 · "+leg.name;
    if(legLabel.textContent!==label)legLabel.textContent=label;
    panel.dataset.lane=String(run.lane);
    panel.dataset.action=run.action||"run";
  }
  function show(title,description,label,fn,focus=false){
    overlay.hidden=false;
    const b=button(label,fn,"express-start");
    card.replaceChildren(el("p","express-kicker","THE NORTHBOUND LINE"),el("h3","",title),el("p","express-description",description),b);
    if(focus)b.focus();
  }
  function controlsOn(on){
    pauseButton.disabled=!on;pauseButton.textContent="Pause";
    for(const b of controlButtons.values())b.disabled=!on;
  }
  function start(){
    run=freshRun();phase="running";last=0;sceneTime=0;hudRefresh();controlsOn(true);
    overlay.hidden=true;panel.focus({preventScroll:true});
    cancelAnimationFrame(request);request=requestAnimationFrame(frame);
  }
  function tickFrame(now){
    const dt=last?Math.min(.06,(now-last)/1000):0;
    last=now;sceneTime+=dt;step(run,dt);hudRefresh();
    paint(ctx,run,reduce?0:sceneTime);
  }
  function frame(now){
    if(phase!=="running"||!panel.isConnected||(modal&&!modal.open))return;
    if(doc.hidden){pause();return;}
    tickFrame(now);
    if(run.result){
      phase=run.result;controlsOn(false);
      if(run.result==="won"){
        if(run.bells>best){
          best=run.bells;
          try{doc.defaultView.localStorage.setItem("day13-express-best",String(best));}catch{}
        }
        show("You made it!","Miso caught "+run.bells+" bells. Best: "+best+". Merry Christmas, sweetheart. ♡","Ride again",start,true);
      }else{
        show("Snowed in!","You caught "+run.bells+" bells. Take another run whenever you’re ready.","Try again",start,true);
      }
      return;
    }
    request=requestAnimationFrame(frame);
  }
  function pause(){
    if(phase!=="running")return;
    phase="paused";cancelAnimationFrame(request);controlsOn(false);
    show("Taking a breather","The tracks will wait for you.","Resume",resume,true);
  }
  function resume(){
    if(phase!=="paused")return;
    phase="running";last=0;overlay.hidden=true;controlsOn(true);panel.focus({preventScroll:true});
    request=requestAnimationFrame(frame);
  }
  function togglePause(){if(phase==="running")pause();else if(phase==="paused")resume();}
  function move(command){if(phase==="running"){input(run,command);hudRefresh();}}
  panel.addEventListener("keydown",event=>{
    const command={ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right",ArrowUp:"jump",w:"jump",ArrowDown:"slide",s:"slide"}[event.key];
    if(event.key==="p"){event.preventDefault();if(!event.repeat)togglePause();return;}
    if(!command||phase!=="running")return;
    event.preventDefault();if(!event.repeat)move(command);
  });
  let gesture;
  canvas.addEventListener("pointerdown",event=>{
    if(phase!=="running"||!event.isPrimary||event.button!==0)return;
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture?.(event.pointerId);
  });
  canvas.addEventListener("pointerup",event=>{
    if(gesture?.id!==event.pointerId)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;gesture=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<17)return;
    move(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"slide":"jump"));
  });
  canvas.addEventListener("pointercancel",()=>{gesture=null;});
  controlsOn(false);hudRefresh();paint(ctx,run,0);
  show("Midnight Express","Switch lanes to dodge snowdrifts, jump parcels and slide under ribbons. Collect bells across three legs on the way to Miso’s station.","Start run",start);
}

