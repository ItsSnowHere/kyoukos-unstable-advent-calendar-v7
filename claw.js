const plushPrizes=[{id:'cat',name:'Snowball Kitty',icon:'🐱',chance:40},{id:'fox',name:'Frosty Fox',icon:'🦊',chance:30},{id:'tiger',name:'Cuddle Tiger',icon:'🐯',chance:15},{id:'cheetah',name:'Snow-spotted Cheetah',icon:'🐆',chance:10},{id:'dog',name:'Chornobyl Dog',icon:'🐶',chance:5}];
function choosePlush(ticket){if(!Number.isInteger(ticket)||ticket<0||ticket>=100)throw new RangeError('Invalid ticket');let end=0;return plushPrizes.find(p=>ticket<(end+=p.chance));}
function drawPlush(){const values=new Uint32Array(1);do{crypto.getRandomValues(values);}while(values[0]>=4294967200);return choosePlush(values[0]%100);}
function renderClaw(){
 const root=document.createElement('section');root.className='claw-game';
 root.innerHTML=`<p class="claw-intro">A pocketful of Christmas cuddles, just for you ♡</p><div class="claw-machine"><div class="claw-marquee">MASA’S CUDDLE CLUB <span>COLLECT A LITTLE FRIEND</span></div><div class="claw-glass"><div class="claw-stars">✦ · ❄ · ✧ · ❄ · ✦</div><div class="claw-carriage"><div class="claw-cable"></div><div class="claw-grabber">⋔</div><span class="claw-caught"></span></div><div class="plush-pile"></div></div><div class="claw-console"><label>Move the claw <input aria-label="Claw position" type="range" min="12" max="88" value="50"></label><button class="primary claw-drop">Grab a cuddle ♡</button></div><div class="claw-chute" aria-live="polite">Your little friend lands here</div></div><p class="claw-result" role="status">Move left or right, then drop the claw!</p><p class="claw-card-status">The Roblox gift card has already been claimed. Every plushie is still yours to collect! ♡</p><div class="claw-collection"></div><p class="claw-note">Every grab wins a plushie. Unlimited free plays. Each grab has a fresh 5% chance of a dog; moving the claw doesn’t change the odds. Your collection stays in this browser.</p>`;
 $('dialog-body').append(root);
 const q=s=>root.querySelector(s),slider=q('input'),drop=q('.claw-drop'),carriage=q('.claw-carriage'),caught=q('.claw-caught'),chute=q('.claw-chute'),result=q('.claw-result');
 let bag={};try{const data=JSON.parse(localStorage.getItem('kyouko-pages-plush-v1')||'{}');for(const p of plushPrizes){const count=data?.[p.id];bag[p.id]=Number.isSafeInteger(count)&&count>0?count:0;}}catch{}
 let busy=false,closed=false,timers=[];
 function collection(){q('.claw-collection').replaceChildren();for(const p of plushPrizes){const count=bag[p.id]||0;const item=document.createElement('div');item.className='plush-card '+(count?'owned':'');item.innerHTML=`<span>${p.icon}</span><strong>${p.name}</strong><small>${p.chance}% · ${count} collected</small>`;q('.claw-collection').append(item);}}
 plushPrizes.forEach((p,i)=>{const toy=document.createElement('span');toy.className='pile-toy';toy.textContent=p.icon;toy.style.cssText=`left:${8+i*18}%;bottom:${12+(i%2)*18}px;transform:rotate(${i%2?12:-9}deg)`;q('.plush-pile').append(toy);});
 slider.oninput=()=>carriage.style.left=slider.value+'%';
 const later=(fn,ms)=>timers.push(setTimeout(()=>{if(!closed&&root.isConnected)fn();},ms));
 function finish(){busy=false;drop.disabled=false;slider.disabled=false;root.classList.remove('claw-lifting','claw-descending');carriage.style.left=slider.value+'%';}
 drop.onclick=()=>{
  if(busy||closed)return;busy=true;drop.disabled=true;slider.disabled=true;
  let prize;try{prize=drawPlush();}catch{result.textContent='The machine needs a moment. Please try again.';finish();return;}
  bag[prize.id]=Math.min(Number.MAX_SAFE_INTEGER,(bag[prize.id]||0)+1);try{localStorage.setItem('kyouko-pages-plush-v1',JSON.stringify(bag));}catch{}
  result.textContent='The claw is on a cuddle mission…';chute.textContent='Special delivery incoming…';caught.textContent='';root.classList.add('claw-descending');
  later(()=>{caught.textContent=prize.icon;root.classList.remove('claw-descending');root.classList.add('claw-lifting');},850);
  later(()=>{carriage.style.left='82%';},1700);
  later(()=>{caught.textContent='';chute.replaceChildren();const toy=document.createElement('span');toy.className='won-plush';toy.textContent=prize.icon;chute.append(toy);result.textContent=`${prize.name}! ${prize.id==='dog'?'The rare 5% cuddle! ♡':'A new little friend for you, babe. ♡'}`;collection();finish();},2400);
 };
 $('day-dialog').addEventListener('close',()=>{closed=true;timers.forEach(clearTimeout);},{once:true});collection();
}
