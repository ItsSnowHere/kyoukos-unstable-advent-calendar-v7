const dirs={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]};
const cmd=(move,label,style='',pressed=null)=>({move,label,style,pressed});
const tile=(i,label,style='',pressed=null)=>cmd(String(i),label,style,pressed);
const decor=(label,style='')=>cmd(null,label,style);
const grid=(width,cells)=>({width,cells});
const controls=(...buttons)=>grid(buttons.length,buttons);
const arrows=()=>controls(cmd('left','← Left'),cmd('up','↑ Up'),cmd('down','↓ Down'),cmd('right','→ Right'));
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const flip=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]];};
const next=(i,dir,w,h)=>{
 if(!Object.hasOwn(dirs,dir))return -1;
 const [dx,dy]=dirs[dir],x=i%w+dx,y=Math.floor(i/w)+dy;
 return x<0||y<0||x>=w||y>=h?-1:y*w+x;
};
const adjacent=(a,b,w,h)=>Object.keys(dirs).some(d=>next(a,d,w,h)===b);
const numbered=(move,length)=>/^\d+$/.test(move)&&+move<length?+move:-1;
const specs=[];
const add=(id,title,hint,init,view,act)=>specs.push({id,title,hint,init,view,act});

// Sugarpine Hollow
add('slide','Sliding Postcards','Tap a tile next to the empty space. Finish with 1–2–3 on top and 4–5–empty below.',
 ()=>({a:[1,2,3,0,4,5]}),s=>[grid(3,s.a.map((n,i)=>n?tile(i,n):decor('·','blank')))],
 (s,m)=>{const i=numbered(m,6),j=s.a.indexOf(0);if(i<0||!adjacent(i,j,3,2))return 'Only a tile beside the empty space can slide.';flip(s.a,i,j);s.done=equal(s.a,[1,2,3,4,5,0]);});
add('trace','Miso’s Footprints','Follow the pawprints from 1 to 5. Each step touches the last one.',
 ()=>({i:0}),s=>[grid(3,['·',1,2,'·','·',3,'·',5,4].map((n,i)=>Number.isInteger(n)?tile(i,n,n<=s.i?'lit':n===s.i+1?'accent':''):decor(n,'blank')))],
 (s,m)=>{const i=numbered(m,9);if(i!==[1,2,5,8,7][s.i])return 'Follow the next number.';s.done=++s.i===5;});
add('mirror','Mirror on the Snow','Tap squares on the right so it mirrors the lit picture on the left.',
 ()=>({a:[false,false,false,false,false,false]}),s=>[grid(2,[1,0,1,1,0,0].map(x=>decor(x?'✦':'·',x?'lit':'blank'))),grid(2,s.a.map((x,i)=>tile(i,x?'✦':'·',x?'lit':'blank',x)))],
 (s,m)=>{const i=numbered(m,6);if(i<0)return;s.a[i]=!s.a[i];s.done=equal(s.a,[false,true,true,true,false,false]);});
add('parcels','Pack the Sled','Sort the three items: something to wear, something to eat, and something to read.',
 ()=>({i:0}),s=>[`Parcel ${s.i+1}/3: ${['🧣 Scarf','🍪 Cookie','📖 Storybook'][s.i]}`,controls(cmd('wear','Wear'),cmd('eat','Eat'),cmd('read','Read'))],
 (s,m)=>{if(m!==['wear','eat','read'][s.i])return 'Think what you would do with it.';s.done=++s.i===3;});
const snakeInitial=()=>({body:[13,12],food:0,heading:'right',live:false});
const food=[14,15,9,10];
add('snake','Snowberry Snake','Eat four berries to reach length six. Use the arrows one step at a time, or turn on Live mode.',
 snakeInitial,s=>[`Length ${s.body.length}/6`,grid(6,Array.from({length:24},(_,i)=>i===s.body[0]?decor('●','accent'):s.body.includes(i)?decor('●','lit'):i===food[s.food]?decor('✿','berry'):decor('·','blank'))),arrows(),controls(cmd('live',s.live?'Pause live mode':'Play live'))],
 (s,m)=>{
  if(m==='live'){s.live=!s.live;return;}
  if(m==='tick'&&!s.live)return;
  if(m!=='tick'&&!Object.hasOwn(dirs,m))return;
  if(m!=='tick'&&s.live&&next(s.body[0],m,6,4)!==s.body[1]){s.heading=m;return;}
  if(!s.live)s.heading=m;
  const n=next(s.body[0],s.heading,6,4),grow=n===food[s.food];
  if(n<0||s.body.slice(0,grow?undefined:-1).includes(n)){Object.assign(s,snakeInitial());return 'Bump! Back to the start, no penalty.';}
  s.body.unshift(n);if(grow){s.food++;s.done=s.body.length===6;}else s.body.pop();
 });
