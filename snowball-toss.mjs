const colors=['#ffd880','#dca7ff','#bdf8e7','#f7a9c5','#a9d8ff'];
export const GOAL=5, FLIGHT=275;
export const freshToss=()=>({hits:0,time:0,shot:null,result:''});
export function bellX(hits,time){
 return 50+34*Math.sin(time*(0.00225+hits*0.00019)+hits*1.67-.65);
}
export function throwAt(state){
 if(state.hits===GOAL||state.shot!==null)return false;
 state.shot=state.time;state.result='';return true;
}
export function tickToss(state,ms,steady=false){
 if(state.hits===GOAL)return;
 state.time+=Math.max(0,ms);
 if(state.shot===null||state.time-state.shot<FLIGHT)return;
 const x=steady?50:bellX(state.hits,state.shot+FLIGHT);
 const hit=Math.abs(x-50)<=15;
 state.shot=null;state.result=hit?'hit':'miss';
 if(hit){state.hits++;state.time=0;}
}

export function renderSnowballToss(host){
 const section=document.createElement('section');
 section.className='snow-toss';section.setAttribute('aria-label','Miso’s Snowball Toss');
 section.innerHTML=`
 <div class="st-score"><span>BELL COLLECTION</span><strong aria-live="polite">0 / 5</strong></div>
 <p class="st-instructions">Throw when the bell swings toward the dotted line. Ring all five!</p>
 <div class="st-yard" aria-hidden="true">
   <div class="st-moon"></div><div class="st-pines"></div>
   <div class="st-line"></div>
   <div class="st-bell" hidden><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M25 14c0-10 14-10 14 0" fill="none" stroke="currentColor" stroke-width="4"/><path d="M13 44c5-5 5-7 6-16 1-10 6-15 13-15s12 5 13 15c1 9 1 11 6 16z" fill="currentColor"/><path d="M14 45h36M29 51a4 4 0 0 0 7 0" stroke="#fff1d2" fill="none" stroke-width="4" stroke-linecap="round"/><path d="M24 33c0-8 3-13 6-14" stroke="#fff" opacity=".55" fill="none" stroke-width="3" stroke-linecap="round"/></svg></div>
   <div class="st-ball" hidden></div>
   <div class="st-miso">🐱</div>
 </div>
 <p class="st-note" role="status">No timer. Misses don’t cost you anything.</p>
 <button type="button" class="primary st-action">Start tossing</button>
 <label class="st-steady"><input type="checkbox"> Steady target</label>`;
 host.replaceChildren(section);
 const $=sel=>section.querySelector(sel);
 const dialog=section.closest('dialog'),yard=$('.st-yard'),bell=$('.st-bell'),ball=$('.st-ball');
 const score=$('.st-score strong'),note=$('.st-note'),button=$('.st-action'),steady=$('input');
 steady.checked=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let state=freshToss(),playing=false,frame=0,last=null,lastResult='';
 const done=()=>state.hits===GOAL;
 function paint(){
  bell.hidden=!playing||done();
  ball.hidden=state.shot===null;
  if(!bell.hidden){
   bell.style.left=(steady.checked?50:bellX(state.hits,state.time))+'%';
   bell.style.color=colors[state.hits];
  }
  if(!ball.hidden)ball.style.top=(88-57*Math.min(1,(state.time-state.shot)/FLIGHT))+'%';
  yard.dataset.result=state.result;
  if(state.result!==lastResult){
   lastResult=state.result;
   if(state.result==='hit')note.textContent=done()?'You rang all five! Merry Christmas, sweetheart. ♡':'Ding! One more bell in your collection.';
   if(state.result==='miss')note.textContent='Just missed! Try throwing as it heads toward the middle.';
  }
  const tally=state.hits+' / '+GOAL;
  if(score.textContent!==tally)score.textContent=tally;
  const label=done()?'Play again':playing?'Throw snowball':'Start tossing';
  if(button.textContent!==label)button.textContent=label;
  const busy=String(playing&&!done()&&state.shot!==null);
  if(button.getAttribute('aria-disabled')!==busy)button.setAttribute('aria-disabled',busy);
 }
 function loop(now){
  if(!section.isConnected||(dialog&&!dialog.open)){playing=false;last=null;return;}
  if(last!==null&&!document.hidden)tickToss(state,Math.min(50,now-last),steady.checked);
  last=now;paint();
  if(!done())frame=requestAnimationFrame(loop);
 }
 button.addEventListener('click',()=>{
  if(!playing||done()){
   cancelAnimationFrame(frame);state=freshToss();last=null;lastResult='';playing=true;
   note.textContent='Aim for the dotted line.';paint();frame=requestAnimationFrame(loop);
  }else if(throwAt(state))paint();
 });
 // Focus stays on the one primary control; keyboard uses its native Enter/Space.
 dialog?.addEventListener('close',()=>cancelAnimationFrame(frame),{once:true});
 paint();
}
if(typeof window!=='undefined')window.renderSnowballToss=renderSnowballToss;
