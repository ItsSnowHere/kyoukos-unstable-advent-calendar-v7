export const COURSES = [
  {name:'Snowy rooftops',count:5,gap:49,speed:22,spacing:40,heights:[49,38,53,64,45]},
  {name:'Lantern village',count:7,gap:44,speed:26,spacing:41,heights:[55,42,61,44,31,53,66]},
  {name:'Aurora skyline',count:9,gap:39,speed:29,spacing:42,heights:[48,31,52,68,46,34,58,43,60]}
];
const PLAYER_X=23, PLAYER_R=4, GATE_W=9;
const bound=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createFlight(course) {
  return {y:50,vy:0,cleared:0,phase:'flying',gates:course.heights.map((center,i)=>({x:104+i*course.spacing,center,passed:false}))};
}
export function flap(state) { if(state.phase==='flying')state.vy=-31; }
export function flyStep(state,course,dt) {
  if(state.phase!=='flying')return state.phase;
  state.vy+=78*dt;
  state.y+=state.vy*dt;
  if(state.y<PLAYER_R+2||state.y>100-PLAYER_R-2){state.y=bound(state.y,PLAYER_R+2,100-PLAYER_R-2);state.vy=0;}
  for(const gate of state.gates){
    gate.x-=course.speed*dt;
    const overlap=gate.x-PLAYER_R<PLAYER_X && gate.x+GATE_W+PLAYER_R>PLAYER_X;
    if(overlap && Math.abs(state.y-gate.center)+PLAYER_R>course.gap/2){state.phase='lost';return state.phase;}
    if(!gate.passed&&gate.x+GATE_W+PLAYER_R<=PLAYER_X){gate.passed=true;state.cleared++;}
  }
  if(state.cleared===course.count)state.phase='won';
  return state.phase;
}

export function mountBalloonFlight(host) {
  const panel=document.createElement('section'); panel.className='balloon-flight';
  panel.setAttribute('aria-label','Miso’s Balloon Flight');
  panel.innerHTML=`
    <header class="balloon-head"><div><p data-stage></p><h3 data-course></h3></div><output data-score aria-label="Lantern gates passed"></output></header>
    <p class="balloon-help">Tap the sky to lift Miso’s balloon. Float through the open spaces between the snowy lantern towers.</p>
    <div class="balloon-sky" tabindex="0" role="group" aria-label="Flight area. Tap or press Space to rise.">
      <div class="balloon-stars"></div><div class="balloon-hill"></div>
      <div class="balloon-pilot" aria-hidden="true"><i></i><b>🐆</b></div>
      <div class="balloon-overlay"><strong></strong><p></p><button type="button" data-main></button></div>
    </div>
    <div class="balloon-controls"><button type="button" data-lift>Lift ↑</button><button type="button" data-pause>Pause</button></div>
    <p class="balloon-status" role="status"></p>`;
  host.replaceChildren(panel);
  const el=s=>panel.querySelector(s), sky=el('.balloon-sky'), overlay=el('.balloon-overlay'), pilot=el('.balloon-pilot'), main=el('[data-main]'), lift=el('[data-lift]'), pause=el('[data-pause]'), status=el('.balloon-status');
  const dialog=panel.closest('dialog');
  let i=0,state,phase='ready',raf=0,last=0,gateEls=[];
  function show(title,description,button) {
    overlay.hidden=false;overlay.querySelector('strong').textContent=title;overlay.querySelector('p').textContent=description;main.textContent=button;
  }
  function paint() {
    pilot.style.top=state.y+'%';
    gateEls.forEach((g,j)=>{g.style.left=state.gates[j].x+'%';g.hidden=state.gates[j].x>110||state.gates[j].x<-14;});
    el('[data-score]').textContent=state.cleared+' / '+COURSES[i].count;
  }
  function prepare() {
    cancelAnimationFrame(raf); phase='ready';state=createFlight(COURSES[i]);sky.dataset.stage=String(i+1);
    gateEls.forEach(g=>g.remove());gateEls=state.gates.map(g=>{
      const tube=document.createElement('div');tube.className='balloon-gate';
      tube.style.setProperty('--top',(g.center-COURSES[i].gap/2)+'%');
      tube.style.setProperty('--bottom',(100-g.center-COURSES[i].gap/2)+'%');
      tube.innerHTML='<i class="gate-top"></i><i class="gate-bottom"></i>';tube.setAttribute('aria-hidden','true');sky.insertBefore(tube,overlay);return tube;
    });
    el('[data-stage]').textContent='FLIGHT '+(i+1)+' OF '+COURSES.length;el('[data-course]').textContent=COURSES[i].name;
    lift.disabled=pause.disabled=true;status.textContent='Unlimited retries, and no timer.';
    show('Ready to fly?','Tap to rise, then let the balloon drift back down.','Start flight');paint();
  }
  function start() {
    phase='running';overlay.hidden=true;lift.disabled=pause.disabled=false;last=0;status.textContent='You got this, Miso!';
    sky.focus({preventScroll:true});raf=requestAnimationFrame(tick);
  }
  function stop() {
    if(phase!=='running')return;
    phase='paused';cancelAnimationFrame(raf);lift.disabled=pause.disabled=true;show('Flight paused','Miso will wait for you.','Resume');
  }
  function tick(now) {
    if(!panel.isConnected||(dialog&&!dialog.open))return;
    if(document.hidden){stop();return;}
    const dt=last?Math.min(.04,(now-last)/1000):0;last=now;
    flyStep(state,COURSES[i],dt);paint();
    if(state.phase==='lost'){
      phase='lost';lift.disabled=pause.disabled=true;status.textContent='Lantern tower bumped. Earlier flights are safe.';
      show('Oops!','Try this flight again.','Retry flight');main.focus({preventScroll:true});return;
    }
    if(state.phase==='won'){
      phase=i===COURSES.length-1?'won':'clear';lift.disabled=pause.disabled=true;
      show(phase==='won'?'You made it! ♡':'Flight complete!',phase==='won'?'Miso made it all the way to the Christmas lights. Merry Christmas, sweetheart.':'Time for the next stretch of sky.',phase==='won'?'Play again':'Next flight');
      main.focus({preventScroll:true});return;
    }
    raf=requestAnimationFrame(tick);
  }
  main.addEventListener('click',()=>{if(phase==='clear'){i++;prepare();start();}else if(phase==='won'){i=0;prepare();start();}else if(phase==='lost'){prepare();start();}else if(phase==='ready'||phase==='paused')start();});
  const rise=()=>{if(phase==='running')flap(state);};
  sky.addEventListener('pointerdown',event=>{if(phase==='running'&&event.isPrimary&&event.button===0){event.preventDefault();rise();}});
  lift.addEventListener('click',rise);pause.addEventListener('click',()=>{stop();main.focus({preventScroll:true});});
  sky.addEventListener('keydown',event=>{if((event.code==='Space'||event.key==='ArrowUp')&&phase==='running'){event.preventDefault();if(!event.repeat)rise();}});
  prepare();
}