add('pipes','Thaw the Pipe','Tap elbows to rotate them. Connect the inlet above the first pipe to the outlet beside the last.',
 ()=>({a:[2,0,3]}),s=>[
 'Inlet above the top-left pipe',
 grid(2,[tile(0,['┗','┏','┓','┛'][s.a[0]],s.a[0]===0?'lit':''),tile(1,['┗','┏','┓','┛'][s.a[1]],s.a[1]===2?'lit':''),decor('·','blank'),tile(2,['┗','┏','┓','┛'][s.a[2]],s.a[2]===0?'lit':'')]),
 'Outlet to the right of the bottom pipe'
 ],(s,m)=>{const i=numbered(m,3);if(i<0)return;s.a[i]=(s.a[i]+1)%4;s.done=equal(s.a,[0,2,0]);});

// Glacierworks
const ice={rocks:[3,9],start:0,end:10};
add('ice','Ice-Cube Courier','Slide straight until you hit a wall or a rock. Stop on the star.',
 ()=>({here:ice.start}),s=>[grid(4,Array.from({length:12},(_,i)=>decor(i===s.here?'◆':i===ice.end?'✦':ice.rocks.includes(i)?'▧':'·',i===s.here?'accent':i===ice.end?'lit':'blank'))),arrows()],
 (s,m)=>{if(!Object.hasOwn(dirs,m))return;let p=s.here,n;while((n=next(p,m,4,3))>=0&&!ice.rocks.includes(n))p=n;s.here=p;s.done=p===ice.end;});
add('pairs','Mittens in Pairs','Turn over two tiles at a time to find the three matching pairs.',
 ()=>({open:[],paired:[]}),s=>[grid(3,['🧤','🧣','🧦','🧦','🧤','🧣'].map((x,i)=>s.paired.includes(i)?decor(x,'lit'):tile(i,s.open.includes(i)?x:'?',s.open.includes(i)?'accent':'')))],
 (s,m)=>{const i=numbered(m,6),pairs=[0,1,2,2,0,1];if(i<0||s.paired.includes(i))return;if(s.open.length===2)s.open=[];if(s.open.includes(i))return;s.open.push(i);if(s.open.length===2){if(pairs[s.open[0]]===pairs[i]){s.paired.push(...s.open);s.open=[];s.done=s.paired.length===6;}else return 'Not a pair. Tap another tile to try again.';}});
add('gears','Lift Gearbox','Turn the two linked gears until both pointers match the sign: ↑ ↑.',
 ()=>({a:[0,2]}),s=>[controls(...s.a.map((x,i)=>tile(i,['→','↓','←','↑'][x],x===3?'lit':'')))],
 (s,m)=>{const i=numbered(m,2);if(i<0)return;s.a[i]=(s.a[i]+1)%4;s.a[1-i]=(s.a[1-i]+2)%4;s.done=equal(s.a,[3,3]);});
add('fishing','Fish for the Key','Lower the hook one marker at a time. Reel it in when it reaches the key.',
 ()=>({depth:0}),s=>[grid(1,['Surface','Bubbles','Brass key','Riverbed'].map((x,i)=>decor((s.depth===i?'🪝 ':'')+x,s.depth===i?'accent':''))),controls(cmd('lower','Lower'),cmd('reel','Reel in'))],
 (s,m)=>{if(m==='lower')s.depth=Math.min(s.depth+1,3);else if(m==='reel'){s.done=s.depth===2;s.depth=0;if(!s.done)return 'Nothing on the hook. Try the brass-key marker.';}});
