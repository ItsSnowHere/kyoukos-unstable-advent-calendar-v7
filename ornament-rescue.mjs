export const ROUNDS = [
  {name:'Porch lights', target:5, pace:.95, fall:35, positions:[50,29,71,42,62,20,65], ice:0, bomb:0},
  {name:'Tree lot', target:7, pace:.84, fall:39, positions:[46,72,30,58,18,59,39,66], ice:7, bomb:8},
  {name:'Midnight market', target:9, pace:.76, fall:43, positions:[55,22,63,43,78,32,70,36,59], ice:7, bomb:7},
  {name:'Icy rooftops', target:10, pace:.69, fall:48, positions:[40,72,35,18,49,84,38,77,32,55], ice:6, bomb:6},
  {name:'Aurora bridge', target:11, pace:.62, fall:53, positions:[50,18,61,83,42,73,29,63,24,49,76], ice:6, bomb:5},
  {name:'North Pole dash', target:12, pace:.55, fall:58, positions:[40,78,34,72,28,66,21,55,85,42,79,31,64], ice:6, bomb:4}
];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const colors=['rose','mint','gold','berry'];
export function nextDrop(round,n) {
  const bombAt = i=>round.bomb>0 && i>=2 && (i+2)%round.bomb===0;
  const bomb=bombAt(n);
  const ice=!bomb && round.ice>0 && n%round.ice===round.ice-1 && !bombAt(n+1) && !bombAt(n-1);
  return {x:round.positions[n%round.positions.length],y:-6,ice,bomb,tint:colors[n%colors.length]};
}
export function advanceDrop(drop,dt,player,fall) {
  const y=drop.y+dt*fall;
  if(drop.y<84&&y>=84)return Math.abs(drop.x-player)<=12?(drop.bomb?'bomb':drop.ice?'ice':'caught'):'missed';
  drop.y=y;
  return 'falling';
}

