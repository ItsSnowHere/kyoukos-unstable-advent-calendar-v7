export const PLACES=[
 {id:'bakery',name:'Gingerbread bakery',icon:'🍪',x:19,y:21,star:'🍪',line:'Miso: The cookies need your magic!'},
 {id:'toys',name:'Elf toy factory',icon:'🧸',x:50,y:15,star:'🎁',line:'Chornobyl Dog: I definitely did not mix up the gifts.'},
 {id:'snowman',name:'Snowman park',icon:'⛄',x:81,y:21,star:'⛄',line:'Miso: Can you build three snowmen before the party?'},
 {id:'lights',name:'Aurora power house',icon:'🏮',x:19,y:67,star:'💡',line:'The tree lights are out. Turn the cables until they connect!'},
 {id:'letters',name:'Santa’s post office',icon:'✉️',x:50,y:79,star:'💌',line:'Decipher three little Christmas postcards.'},
 {id:'reindeer',name:'Reindeer meadow',icon:'🦌',x:81,y:67,star:'🦌',line:'The reindeer need snacks before their long trip.'}
];
export const COOKIES=[['♥','★','♥','★'],['★','❄','♥','❄','★'],['❄','♥','★','❄','★','♥']];
export const PARCELS=['🧸','📚','🎀','📚','🧸','🎀','🎀','🧸','📚','🎀','📚','🧸'];
export const WIRES=[
 {n:3,path:[0,1,4,5,8],start:[1,2,1,2,1]},
 {n:4,path:[0,4,5,6,10,9,13,14,15],start:[1,2,1,1,2,1,2,1,2]},
 {n:4,path:[0,1,2,6,5,9,10,14,15],start:[1,2,2,1,2,1,1,2,1]}
];
export const LETTERS=[['★','❄','♥','☾'],['☘','☾','✿','☀'],['★','◆','✦','☃']];
const ALPHABET=['★','❄','♥','☾','☘','✿','☀','◆','✦','☃'];
const STAMPS=['M','I','S','O','L','V','E','W','A','H'];
const ICONS={'★':'Star','❄':'Snowflake','♥':'Heart','☾':'Moon'};
const TOTAL=PLACES.length;
export function wireTarget(board){
 const n=board.n, result=Array(n*n).fill(0);
 const dir=(a,b)=>{if(b===a-n)return 1;if(b===a+1)return 2;if(b===a+n)return 4;if(b===a-1)return 8;throw Error('Non-adjacent path');};
 board.path.forEach((v,i)=>{result[v]=(i?dir(v,board.path[i-1]):8)|(i<board.path.length-1?dir(v,board.path[i+1]):2);});
 return result;
}
export function rotateWire(mask){return ((mask<<1)&15)|(mask>>3);}
export function correctWire(board,cells){return wireTarget(board).every((v,i)=>v===cells[i]);}
const button=(task,label,extra='')=>'<button type="button" data-task="'+task+'" '+extra+'>'+label+'</button>';
const row=(label,items)=>'<div class="eve-row" role="group" aria-label="'+label+'">'+items.join('')+'</div>';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const escape=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function mountChristmasEve(host){
 const root=document.createElement('section');root.className='eve-adventure';root.setAttribute('aria-label','Miso’s Christmas Eve Adventure');host.replaceChildren(root);
 const dialog=root.closest('dialog');
 const saveKey='kyouko-christmas-eve-v1'+(location.pathname.includes('/fresh-')?':fresh':'');
 let saved={};try{saved=JSON.parse(localStorage.getItem(saveKey)||'{}')||{};}catch{}
 const completed=new Set((saved.completed||[]).filter(v=>PLACES.some(p=>p.id===v))),sparkles=new Set((saved.sparkles||[]).filter(v=>Number.isInteger(v)&&v>=0&&v<8)),ornaments=new Set((saved.ornaments||[]).filter(v=>completed.has(v)));
 const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify({completed:[...completed],sparkles:[...sparkles],ornaments:[...ornaments]}));}catch{}};
 const STAR_POS=[[9,40],[37,32],[63,34],[91,41],[30,88],[70,92],[49,55],[8,89]];
 let scene='map',round=0,mode='intro',notice='',x=50,y=51,selected=null,items=[],score=0,wire=[],typed=[],cursor=0,raf=0,timeout=0,last=0;
 let gameTime=0,moving=0,nextPoint=50, targets=[], serial=0, travel=0;
 const stop=()=>{cancelAnimationFrame(raf);clearTimeout(timeout);raf=timeout=0;travel++;};
 function active(){return root.isConnected&&(!dialog||dialog.open);}
 function header(k,title,sub){
  return '<header class="eve-head"><div><p>'+k+'</p><h3>'+title+'</h3><span>'+sub+'</span></div><div class="eve-badge">✦ '+completed.size+'/'+TOTAL+'</div></header>';
 }
 function showMap(){
  stop();scene='map';mode='map';notice='';
  root.innerHTML=header('CHRISTMAS EVE · THE NORTH POLE','Miso & the missing Christmas magic','Visit the village and collect six magical decorations for the giant tree.')
   +'<div class="eve-inventory" aria-label="Decorations collected">'+PLACES.map(p=>'<span class="'+(completed.has(p.id)?'earned':'')+'" title="'+p.name+'">'+p.star+'</span>').join('')+'<span class="eve-extra">✨ '+sparkles.size+'/8</span></div>'
   +'<div class="eve-map" tabindex="0" role="group" aria-label="Christmas village, select a location to walk there"><div class="eve-aurora"></div><div class="eve-roads"></div><div class="eve-river"></div>'
   +[0,1,2,3,4,5,6,7,8,9,10,11].map((n)=>'<span class="eve-pine" aria-hidden="true" style="--x:'+([6,36,64,94,5,95,11,89,35,66,8,93][n])+'%;--y:'+([12,6,7,12,57,57,80,83,56,57,98,98][n])+'%;--sz:'+(20+n%3*5)+'px">🌲</span>').join('')
   +PLACES.map(p=>'<button class="eve-place '+(completed.has(p.id)?'done':'')+'" type="button" data-place="'+p.id+'" style="--x:'+p.x+'%;--y:'+p.y+'%" aria-label="'+p.name+(completed.has(p.id)?', completed':'')+'"><i>'+p.icon+'</i><span>'+p.name+'</span>'+(completed.has(p.id)?'<b>✓</b>':'<b>!</b>')+'</button>').join('')
   +STAR_POS.map(([sx,sy],j)=>sparkles.has(j)?'':'<button type="button" class="eve-map-spark" data-spark="'+j+'" style="--x:'+sx+'%;--y:'+sy+'%" aria-label="Collect sparkle '+(j+1)+'">✦</button>').join('')
   +'<button type="button" class="eve-tree-pin" data-task="tree" style="--x:50%;--y:43%" aria-label="Christmas tree">🎄</button><div class="eve-avatar" style="left:'+x+'%;top:'+y+'%" aria-hidden="true"><span>🐆</span><small>🐕</small></div></div>'
   +'<div class="eve-quest"><strong>'+ (completed.size===TOTAL?'Tree is ready!':'Make Christmas happen!')+'</strong><p role="status">'+(completed.size===TOTAL?'Bring the decorations to the central Christmas tree!':'Tap any building to walk over. Optional: collect the eight little sparkles for a bonus.')+'</p></div>'
   +row('Village actions',[button('tree',completed.size===TOTAL?'Decorate the giant tree':'Visit the tree',completed.size===TOTAL?'class="eve-bright"':'')]);
 }
 function travelTo(px,py,done){
  const token=++travel, avatar=root.querySelector('.eve-avatar');
  if(!avatar)return; x=px;y=py;avatar.style.left=px+'%';avatar.style.top=py+'%';
  avatar.classList.add('walking');clearTimeout(timeout);
  timeout=setTimeout(()=>{if(token===travel&&active()){avatar.classList.remove('walking');done?.();}},450);
 }
 function begin(id){
  stop();scene=id;round=0;score=0;mode='intro';notice='';
  const p=PLACES.find(v=>v.id===id);
  root.innerHTML=header('CHRISTMAS EVE · VILLAGE QUEST',p.name,p.line)+'<div class="eve-intro"><span>'+p.icon+'</span><h4>'+({bakery:'Cookie artist',toys:'Gift sorting frenzy',snowman:'Snowman builder',lights:'Fix the Christmas current',letters:'Secret messages',reindeer:'Snack time'}[id])+'</h4><p>'+({
   bakery:'Decorate three cookies to match the orders. Choose a topping, then tap cookie spots.',
   toys:'Sort twelve arriving parcels into their matching bins. Wrong parcels roll back to you.',
   snowman:'Drop moving snowballs onto the glowing center. Build three snowmen, one ball at a time.',
   lights:'Rotate the cable tiles to connect the glowing path from the left plug to the right plug.',
   letters:'Decode three little strings using the symbol key. No timer.',
   reindeer:'Tap the drifting treats before they vanish. Avoid frosty snowballs. Feed the herd three times.'
  }[id])+'</p></div>'+row('Quest choices',[button('start','Let’s go!','class="eve-bright"'),button('map','Back to village')]);
 }
 function finish(){
  stop();completed.add(scene);save();mode='clear';
  const p=PLACES.find(v=>v.id===scene);
  root.innerHTML=header('QUEST COMPLETE',p.name,'One piece of Christmas magic restored!')+'<div class="eve-clear"><span>'+p.star+'</span><h4>Decoration earned!</h4><p>'+completed.size+' of '+TOTAL+' collected. '+(completed.size===TOTAL?'The giant tree is waiting.':'Miso and Chornobyl Dog are so proud of you.')+'</p></div>'+row('Quest options',[button('map','Back to village','class="eve-bright"'),button('again','Replay quest')]);
 }
 function shell(title,detail,body){
  const p=PLACES.find(v=>v.id===scene);
  root.innerHTML=header(p.name.toUpperCase(),title,detail)+body+'<p class="eve-note" role="status">'+escape(notice)+'</p>'+row('Quest navigation',[button('map','Back to village')]);
 }
 function setupRound(){
  stop();mode='play';notice='';selected=null;score=0;typed=[];items=[];cursor=0;
  if(scene==='bakery'){items=Array(COOKIES[round].length).fill('');selected='♥';drawCookie();}
  else if(scene==='toys'){drawParcel();}
  else if(scene==='snowman'){items=[];gameTime=0;drawSnow();}
  else if(scene==='lights'){const board=WIRES[round];wire=wireTarget(board);board.path.forEach((v,k)=>{for(let j=0;j<board.start[k];j++)wire[v]=rotateWire(wire[v]);});drawWire();}
  else if(scene==='letters'){drawLetter();}
  else if(scene==='reindeer'){score=0;targets=[];serial=0;gameTime=0;drawMeadow();}
 }
 function nextRound(count){
  stop();if(round+1===count){finish();return;}mode='between';
  shell('Lovely work!','Round '+(round+1)+' of '+count+' complete.','<div class="eve-clear"><span>✨</span><h4>Ready for the next one?</h4></div>'+row('Round actions',[button('next','Next round','class="eve-bright"')]));
 }
 function drawCookie(){
  const target=COOKIES[round];
  shell('Cookie order '+(round+1)+' of 3','Copy the pattern, from left to right.',
   '<div class="eve-recipe" aria-label="Recipe">'+target.map(v=>'<span>'+v+'</span>').join('')+'</div><div class="eve-cookie" aria-label="Your cookie">'+items.map((v,j)=>button('cookie-slot',v||'·','data-i="'+j+'" aria-label="Cookie spot '+(j+1)+(v?', '+ICONS[v]:' empty')+'"')).join('')+'</div>'
   +row('Toppings',['♥','★','❄'].map(v=>button('topping',v,'data-v="'+v+'" aria-label="'+ICONS[v]+'" aria-pressed="'+(selected===v)+'"')))
   +row('Cookie actions',[button('cookie-check','Serve cookie','class="eve-bright"'),button('cookie-reset','Start over')]));
 }
 function drawParcel(){
  const current=PARCELS[score];
  shell('Gift '+(score+1)+' of '+PARCELS.length,'Tap the matching bin as the parcel rolls down.',
   '<div class="eve-belt"><span class="eve-parcel" aria-label="Parcel '+current+'">'+current+'</span><div></div></div>'
   +row('Sorting bins',['🧸','📚','🎀'].map(v=>button('sort',v+' '+({'🧸':'Toys','📚':'Books','🎀':'Ribbons'}[v]),'data-v="'+v+'"'))));
 }
 function drawSnow(){
  const count=3;const target=[50,47,53][round];const speed=[.002,.0028,.0034][round];nextPoint=50;moving=50;
  shell('Snowman '+(round+1)+' of 3','Drop three rolling snowballs inside the gold guide.',
    '<div class="eve-snowfield"><div class="eve-guide" style="left:'+target+'%"></div><div class="eve-stack" style="left:'+target+'%">'+items.map((_,j)=>'<i style="--j:'+j+';--s:'+(58-j*13)+'px"></i>').join('')+'</div><div class="eve-rolling" style="left:50%"></div></div>'+row('Snowman actions',[button('drop','Drop snowball','class="eve-bright"')])
    +'<div class="eve-mini-score">'+items.length+'/'+count+' balls stacked</div>');
  last=0;
  function tick(t){
   if(!active()||scene!=='snowman'||mode!=='play')return;
   if(!last)last=t;gameTime+=Math.min(50,t-last);last=t;
   moving=50+38*Math.sin(gameTime*speed);
   const dot=root.querySelector('.eve-rolling');if(dot)dot.style.left=moving+'%';raf=requestAnimationFrame(tick);
  }raf=requestAnimationFrame(tick);
 }
 function drawWire(){
  const board=WIRES[round];
  shell('Circuit '+(round+1)+' of 3','Rotate each wire. Follow the continuous route between the plugs.',
   '<div class="eve-circuit" style="--n:'+board.n+'">'+wire.map((mask,j)=>mask?button('wire','<i class="wire-core"></i>'+[1,2,4,8].filter(d=>mask&d).map(d=>'<i class="wire-arm arm-'+d+'"></i>').join(''),'data-i="'+j+'" aria-label="Rotate cable '+(j+1)+'"'): '<span class="wire-blank"></span>').join('')+'</div>'
   +row('Circuit actions',[button('wire-check','Switch on','class="eve-bright"'),button('wire-hint','Hint')]));
 }
 function drawLetter(){
  const keys=ALPHABET.filter(v=>LETTERS[round].includes(v)||v==='♥'||v==='☾');
  shell('Postcard '+(round+1)+' of 3','Use the symbol key and tap the matching letters.',
   '<div class="eve-recipe">'+LETTERS[round].map(v=>'<span>'+v+'</span>').join('')+'</div>'
   +'<div class="eve-key">'+keys.map(v=>'<span>'+v+' = '+STAMPS[ALPHABET.indexOf(v)]+'</span>').join('')+'</div>'
   +'<div class="eve-word">'+LETTERS[round].map((_,j)=>'<span>'+ (typed[j]||'·')+'</span>').join('')+'</div>'
   +row('Letter keys',keys.map(s=>STAMPS[ALPHABET.indexOf(s)]).map(v=>button('type',v,'data-v="'+v+'"')))
   +row('Postcard actions',[button('letter-check','Send postcard','class="eve-bright"'),button('erase','Erase last')]));
 }
 function drawMeadow(){
  const goal=[5,7,9][round]; const pace=[1120,920,760][round]; const life=[2600,2300,2100][round];
  shell('Snack rush '+(round+1)+' of 3','Tap carrots and apples. Leave the snowballs alone.',
   '<div class="eve-meadow"><div class="eve-reindeer" aria-hidden="true">🦌</div><div class="eve-meadow-targets"></div></div><div class="eve-mini-score" data-meadow-score>0/'+goal+' treats</div>');
  const area=root.querySelector('.eve-meadow-targets');last=0;
  function loop(t){
   if(!active()||scene!=='reindeer'||mode!=='play')return;
   if(!last)last=t;gameTime+=Math.min(100,t-last);last=t;
   if(serial===0||gameTime>=serial*pace){
    const j=serial++;const id=j;const bad=j%5===4;const b=document.createElement('button');b.type='button';b.className='eve-treat';b.dataset.task='treat';b.dataset.id=id;b.dataset.bad=bad?'yes':'no';b.style.left=(13+(j*27)%66)+'%';b.style.top=(12+(j*31)%65)+'%';b.textContent=bad?'❄️':j%2?'🍎':'🥕';b.setAttribute('aria-label',bad?'Snowball':j%2?'Apple':'Carrot');area.append(b);targets.push({id,node:b,expires:gameTime+life});
   }
   for(const a of targets)if(a.expires<gameTime)a.node.remove();targets=targets.filter(a=>a.node.isConnected);
   raf=requestAnimationFrame(loop);
  }raf=requestAnimationFrame(loop);
 }
 function tree(){
  stop();scene='tree';mode='tree';
  root.innerHTML=header('CHRISTMAS EVE · CENTRAL SQUARE','The giant Christmas tree',completed.size===TOTAL?'Hang all six decorations to turn on Christmas!':'The tree is waiting for its six magical decorations.')
   +'<div class="eve-finale-tree"><div class="eve-night-stars"></div><div class="eve-big-tree"><div class="eve-tree-tier one"></div><div class="eve-tree-tier two"></div><div class="eve-tree-tier three"></div><div class="eve-trunk"></div><span class="eve-top-star">'+(ornaments.size===TOTAL?'🌟':'☆')+'</span>'
   +PLACES.map((p,j)=>'<span class="eve-tree-orn" style="--x:'+([43,57,33,66,46,57][j])+'%;--y:'+([32,49,60,65,75,84][j])+'%">'+(ornaments.has(p.id)?p.star:'·')+'</span>').join('')+'</div><span class="eve-gifts">🎁 🐆 🐕 🎁</span></div>'
   +row('Hang decorations',PLACES.filter(p=>completed.has(p.id)&&!ornaments.has(p.id)).map(p=>button('hang',p.star,'data-v="'+p.id+'" aria-label="Hang '+p.name+' decoration"')))
   +'<p class="eve-note" role="status">'+ornaments.size+'/'+TOTAL+' hung'+(sparkles.size===8?' · Bonus stars complete!':'')+'</p>'+row('Tree actions',[...(ornaments.size===TOTAL?[button('celebrate','Light up Christmas!','class="eve-bright"')]:[]),button('map','Back to village')]);
 }
 function celebrate(){
  stop();mode='final';root.innerHTML=header('ALL CHRISTMAS MAGIC RESTORED','Merry Christmas, sweetheart! ♡','From Miso, Chornobyl Dog and the whole little village.')
   +'<div class="eve-party"><div class="eve-fireworks" aria-hidden="true">'+Array.from({length:28},(_,j)=>'<i style="--x:'+(j*37%100)+'%;--y:'+(j*53%88)+'%;--d:'+(j%8*.2)+'s">✦</i>').join('')+'</div><div class="eve-party-card"><span>🌟</span><div>🎄</div><p>🐆 ♥ 🐕</p><p>All six quests complete! '+sparkles.size+'/8 bonus sparkles.</p><strong>You made Christmas happen.</strong></div></div>'+row('Finale actions',[button('replay','Play adventure again','class="eve-bright"'),button('map','Explore the village')]);
 }
 root.addEventListener('keydown',e=>{
  if(scene!=='map'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
  travelTo(clamp(x+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0),5,95),clamp(y+(e.key==='ArrowDown'?6:e.key==='ArrowUp'?-6:0),5,95));
 });
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b){if(scene==='map'&&e.target.closest('.eve-map')){const r=root.querySelector('.eve-map').getBoundingClientRect();travelTo(clamp((e.clientX-r.left)/r.width*100,5,95),clamp((e.clientY-r.top)/r.height*100,5,95));}return;}
  if(b.dataset.place){const p=PLACES.find(v=>v.id===b.dataset.place);travelTo(p.x,p.y,()=>begin(p.id));return;}
  if(b.dataset.spark!==undefined){const j=+b.dataset.spark,[sx,sy]=STAR_POS[j];travelTo(sx,sy,()=>{sparkles.add(j);save();showMap();});return;}
  const a=b.dataset.task,j=+b.dataset.i,v=b.dataset.v;
  if(a==='map'){showMap();return;} if(a==='tree'){if(scene==='map')travelTo(50,43,tree);else tree();return;}
  if(a==='replay'){completed.clear();sparkles.clear();ornaments.clear();save();x=y=50;showMap();return;}
  if(a==='hang'){ornaments.add(v);save();tree();return;}if(a==='celebrate'&&ornaments.size===TOTAL){celebrate();return;}
  if(a==='start'||a==='again'){round=0;setupRound();return;}if(a==='next'){round++;setupRound();return;}
  if(mode!=='play')return;
  if(a==='topping'){selected=v;drawCookie();}else if(a==='cookie-slot'){items[j]=selected;drawCookie();}
  else if(a==='cookie-reset'){items.fill('');notice='';drawCookie();}
  else if(a==='cookie-check'){if(items.every((v,k)=>v===COOKIES[round][k]))nextRound(3);else{notice='Close! Compare the recipe and try again.';drawCookie();}}
  else if(a==='sort'){if(v===PARCELS[score]){score++;notice='Correct bin!';if(score===PARCELS.length)finish();else drawParcel();}else{notice='Oops, that gift goes in a different bin.';drawParcel();}}
  else if(a==='drop'){const safe=Math.abs(moving-[50,47,53][round])<=([15,12,10][round]);if(safe){items.push(1);notice='Perfect stack!';if(items.length===3){nextRound(3);return;}}else notice='Missed the center. Try again!';cancelAnimationFrame(raf);drawSnow();}
  else if(a==='wire'){wire[j]=rotateWire(wire[j]);drawWire();}
  else if(a==='wire-hint'){const answer=wireTarget(WIRES[round]);const j=wire.findIndex((v,i)=>v!==answer[i]);if(j>=0){wire[j]=answer[j];notice='Miso fixed one wire.';}drawWire();}
  else if(a==='wire-check'){if(correctWire(WIRES[round],wire))nextRound(3);else{notice='The circuit isn’t connected yet.';drawWire();}}
  else if(a==='type'){if(typed.length<LETTERS[round].length)typed.push(v);drawLetter();}
  else if(a==='erase'){typed.pop();drawLetter();}
  else if(a==='letter-check'){const expected=LETTERS[round].map(s=>STAMPS[ALPHABET.indexOf(s)]).join('');if(typed.join('')===expected)nextRound(3);else{notice='Some letters don’t match the key. Try again!';drawLetter();}}
  else if(a==='treat'){const t=targets.find(a=>a.id===+b.dataset.id);if(!t)return;t.node.remove();targets=targets.filter(a=>a!==t);if(b.dataset.bad==='yes'){score=Math.max(0,score-1);root.querySelector('.eve-note').textContent='Brrr! That was snow.';}else{score++;root.querySelector('.eve-note').textContent='Yummy!';}root.querySelector('[data-meadow-score]').textContent=score+'/'+[5,7,9][round]+' treats';if(score>=[5,7,9][round])nextRound(3);}
 });
 showMap();
}