add('scale','Balance the Lift','Choose two weights that add to 7. Tap again to remove a weight.',
 ()=>({pick:[]}),s=>[`On the scale: ${s.pick.reduce((a,b)=>a+b,0)}/7`,controls(...[2,3,5,6].map(n=>cmd(String(n),n,s.pick.includes(n)?'lit':'',s.pick.includes(n))))],
 (s,m)=>{const n=+m;if(![2,3,5,6].includes(n))return;if(s.pick.includes(n))s.pick=s.pick.filter(x=>x!==n);else if(s.pick.length<2)s.pick.push(n);s.done=s.pick.length===2&&s.pick[0]+s.pick[1]===7;if(!s.done&&s.pick.length===2)return 'Try a different pair.';});
add('towers','Move the Ice Rings','Move both rings to the star peg. Tap a source peg, then a destination. Small can sit on large, never the other way around.',
 ()=>({p:[[2,1],[],[]],from:null}),s=>[grid(3,s.p.map((p,i)=>tile(i,(p.map(n=>n===2?'▰':'▪').join(' ')||'·')+(i===2?' ✦':''),s.from===i?'accent':'',s.from===i)))],
 (s,m)=>{const i=numbered(m,3);if(i<0)return;if(s.from===null){if(s.p[i].length)s.from=i;return;}const from=s.from;s.from=null;if(from===i)return;const n=s.p[from].at(-1);if(s.p[i].length&&s.p[i].at(-1)<n)return 'Try the empty peg first.';s.p[from].pop();s.p[i].push(n);s.done=s.p[2].length===2;});

// Emberglass Caves
add('spot','The Odd Gem','Tap the one gem with a different shape.',
 ()=>({}),()=>[grid(3,['◆','◆','◆','◆','◇','◆','◆','◆','◆'].map((x,i)=>tile(i,x)))],
 (s,m)=>{s.done=m==='4';if(!s.done)return 'Look for the unfilled gem.';});
add('beam','Catch the Sunbeam','Tilt the mirror until its beam points up to the lantern.',
 ()=>({tilt:1}),s=>[grid(3,['·','🏮','·','☀',['↗','↓','→','↑'][s.tilt],'·'].map((x,i)=>i===4?tile(i,x,'accent'):decor(x,i===1?'lit':'blank'))),controls(cmd('left','Tilt left'),cmd('right','Tilt right'))],
 (s,m)=>{if(m==='left')s.tilt=(s.tilt+3)%4;else if(m==='right'||m==='4')s.tilt=(s.tilt+1)%4;s.done=s.tilt===3;});
add('catch','Catch the Embers','Move the basket under each glowing ember and catch it. The ember waits for you.',
 ()=>({i:0,basket:1}),s=>[`Caught ${s.i}/3`,grid(3,[0,1,2].map(x=>decor(x===[0,2,1][s.i]?'✹':'·',x===[0,2,1][s.i]?'berry':'blank')).concat([0,1,2].map(x=>decor(x===s.basket?'▰':'·',x===s.basket?'lit':'blank')))),controls(cmd('left','Left'),cmd('catch','Catch'),cmd('right','Right'))],
 (s,m)=>{if(m==='left')s.basket=Math.max(0,s.basket-1);if(m==='right')s.basket=Math.min(2,s.basket+1);if(m==='catch'){if(s.basket!==[0,2,1][s.i])return 'Move directly under the ember.';s.done=++s.i===3;}});
add('coords','A Treasure Map','The map says B2. Tap the square where row B and column 2 meet.',
 ()=>({}),()=>[grid(4,[decor(''),decor('1'),decor('2'),decor('3'),...['A','B','C'].flatMap((r,i)=>[decor(r),...[1,2,3].map((n,j)=>tile(i*3+j,r+n))])])],
 (s,m)=>{s.done=m==='4';if(!s.done)return 'Find row B first, then column 2.';});
add('rps','The Fire Sprite’s Challenge','Beat the sprite twice. Rock beats scissors, paper beats rock, scissors beats paper.',
 ()=>({i:0}),s=>[`Round ${s.i+1}/2 · Sprite plays ${['Rock','Paper'][s.i]}.`,controls(cmd('rock','Rock'),cmd('paper','Paper'),cmd('scissors','Scissors'))],
 (s,m)=>{if(m!==['paper','scissors'][s.i])return 'Pick the shape that beats the sprite’s move.';s.done=++s.i===2;});
