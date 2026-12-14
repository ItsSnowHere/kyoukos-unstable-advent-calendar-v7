const START={x:170,y:342};
const LIMIT={x0:54,x1:286,y0:55};
const MAX_DISTANCE=388;
export const ROUTE=[
 {name:'Window Lane',x:170,y:163,r:38,stamp:'01'},
 {name:'Pine Corner',x:109,y:131,r:35,stamp:'02'},
 {name:'Last Stop: Star House',x:234,y:92,r:32,stamp:'03'}
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function slidePoint(aim,power,fraction=1){
 const angle=clamp(aim,-30,30)*Math.PI/180;
 const dx=Math.sin(angle),dy=-Math.cos(angle);
 const run=MAX_DISTANCE*(clamp(power,25,100)/100)**2;
 const boundary=Math.min((LIMIT.y0-START.y)/dy,dx>0?(LIMIT.x1-START.x)/dx:dx<0?(LIMIT.x0-START.x)/dx:Infinity);
 const travel=Math.min(run*clamp(fraction,0,1),boundary);
 return {x:START.x+dx*travel,y:START.y+dy*travel,bumper:run>boundary};
}
export function aimArrow(aim){
 return 'translate('+START.x+' '+START.y+') rotate('+clamp(aim,-30,30)+')';
}
export function delivered(point,target){return Math.hypot(point.x-target.x,point.y-target.y)<=target.r;}
export function renderIcePost(host){
 const doc=host.ownerDocument, modal=host.closest('dialog');
 const root=doc.createElement('section');root.className='ice-post';root.setAttribute('aria-label','Miso’s Ice Post');
 root.innerHTML=`
 <div class="ip-banner"><span>THE KYOUKO ARC / WINTER POST</span><strong>✦ Day 14</strong></div>
 <div class="ip-layout">
 <svg class="ip-rink" viewBox="0 0 340 385" role="img" aria-label="Snowy ice lane with a glowing delivery ring">
 <defs>
   <linearGradient id="ip-forest" x2="0" y2="1"><stop stop-color="#293b68"/><stop offset="1" stop-color="#16233e"/></linearGradient>
   <linearGradient id="ip-ice" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#a1dced"/><stop offset=".5" stop-color="#5797bd"/><stop offset="1" stop-color="#285b85"/></linearGradient>
   <radialGradient id="ip-lit"><stop stop-color="#fff5c8" stop-opacity=".85"/><stop offset="1" stop-color="#f8d783" stop-opacity=".12"/></radialGradient>
   <linearGradient id="ip-parcel" x2="0" y2="1"><stop stop-color="#ffe2a2"/><stop offset="1" stop-color="#eb8b7f"/></linearGradient>
   <g id="ip-pine"><path d="M0-40 12-22h-6l12 15h-16v8h-4v-8h-16l12-15h-6Z" fill="#192d4a"/><path d="M0-40 9-27 0-30l-9 3Z" fill="#cdf2fb"/><path d="M-11-18-2-22l5 2 7 3H3l-5-3-7 4Z" fill="#8ad2dc"/></g>
 </defs>
 <rect width="340" height="385" rx="18" fill="url(#ip-forest)"/>
 <path d="M0 56Q48 82 109 40Q162 7 211 35Q259 66 340 42v72H0Z" fill="#385a7b"/>
 <path d="M0 102Q52 142 122 90Q175 47 222 94Q269 153 340 111v259H0Z" fill="#4a809a"/>
 <circle cx="267" cy="33" r="13" fill="#ffefbc"/>
 <path d="M27 29h10m-5-5v10M299 55h12m-6-6v12M80 49h10m-5-5v10" stroke="#dcfaff" stroke-width="1.5" opacity=".8"/>
 <rect x="38" y="46" width="264" height="320" rx="32" fill="#315274" stroke="#bee6f0" stroke-width="4"/>
 <rect x="49" y="53" width="242" height="306" rx="25" fill="url(#ip-ice)"/>
 <g stroke="#ecfbff" stroke-width="1" opacity=".22"><path d="M67 76h207M63 125h212M60 174h220M60 223h220M62 272h215M69 321h204" stroke-dasharray="4 11"/><path d="M118 70v275M222 70v275" opacity=".6"/><path d="M57 198l80-121m31 278L280 102M66 281l87-139m62 211 64-93" opacity=".55"/></g>
 <use href="#ip-pine" x="19" y="129"/><use href="#ip-pine" x="23" y="218"/><use href="#ip-pine" x="18" y="255"/>
 <use href="#ip-pine" x="318" y="111"/><use href="#ip-pine" x="320" y="282"/><use href="#ip-pine" x="317" y="326"/>
 <g class="ip-target">
   <circle class="ip-halo" fill="url(#ip-lit)"/>
   <circle class="ip-ring" fill="#fff2bb20" stroke="#ffdf91" stroke-width="2.6"/>
   <circle r="12" fill="#ffe1a3" opacity=".88"/><path d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z" fill="#fff8d6"/>
   <path d="M-6 0h12" stroke="#fffbeb" opacity=".8"/>
 </g>
 <g class="ip-guide" fill="none" stroke="#fff4cc" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
   <path d="M0-17V-68" stroke-dasharray="4 5"/><path d="M-6-62 0-68 6-62"/>
 </g>
 <g class="ip-piece"><ellipse cx="0" cy="8" rx="14" ry="5" fill="#163555" opacity=".44"/><rect x="-12" y="-10" width="24" height="20" rx="4" fill="url(#ip-parcel)" stroke="#ffefbb" stroke-width="1.4"/><path d="M0-10V10m-12-10h24" stroke="#9e4968" stroke-width="3"/><path d="M0-1Q-9-13-7-4l7 3q8-11 8-5Z" fill="#fff6c2"/></g>
 </svg>
 <div class="ip-controls">
 <div class="ip-station"><span class="ip-count">Delivery 1 of 3</span><strong class="ip-stop"></strong></div>
 <p class="ip-help">Slide the gift so it comes to rest inside the gold ring.</p>
 <label class="ip-range"><span>Aim <output class="ip-aim-out">Straight</output></span><input class="ip-aim" type="range" aria-label="Aim" min="-30" max="30" value="0" step="1"></label>
 <label class="ip-range"><span>Power <output class="ip-power-out">62%</output></span><input class="ip-power" type="range" aria-label="Power" min="25" max="100" value="62" step="1"></label>
 <label class="ip-assist"><input class="ip-assist-input" type="checkbox" checked> Show aim arrow</label>
 <button type="button" class="ip-fire">Slide gift</button>
 <p class="ip-status" role="status">No timer. Try as many times as you want.</p>
 </div>
 </div>`;
 host.append(root);
 const q=s=>root.querySelector('.ip-'+s), aim=q('aim'),power=q('power'),assist=q('assist-input'), fire=q('fire');
 const reduce=doc.defaultView.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 let round=0,mode='setup',frame=0,last=null;const win=doc.defaultView;
 function position(el,at){el.setAttribute('transform','translate('+at.x+' '+at.y+')');}
 function guide(){
  const show=mode==='setup'&&assist.checked;
  q('guide').style.display=show?'':'none';
  q('guide').setAttribute('transform',aimArrow(Number(aim.value)));
  const a=Number(aim.value);q('aim-out').textContent=a===0?'Straight':Math.abs(a)+'° '+(a<0?'left':'right');
  q('power-out').textContent=power.value+'%';
 }
 function load(){
  const target=ROUTE[round];mode='setup';last=null;root.dataset.delivered='false';
  aim.value='0';power.value='62';position(q('target'),target);position(q('piece'),START);
  q('ring').setAttribute('r',target.r);q('halo').setAttribute('r',target.r+12);
  q('count').textContent='Delivery '+(round+1)+' of '+ROUTE.length;
  q('stop').textContent=target.name;q('status').textContent='No timer. Try as many times as you want.';
  fire.textContent='Slide gift';fire.disabled=false;aim.disabled=false;power.disabled=false;guide();
 }
 function record(end){
  position(q('piece'),end);last=end;
  fire.disabled=false;aim.disabled=false;power.disabled=false;
  if(delivered(end,ROUTE[round])){
    root.dataset.delivered='true';mode=round===ROUTE.length-1?'done':'next';
    fire.textContent=mode==='done'?'Play again':'Next delivery';
    q('status').textContent=mode==='done'?'All three gifts delivered! Merry Christmas, sweetheart. ♡':'Signed, sealed, delivered!';
  }else{
    mode='setup';fire.textContent='Slide again';guide();
    const d=end.y-ROUTE[round].y;q('status').textContent=end.bumper?'That reached the rail. Try less power or aim inward.':d>24?'A little short. Try more power.':d<-24?'A little far. Try less power.':'Almost! Adjust your aim and try again.';
  }
 }
 function adjust(){if(mode==='setup'){if(last){position(q('piece'),START);last=null;}guide();}}
 aim.addEventListener('input',adjust);power.addEventListener('input',adjust);assist.addEventListener('change',guide);
 fire.onclick=()=>{
  if(mode==='slide')return;
  if(mode==='next'){round++;load();return;}
  if(mode==='done'){round=0;load();return;}
  mode='slide';fire.disabled=true;aim.disabled=true;power.disabled=true;guide();
  const a=Number(aim.value),p=Number(power.value),start=win.performance.now(),duration=reduce?90:1000;
  q('status').textContent='Sliding…';
  const tick=now=>{
   if(!root.isConnected||(modal&&!modal.open))return;
   const f=clamp((now-start)/duration,0,1),pt=slidePoint(a,p,1-(1-f)**2.4);
   position(q('piece'),pt);
   if(f<1)frame=win.requestAnimationFrame(tick);else record(pt);
  };
  frame=win.requestAnimationFrame(tick);
 };
 modal?.addEventListener('close',()=>win.cancelAnimationFrame(frame),{once:true});
 load();
}
