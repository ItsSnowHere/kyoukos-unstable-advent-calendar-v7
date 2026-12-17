const COLORS={rose:['#ff7b99','#9b354f'],mint:['#75edc9','#197a69'],gold:['#ffd978','#a66a2c'],lilac:['#b9a2ff','#6953b7']};
export const BOXES=[
 {name:'A little gift',bands:{rose:[36,106,364,106],mint:[204,25,204,217]},over:['rose']},
 {name:'Christmas Eve parcel',bands:{gold:[36,83,364,83],lilac:[36,158,364,158],mint:[248,25,248,217]},over:['gold','mint']},
 {name:'Miso’s mystery box',bands:{mint:[36,77,364,77],gold:[36,163,364,163],rose:[132,25,132,217],lilac:[270,25,270,217]},over:['rose','lilac','gold','lilac']},
];
const cross=(x,y)=>x[0]*y[1]-x[1]*y[0];
export function crossings(box){
 const bands=Object.entries(box.bands), out=[];
 for(let i=0;i<bands.length;i++)for(let j=i+1;j<bands.length;j++){
  const [a,[ax,ay,bx,by]]=bands[i], [b,[cx,cy,dx,dy]]=bands[j], u=[bx-ax,by-ay],v=[dx-cx,dy-cy],w=[cx-ax,cy-ay],d=cross(u,v);
  if(!d)continue;
  const t=cross(w,v)/d,k=cross(w,u)/d;
  if(t<=0||t>=1||k<=0||k>=1)continue;
  const top=box.over[out.length];
  if(top!==a&&top!==b)throw Error('Invalid crossing');
  out.push({x:ax+t*u[0],y:ay+t*u[1],top,bottom:top===a?b:a});
 }
 return out;
}
export function blocker(box,remaining,id){
 return crossings(box).find(c=>c.bottom===id&&remaining.has(c.top))?.top??null;
}
const cap=s=>s[0].toUpperCase()+s.slice(1);
function strip(id,x1,y1,x2,y2,extra=''){
 const [light,dark]=COLORS[id];
 return `<g ${extra}><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${dark}" stroke-width="26"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${light}" stroke-width="21"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-dasharray="4 5" pointer-events="none"/></g>`;
}
const bridge=({x,y,top},box)=>{
 const b=box.bands[top],h=b[1]===b[3], dx=h?17:0,dy=h?0:17;
 return strip(top,x-dx,y-dy,x+dx,y+dy,`data-ribbon="${top}" class="rr-bridge"`);
};
export function renderRibbonRescue(host){
 const doc=host.ownerDocument,root=doc.createElement('section');
 root.className='rr-rescue';root.setAttribute('aria-label','Miso’s Ribbon Rescue');
 root.innerHTML=`<header class="rr-head"><span>✦ MISO’S WRAPPING DESK</span><strong>Day 16</strong></header>
 <h3></h3><div class="rr-desk"><svg viewBox="0 0 400 242" role="img" aria-label="Gift with woven ribbons" class="rr-art"></svg></div>
 <div class="rr-picks" aria-label="Choose a ribbon"></div><p class="rr-status" role="status"></p><button class="rr-next" type="button" hidden>Next gift</button>`;
 host.append(root);
 const q=s=>root.querySelector('.rr-'+s),art=q('art'),picks=q('picks'),status=q('status'),next=q('next'),heading=root.querySelector('h3');
 let i=0,live,miss=null;
 function paint(){
  const box=BOXES[i], c=crossings(box).filter(x=>live.has(x.top)&&live.has(x.bottom)), win=!live.size;
  root.dataset.round=String(i+1);root.dataset.done=String(win);
  art.innerHTML=`<defs><pattern id="rr-flakes" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M16 9v14M9 16h14M11 11l10 10M11 21l10-10" stroke="#f8e9ff" stroke-opacity=".28" stroke-width="1"/></pattern></defs>
  <rect x="29" y="23" width="342" height="201" rx="20" fill="#14152c" opacity=".8"/>
  <rect x="35" y="20" width="330" height="200" rx="17" fill="${['#75496f','#385d78','#614989'][i]}" stroke="#d7bbeb" stroke-width="2"/>
  <rect x="37" y="22" width="326" height="196" rx="16" fill="url(#rr-flakes)"/>
  ${win?'<text x="200" y="126" text-anchor="middle" fill="#fff3c9" font-size="54">♡</text>':''}
  ${[...live].map(id=>strip(id,...box.bands[id],`data-ribbon="${id}" class="rr-band${miss===id?' rr-caught':''}"`)).join('')}
  ${c.map(x=>bridge(x,box)).join('')}
  ${i===0&&live.size===2?`<circle class="rr-ring" cx="${c[0].x}" cy="${c[0].y}" r="22" fill="none" stroke="#fff5c9" stroke-width="2" stroke-dasharray="4 4" pointer-events="none"/>`:''}`;
  if(win){next.hidden=false;next.textContent=i===BOXES.length-1?'Play again':'Next gift';}
 }
 function choose(id){
  if(!live.has(id))return;
  const over=blocker(BOXES[i],live,id);
  if(over){miss=id;paint();status.textContent=`${cap(id)} is caught under ${cap(over).toLowerCase()}. Try a ribbon that’s on top at every crossing.`;return;}
  miss=null;live.delete(id);
  const old=picks.querySelector('[data-pick="'+id+'"]'),wasFocused=doc.activeElement===old;
  old.remove();paint();
  status.textContent=live.size?`${cap(id)} came free! ${live.size} ribbon${live.size===1?'':'s'} left.`:i===BOXES.length-1?'All three gifts unwrapped! Miso saved the last one for you. ♡':'You freed every ribbon!';
  if(wasFocused)(picks.querySelector('button')??next).focus();
 }
 function start(){
  const box=BOXES[i];live=new Set(Object.keys(box.bands));miss=null;
  heading.textContent=box.name+' · '+(i+1)+' / '+BOXES.length;
  picks.innerHTML=[...live].map(id=>`<button type="button" data-pick="${id}" style="--rr-color:${COLORS[id][0]}"><span aria-hidden="true"></span>${cap(id)}</button>`).join('');
  next.hidden=true;paint();
  status.textContent=i===0?'Tap the ribbon that sits on top at the glowing crossing.':'Pull a ribbon only if nothing crosses over it. Tap a ribbon or its color below.';
 }
 picks.addEventListener('click',e=>choose(e.target.closest('[data-pick]')?.dataset.pick));
 art.addEventListener('click',e=>choose(e.target.closest('[data-ribbon]')?.dataset.ribbon));
 next.addEventListener('click',()=>{i=(i+1)%BOXES.length;start();picks.querySelector('button').focus();});
 start();
}