add('reflectors','Align the Crystals','Tap the outer crystals to swap them. Put the blue diamond on the left and the gold star on the right.',
 ()=>({a:['✦','☾','◆'],from:null}),s=>[grid(3,s.a.map((x,i)=>tile(i,x,s.from===i?'accent':x==='◆'?'blue':x==='✦'?'berry':'',s.from===i)))],
 (s,m)=>{const i=numbered(m,3);if(i<0)return;if(s.from===null){s.from=i;return;}flip(s.a,s.from,i);s.from=null;s.done=equal(s.a,['◆','☾','✦']);});

// The Aurora Reach
const toggles=(a,i)=>[i,...Object.keys(dirs).map(d=>next(i,d,3,2)).filter(j=>j>=0)].forEach(j=>{a[j]=!a[j];});
add('lights','Aurora Lights','Light all six stars. Each tap flips one star and its neighbors. Hint: try a dark corner.',
 ()=>({a:[false,false,true,false,true,true]}),s=>[grid(3,s.a.map((x,i)=>tile(i,x?'✦':'·',x?'lit':'blank',x)))],
 (s,m)=>{const i=numbered(m,6);if(i<0)return;toggles(s.a,i);s.done=s.a.every(Boolean);});
add('hop','Cloud Hop','Hop along neighboring clouds and visit every cloud once. Finish on the star.',
 ()=>({at:0,used:[0]}),s=>[grid(3,Array.from({length:6},(_,i)=>i===s.at?decor('●','accent'):s.used.includes(i)?decor('○','blank'):tile(i,i===5?'✦':'☁',i===5?'lit':'')))],
 (s,m)=>{const i=numbered(m,6);if(i<0||s.used.includes(i)||!adjacent(s.at,i,3,2))return 'Hop to an unused cloud beside you.';if(i===5&&s.used.length!==5)return 'Visit the other clouds before the star.';s.at=i;s.used.push(i);s.done=i===5;});
add('clock','Set the Moon Clock','Move the hand one hour at a time. Point it at 9.',
 ()=>({hour:6}),s=>[`The hand points to ${s.hour} o’clock.`,grid(3,[decor('·'),decor('12',s.hour===12?'accent':''),decor('·'),decor('9',s.hour===9?'accent':''),decor('☾'),decor('3',s.hour===3?'accent':''),decor('·'),decor('6',s.hour===6?'accent':''),decor('·')]),controls(cmd('left','Back an hour'),cmd('right','Forward an hour'))],
 (s,m)=>{if(m==='left')s.hour=(s.hour+10)%12+1;if(m==='right')s.hour=s.hour%12+1;s.done=s.hour===9;});
add('ensemble','Little Bell Duet','Play two notes to answer each call. The notes stay on screen.',
 ()=>({i:0,j:0}),s=>[`Call ${s.i+1}/2: ${['Low, High','High, Middle'][s.i]}`,`Notes answered: ${s.j}/2`,controls(cmd('low','Low'),cmd('middle','Middle'),cmd('high','High'))],
 (s,m)=>{if(m!==[['low','high'],['high','middle']][s.i][s.j]){s.j=0;return 'Listen again, then try the call from the start.';}if(++s.j===2){s.j=0;s.done=++s.i===2;}});
add('word','A Word in the Stars','Tap the letters to spell MISO.',
 ()=>({i:0}),s=>[`Your word: ${'MISO'.slice(0,s.i)}`,controls(...['S','O','M','I'].map(x=>cmd(x,x)))],
 (s,m)=>{if(m!=='MISO'[s.i])return 'Look for the next letter in MISO.';s.done=++s.i===4;});
add('shapes','Build a Constellation','Pick a shape, then tap its matching outline. Fill all three.',
 ()=>({choice:null,filled:[]}),s=>[controls(...['▲','●','◆'].map((x,i)=>s.filled.includes(i)?decor(x,'blank'):cmd('p'+i,x,s.choice===i?'accent':''))),controls(...[2,0,1].map((i,j)=>s.filled.includes(i)?decor(['▲','●','◆'][i],'lit'):cmd('t'+j,['△','○','◇'][i])))],
 (s,m)=>{if(/^p[0-2]$/.test(m)){const i=+m[1];if(!s.filled.includes(i))s.choice=i;return;}if(!/^t[0-2]$/.test(m)||s.choice===null)return 'Pick a solid shape first.';if(s.choice!==[2,0,1][+m[1]])return 'Try the outline with the same shape.';s.filled.push(s.choice);s.choice=null;s.done=s.filled.length===3;});