export function mountOrnamentRescue(host) {
  const root=document.createElement('section'); root.className='ornament-rescue';
  root.setAttribute('aria-label','Miso’s Ornament Rescue');
  root.innerHTML=`
    <header class="ornament-top"><div><p data-round></p><h3 data-title></h3></div><output data-score aria-label="Ornaments caught"></output></header>
    <p class="ornament-help">Slide the sled under the falling ornaments. Snowballs slow you down. Catch a bomb and you’ll have to retry the stage.</p>
    <div class="ornament-arena" tabindex="0" role="group" aria-label="Playfield. Drag to move the sled, or use the left and right arrow keys.">
      <div class="ornament-moon"></div><div class="ornament-hills"></div>
      <div class="ornament-sled" aria-hidden="true"><span>🐆</span><i></i></div>
      <div class="ornament-overlay"><strong></strong><p></p><button type="button" data-main></button></div>
    </div>
    <div class="ornament-controls"><button type="button" data-move="-1" aria-label="Move left">◀</button><button type="button" data-pause>Pause</button><button type="button" data-move="1" aria-label="Move right">▶</button></div>
    <p class="ornament-status" role="status"></p>`;
  host.replaceChildren(root);
  const el=s=>root.querySelector(s), arena=el('.ornament-arena'), sled=el('.ornament-sled'),
    overlay=el('.ornament-overlay'), button=el('[data-main]'), pause=el('[data-pause]'),
    status=el('.ornament-status'), score=el('[data-score]');
  let index=0, caught=0, phase='ready', position=50, target=50, left=false, right=false,
      held=0, dragId=null, raf=0, last=0, wait=.12, n=0, chilled=0, drops=[];
  const dialog=root.closest('dialog');
  const label=(title,copy,action)=>{
    overlay.hidden=false;overlay.querySelector('strong').textContent=title;
    overlay.querySelector('p').textContent=copy;button.textContent=action;
  };
  function updateScore(){score.textContent=caught+' / '+ROUNDS[index].target;}
  function empty() { for(const drop of drops)drop.node.remove(); drops=[]; }
  function stopMotion(){left=right=false;held=0;dragId=null;target=position;}
  function ready() {
    cancelAnimationFrame(raf); empty(); stopMotion(); phase='ready';caught=0;n=0;wait=.12;chilled=0;position=target=50;
    sled.style.left='50%'; sled.classList.remove('caught','icy'); arena.classList.remove('boom'); pause.disabled=true;
    arena.dataset.stage=String(index+1);
    el('[data-round]').textContent='STAGE '+(index+1)+' OF '+ROUNDS.length;
    el('[data-title]').textContent=ROUNDS[index].name; updateScore();
    status.textContent='Misses don’t count against you.';
    label('Ready, Miso?','Drag across the snow, or hold the arrow buttons.','Start catching');
  }
  function start() {
    phase='running';overlay.hidden=true;pause.disabled=false;last=0;
    status.textContent='Catch ornaments. Dodge bombs!';arena.focus({preventScroll:true});raf=requestAnimationFrame(tick);
  }
  function pauseGame() {
    if(phase!=='running')return;
    phase='paused';cancelAnimationFrame(raf);stopMotion();pause.disabled=true;
    label('Taking a breather','Your ornaments are safe.','Resume');
  }
  function finish() {
    phase=index===ROUNDS.length-1?'won':'clear';
    empty();stopMotion();pause.disabled=true;
    if(phase==='won')label('Christmas tree saved!','All six baskets are full. Merry Christmas, sweetheart! ♡','Play again');
    else label('Basket full!','Miso’s ready for the next stage.','Next stage');
    button.focus({preventScroll:true});
  }
  function fail() {
    phase='lost';empty();stopMotion();pause.disabled=true;
    arena.classList.add('boom');status.textContent='Bomb caught. Retry this stage.';
    label('Boom!','You caught a bomb. Your earlier stages are safe.','Retry stage');
    button.focus({preventScroll:true});
  }
  function spawn(round) {
    const d=nextDrop(round,n++), node=document.createElement('span');
    node.className='ornament-drop '+(d.bomb?'bomb':d.ice?'snowball':d.tint);
    if(d.bomb)node.textContent='💣';
    node.setAttribute('aria-hidden','true');node.style.left=d.x+'%';node.style.top=d.y+'%';
    arena.insertBefore(node,overlay);drops.push({...d,node});
  }
  function tick(now) {
    if(!root.isConnected||(dialog&&!dialog.open)){phase='closed';return;}
    if(document.hidden){pauseGame();return;}
    const dt=last?Math.min(.04,(now-last)/1000):0;last=now;
    const round=ROUNDS[index];chilled=Math.max(0,chilled-dt);
    const dir=held||(Number(right)-Number(left)), speed=chilled?41:112;
    if(dir){position=clamp(position+dt*speed*dir,7,93);target=position;}
    else position=clamp(position+clamp(target-position,-speed*dt,speed*dt),7,93);
    sled.style.left=position+'%';sled.classList.toggle('icy',chilled>0);
    wait-=dt;if(wait<=0){spawn(round);wait+=round.pace;}
    for(const d of [...drops]){
      const outcome=advanceDrop(d,dt,position,round.fall);
      if(outcome==='falling'){d.node.style.top=d.y+'%';continue;}
      d.node.remove();drops=drops.filter(other=>other!==d);
      if(outcome==='bomb'){fail();return;}
      if(outcome==='ice'){chilled=.65;status.textContent='Snowball! Slower for a moment.';}
      if(outcome==='caught') {
        caught++;updateScore();status.textContent=caught+' of '+round.target+' ornaments caught.';
        sled.classList.remove('caught');void sled.offsetWidth;sled.classList.add('caught');
        if(caught>=round.target){finish();return;}
      }
    }
    raf=requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{
    if(phase==='clear'){index++;ready();start();}
    else if(phase==='won'){index=0;ready();start();}
    else if(phase==='lost'){ready();start();}
    else if(phase==='ready'||phase==='paused')start();
  });
  pause.addEventListener('click',()=>{pauseGame();button.focus({preventScroll:true});});
  function moveTo(event){ const box=arena.getBoundingClientRect();target=clamp(100*(event.clientX-box.left)/box.width,7,93); }
  arena.addEventListener('pointerdown',event=>{
    if(phase!=='running'||!event.isPrimary)return;
    dragId=event.pointerId;arena.setPointerCapture(event.pointerId);moveTo(event);
  });
  arena.addEventListener('pointermove',event=>{if(phase==='running'&&event.pointerId===dragId)moveTo(event);});
  for(const name of ['pointerup','pointercancel','lostpointercapture']) arena.addEventListener(name,event=>{if(dragId===event.pointerId)dragId=null;});
  for(const direction of root.querySelectorAll('[data-move]')){
    direction.addEventListener('pointerdown',event=>{
      if(phase!=='running'||!event.isPrimary)return;direction.setPointerCapture(event.pointerId);held=Number(direction.dataset.move);position=target=clamp(position+held*5,7,93);
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])direction.addEventListener(name,()=>{held=0;});
    direction.addEventListener('click',event=>{if(phase==='running'&&!event.detail){position=target=clamp(position+Number(direction.dataset.move)*12,7,93);}});
  }
  root.addEventListener('keydown',event=>{
    if(phase!=='running')return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();if(event.key==='ArrowLeft')left=true;else right=true;
    }
  });
  root.addEventListener('keyup',event=>{
    if(event.key==='ArrowLeft')left=false;if(event.key==='ArrowRight')right=false;
  });
  root.addEventListener('focusout',event=>{if(!root.contains(event.relatedTarget))stopMotion();});
  ready();
}
