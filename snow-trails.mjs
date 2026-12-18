export const TRAILS=[
 {name:'Pine Hollow',sky:'#173b52',start:0,finish:4,points:[[15,36],[42,36],[55,14],[75,24],[86,47]],edges:[[0,1],[1,2],[2,3],[3,1],[1,4]]},
 {name:'Frostwood Bridges',sky:'#293453',start:0,finish:2,points:[[18,15],[54,15],[54,45],[18,45],[83,15],[79,43]],edges:[[0,1],[1,2],[2,3],[3,0],[0,2],[1,4],[4,5],[5,1]]},
 {name:'Aurora Lookout',sky:'#29365d',start:3,finish:7,points:[[17,13],[50,13],[83,13],[17,30],[50,30],[83,30],[17,47],[50,47],[83,47]],edges:[[0,1],[1,2],[3,4],[4,5],[6,7],[7,8],[0,3],[3,6],[1,4],[4,7],[2,5],[5,8],[1,5]]},
];
export const edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a;
export function moves(stage,route){
 const at=route.at(-1),used=new Set(route.slice(1).map((b,i)=>edgeKey(route[i],b)));
 return stage.edges.flatMap(([a,b])=>used.has(edgeKey(a,b))?[]:a===at?[b]:b===at?[a]:[]);
}
export const complete=(stage,route)=>route.length===stage.edges.length+1&&route.at(-1)===stage.finish;
const tree=(x,y,k=1)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M0 -7L-3.5 -2h1.4l-3 3.2h4.5v2h1.2v-2h4.5l-3-3.2h1.4z" fill="#397785"/><path d="M0 -7L-3.5 -2l3.5-.8L3.5 -2z" fill="#a2d8e3"/></g>';
const conifers=[[6,21,.8],[10,15,.53],[91,14,.67],[95,28,.54],[7,48,.65],[92,47,.70],[10,55,.52],[88,55,.54]];
export function renderSnowTrails(host){
 const doc=host.ownerDocument,root=doc.createElement('section');
 root.className='st-trails';root.setAttribute('aria-label','Miso’s Snow Trails');
 root.innerHTML='<header><span>✦ MISO’S WINTER WALK</span><strong>Day 17</strong></header><h3></h3><p class="st-help">Tap a connected waypoint to move Miso. Walk every path once, then end at the lantern. You can revisit waypoints, just not the same path.</p><div class="st-map" role="group" aria-label="Snow trail map"><svg viewBox="0 0 100 60" aria-hidden="true"></svg><div class="st-nodes"></div></div><div class="st-readout"><span class="st-progress"></span><p class="st-status" role="status"></p></div><div class="st-tools"><button type="button" class="st-undo">Undo step</button><button type="button" class="st-reset">Restart trail</button><button type="button" class="st-next" hidden>Next trail</button></div>';
 host.append(root);
 const q=s=>root.querySelector('.st-'+s),map=q('map'),svg=map.querySelector('svg'),nodes=q('nodes'),status=q('status'),undo=q('undo'),reset=q('reset'),next=q('next');
 let i=0,stage,route;
 function paint(message=''){
  const at=route.at(-1),used=new Set(route.slice(1).map((b,j)=>edgeKey(route[j],b))),available=moves(stage,route),win=complete(stage,route);
  svg.innerHTML='<rect width="100" height="60" fill="'+stage.sky+'"/><path fill="#22485d" d="M0 37Q22 26 49 37T100 31V60H0Z"/><path fill="#1e3b57" d="M0 53Q25 37 53 51T100 43V60H0Z"/>'+Array.from({length:28},(_,j)=>'<circle cx="'+((j*37+3)%100)+'" cy="'+((j*19+2)%60)+'" r="'+(j%3===0?.34:.22)+'" fill="#d6f1fe" opacity=".53"/>').join('')+conifers.map(args=>tree(...args)).join('')+stage.edges.map(([a,b])=>{
   const [x,y]=stage.points[a],[u,v]=stage.points[b],walked=used.has(edgeKey(a,b)),line='M'+x+' '+y+'L'+u+' '+v;
   return '<path d="'+line+'" stroke="'+(walked?'#7ce4c2':'#a7c7d9')+'" stroke-opacity="'+(walked?'1':'.69')+'" stroke-width="'+(walked?'1.26':'.86')+'" stroke-dasharray="'+(walked?'1.2 1.5':'none')+'" fill="none" stroke-linecap="round"/>';
  }).join('');
  for(let n=0;n<stage.points.length;n++){
   const button=nodes.children[n],here=at===n,goal=n===stage.finish;
   button.dataset.here=String(here);button.dataset.goal=String(goal);button.dataset.reachable=String(available.includes(n));
   button.setAttribute('aria-label',goal?'Lantern':('Waypoint '+(n+1)));
   if(here)button.setAttribute('aria-current','location');else button.removeAttribute('aria-current');
   button.textContent=here?(win?'♡':'🐾'):goal?'✦':String(n+1);
  }
  q('progress').textContent=used.size+' / '+stage.edges.length+' paths';
  undo.disabled=!used.size;reset.disabled=!used.size;
  status.textContent=win?(i===TRAILS.length-1?'All three trails walked. Miso’s home! ♡':'You lit the lantern!'):message||(at===stage.finish?'Not done yet! The lantern is your last stop.':!available.length?'Miso is stuck. Undo a step and try another path.':'');
  next.hidden=!win;next.textContent=i===TRAILS.length-1?'Play again':'Next trail';
 }
 function walk(n){
  if(complete(stage,route))return;
  if(!moves(stage,route).includes(n)){
   const at=route.at(-1);
   paint(at===n?'Miso is already here.':stage.edges.some(([a,b])=>edgeKey(a,b)===edgeKey(at,n))?'You’ve already walked that path. Try a fresh one.':'Those two waypoints aren’t connected.');
   return;
  }
  route.push(n);paint();
 }
 function start(focus=false){
  stage=TRAILS[i];route=[stage.start];root.querySelector('h3').textContent=stage.name+' · '+(i+1)+' / '+TRAILS.length;
  nodes.innerHTML=stage.points.map(([x,y],j)=>'<button type="button" class="st-node" data-node="'+j+'" style="--x:'+x+'%;--y:'+(y*100/60)+'%"></button>').join('');
  paint('Start at Miso’s pawprints.');if(focus)nodes.children[stage.start].focus();
 }
 nodes.addEventListener('click',e=>{const b=e.target.closest('[data-node]');if(b)walk(Number(b.dataset.node));});
 undo.addEventListener('click',()=>{if(route.length>1){route.pop();paint('Last step undone.');if(undo.disabled)nodes.children[route.at(-1)].focus();}});
 reset.addEventListener('click',()=>start(true));
 next.addEventListener('click',()=>{i=(i+1)%TRAILS.length;start(true);});
 start();
}
