export const ORDERS=[
 {name:'Miso’s little cocoa',caps:[3,2],target:1,icon:'🐾'},
 {name:'Chornobyl Dog’s cocoa',caps:[4,3],target:2,icon:'🐕'},
 {name:'A cocoa for you ♡',caps:[5,3],target:4,icon:'♡'}
];
export const ACTIONS=[['fill',0],['empty',0],['pour',0],['fill',1],['empty',1],['pour',1]];
export function transfer(caps,state,[act,i]){
 const n=state.slice(),j=1-i;
 if(act==='fill')n[i]=caps[i];
 if(act==='empty')n[i]=0;
 if(act==='pour'){const amt=Math.min(n[i],caps[j]-n[j]);n[i]-=amt;n[j]+=amt;}
 return n;
}
export function solution(order,state){
 const seen=new Set([String(state)]),queue=[[state,[]]];
 for(let k=0;k<queue.length;k++){
  const [s,steps]=queue[k];if(s.includes(order.target))return steps;
  for(const a of ACTIONS){const n=transfer(order.caps,s,a),key=String(n);if(seen.has(key))continue;seen.add(key);queue.push([n,[...steps,a]]);}
 }
 return null;
}
const names=['left mug','right mug'];
const actionText=([verb,i])=>({fill:'Fill the '+names[i]+'.',empty:'Empty the '+names[i]+'.',pour:'Pour '+(i===0?'left → right.':'right → left.')})[verb];
export function renderCocoaCounter(host){
 const doc=host.ownerDocument,root=doc.createElement('section');root.className='cc-shop';root.setAttribute('aria-label','Miso’s Cocoa Counter');
 root.innerHTML=`<header><span>✦ MISO’S COCOA COUNTER</span><strong>Day 18</strong></header>
 <h3></h3><p class="cc-order"></p><div class="cc-board"></div><p class="cc-message" role="status"></p>
 <div class="cc-tools"><button type="button" class="cc-undo">Undo</button><button type="button" class="cc-reset">Reset</button><button type="button" class="cc-hint">Hint</button><button type="button" class="cc-serve">Serve cocoa</button><button type="button" class="cc-next" hidden>Next order</button></div>`;
 host.append(root);
 const q=s=>root.querySelector('.cc-'+s),board=q('board'),message=q('message'),undo=q('undo'),reset=q('reset'),hint=q('hint'),serve=q('serve'),next=q('next');
 let i=0,order,amount,history,served;
 function paint(msg=''){
  const ready=amount.includes(order.target);
  board.querySelectorAll('.cc-cup').forEach((cup,j)=>{
   cup.querySelector('.cc-liquid').style.height=(amount[j]/order.caps[j]*100)+'%';
   cup.querySelector('.cc-amount').textContent=amount[j]+' / '+order.caps[j]+' scoops';
   cup.dataset.exact=String(amount[j]===order.target);
  });
  for(const b of board.querySelectorAll('button'))b.disabled=served;
  undo.disabled=!history.length||served;reset.disabled=!history.length||served;hint.disabled=served;serve.hidden=served;serve.disabled=!ready;
  next.hidden=!served;next.textContent=i===ORDERS.length-1?'Play again':'Next order';
  message.textContent=msg||(ready?'That’s the right amount. Serve it while it’s warm!':'Fill, empty or pour between the mugs. A pour stops when the other mug is full or this one is empty.');
 }
 function start(focus=false){
  order=ORDERS[i];amount=[0,0];history=[];served=false;
  root.querySelector('h3').textContent=order.name+' · '+(i+1)+' / '+ORDERS.length;
  q('order').textContent=order.icon+' Order: exactly '+order.target+' '+(order.target===1?'scoop':'scoops')+' in either mug.';
  board.innerHTML=order.caps.map((cap,j)=>`<div class="cc-cup">
   <strong>${j===0?'Left mug':'Right mug'}</strong>
   <div class="cc-saucer" aria-hidden="true"><div class="cc-mug"><div class="cc-liquid"></div><div class="cc-marks">${Array.from({length:cap-1},(_,k)=>'<i style="bottom:'+((k+1)/cap*100)+'%"></i>').join('')}</div></div></div>
   <span class="cc-amount"></span>
   <div class="cc-actions"><button type="button" data-do="fill" data-mug="${j}" aria-label="Fill ${names[j]}">Fill</button><button type="button" data-do="empty" data-mug="${j}" aria-label="Empty ${names[j]}">Empty</button><button type="button" data-do="pour" data-mug="${j}" aria-label="Pour ${j===0?'left to right':'right to left'}">Pour ${j===0?'↗':'↖'}</button></div>
   </div>`).join('');
  paint();if(focus)board.querySelector('button').focus();
 }
 board.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||served)return;
  const n=transfer(order.caps,amount,[b.dataset.do,Number(b.dataset.mug)]);
  if(String(n)===String(amount)){paint('Nothing moved. Check how much each mug can hold.');return;}
  history.push(amount);amount=n;paint();
 });
 undo.addEventListener('click',()=>{if(history.length){amount=history.pop();paint('Last step undone.');if(undo.disabled)board.querySelector('button').focus();}});
 reset.addEventListener('click',()=>start(true));
 hint.addEventListener('click',()=>{let steps=solution(order,amount);paint(steps?.length?'Try this next: '+actionText(steps[0]):steps?'You already have the right amount. Tap Serve cocoa.':'Try resetting the mugs first.');});
 serve.addEventListener('click',()=>{if(!amount.includes(order.target)||served)return;served=true;paint(i===ORDERS.length-1?'All three cocoas served. The last one’s yours. ♡':'Cocoa served!');next.focus();});
 next.addEventListener('click',()=>{i=(i+1)%ORDERS.length;start(true);});
 start();
}