export function puzzlesFor(stage){return specs.slice(stage*2,stage*2+2);}
export function assessPuzzle(spec,moves){
 if(!Array.isArray(moves)||moves.length>4096||moves.some(m=>typeof m!=='string'))return {ok:false};
 const s=spec.init();for(const m of moves){if(s.done)break;spec.act(s,m);}
 return {ok:s.done===true};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const board=({width,cells})=>`<div class="au-mini-grid" style="--cells:${width}">${cells.map(({move,label,style,pressed})=>move===null?`<span class="au-mini-cell ${style}">${esc(label)}</span>`:`<button type="button" class="au-mini-cell ${style}" data-move="${esc(move)}"${pressed===null?'':` aria-pressed="${pressed}"`}>${esc(label)}</button>`).join('')}</div>`;
export function renderRunePuzzle(host,{spec,number,onSolved,onContinue,onLeave,onNote}){
 const section=document.createElement('section');
 section.className='au-puzzle au-mini';section.setAttribute('aria-label',spec.title);
 host.replaceChildren(section);host.hidden=false;host.classList.add('au-puzzle-curtain');
 let s=spec.init(),moves=[],feedback='',ticker;
 const stop=()=>{clearInterval(ticker);ticker=undefined;};
 const paint=(focus=null)=>{
  const scroll=host.scrollTop;
  section.innerHTML=`<div class="au-kicker">TRAIL CHALLENGE ${number} / 2</div><h3>${esc(spec.title)}</h3><p>${esc(spec.hint)}</p>`+
   (s.done?'':spec.view(s).map(r=>typeof r==='string'?'<div class="au-mini-text">'+esc(r)+'</div>':board(r)).join(''))+
   `<div class="au-puzzle-feedback" role="status">${s.done?'Gate open!':esc(feedback)}</div><div class="au-puzzle-actions">${s.done?'<button type="button" class="au-primary" data-puzzle="continue">Continue</button>':'<button type="button" data-puzzle="reset">Start over</button><button type="button" data-puzzle="leave">Back away</button>'}</div>`;
  host.scrollTop=scroll;
  if(focus){const matching=[...section.querySelectorAll('button')].find(x=>x.dataset.move===focus||x.dataset.puzzle===focus);(matching||section.querySelector('button'))?.focus({preventScroll:true});}
 };
 const move=(m,focus)=>{
  if(s.done)return;
  if(spec.id==='ensemble'&&['low','middle','high'].includes(m))onNote?.(m);
  moves.push(m);feedback=spec.act(s,m)||'';
  if(s.done){stop();onSolved(moves);paint('continue');return;}
  if(spec.id==='snake'&&s.live&&!ticker)ticker=setInterval(()=>{
   if(!section.isConnected){stop();return;}
   if(document.hidden||section.closest('[hidden]'))return;
   move('tick',document.activeElement?.dataset.move||null);
  },750);
  else if(!s.live)stop();
  paint(focus);
 };
 section.addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(!b)return;
  if(b.dataset.move!==undefined){move(b.dataset.move,b.dataset.move);return;}
  if(b.dataset.puzzle==='reset'){stop();s=spec.init();moves=[];feedback='';paint('reset');}
  else if(b.dataset.puzzle==='continue'){stop();onContinue();}
  else if(b.dataset.puzzle==='leave'){stop();onLeave();}
 });
 section.addEventListener('keydown',ev=>{
  if(!['snake','ice'].includes(spec.id)||ev.repeat||ev.ctrlKey||ev.altKey||ev.metaKey||!ev.key.startsWith('Arrow'))return;
  const key=ev.key.slice(5).toLowerCase();if(!Object.hasOwn(dirs,key))return;
  ev.preventDefault();move(key,key);
 });
 paint();section.querySelector('button')?.focus({preventScroll:true});
}
