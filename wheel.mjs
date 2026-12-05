import {cards,fresh,restore,spin,again,keep,resetRun,landing,offeredCards} from './model.mjs';
const $=id=>document.getElementById(id),key='kyouko-virtual-wheel-v1';
let state=fresh(),busy=false,rotation=0,spinTimer=null,runToken=0;
try{state=restore(JSON.parse(localStorage.getItem(key)));}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify({saved:state.saved,jackpot:state.jackpot}));}catch{$('saved').textContent='Browser storage is unavailable; keep this tab open to retain keepsakes.';}}
const offered=()=>offeredCards(state);
function art(c){const img=document.createElement('img');img.src=`assets/${c.id}.svg`;img.alt=`Illustration of a ${c.name} ${c.value} virtual badge, no redeemable value`;img.width=600;img.height=350;return img;}
function card(c,slot=false){const e=document.createElement('article');e.className='card';e.append(art(c));if(slot){const blank=document.createElement('p');blank.className='blank-slot';blank.textContent=`${c.name} ${c.value} · Collected`;e.append(blank);}return e;}
function clearPrize(){document.querySelectorAll('.win-confetti').forEach(e=>e.remove());$('prize-dialog').classList.remove('jackpot-win');if($('prize-dialog').open)$('prize-dialog').close();$('prize-art').replaceChildren();$('code-slots').replaceChildren();}
function resetRound(){document.querySelector('.wheel-wrap').classList.remove('spinning-stage');clearTimeout(spinTimer);runToken++;busy=false;rotation=0;$('disc').style.transition='none';$('disc').style.transform='rotate(0deg)';void $('disc').offsetWidth;$('disc').style.transition='';delete $('disc').dataset.slice;delete $('disc').dataset.result;document.querySelector('input[value=red]').checked=true;state=resetRun(state);clearPrize();$('status').textContent='Pick your colour to begin.';render();}
function render(){
 $('streak').textContent=`${state.level} / 4 consecutive wins`;

 $('spin').disabled=busy||state.decision;$('colours').disabled=busy||state.decision;
 $('resume-offer').hidden=!state.decision;
 $('saved').textContent=`${state.saved.length} / 3 unique badges kept. Replays never remove or duplicate them.`;
 $('vault-link').hidden=!state.jackpot;
}
function displayPrize(){
 $('prize-title').textContent='YOU WON!';
 $('prize-subtitle').textContent=state.level===4?'Jackpot! All three badges!':state.level===1?'Moonlight badge!':(state.level===2?'Starlight badge!':'Aurora badge!');
 $('prize-art').replaceChildren(...offered().map(art));$('prize-art').classList.toggle('jackpot-art',state.level===4);
 $('code-slots').replaceChildren();$('keep').hidden=false;$('bet').hidden=state.level===4;$('bet').disabled=state.level===4;$('done').hidden=true;$('dialog-vault').hidden=true;
 $('offer-rule').hidden=false;$('offer-rule').textContent=state.level===4?'Only Keep saves the jackpot bundle.':'Only Keep saves this offer. Bet gives it up.';
 $('prize-help').textContent=state.level===4?'Keep your jackpot in the badge collection.':"if you keep betting you'll win more";
 if(!$('prize-dialog').open)$('prize-dialog').showModal();$('keep').focus();
}
function closeWheel(){$('prize-vault-dialog').close();resetRound();if($('wheel-dialog').open)$('wheel-dialog').close();}
window.closePracticeWheel=closeWheel;
async function openWheel(){if(!(await fetch(apiPath('/api/day/5'),{cache:'no-store'})).ok)return;resetRound();$('day-dialog').close();$('prize-vault-dialog').close();if(!$('wheel-dialog').open)$('wheel-dialog').showModal();document.querySelector('input[name=colour]:checked').focus();}
window.openPracticeWheel=openWheel;
async function openVault(){if(!state.jackpot||!$('wheel-dialog').open||!(await fetch(apiPath('/api/day/5'),{cache:'no-store'})).ok)return;closeWheel();$('day-dialog').close();$('prize-vault-cards').replaceChildren();$('prize-vault-message').textContent=state.jackpot?'Your kept badges, all in one little place. These badges have no redeemable value.':'Keep the jackpot in Day 5 to open your badge collection. Earlier kept badges stay saved.';if(state.jackpot)cards.filter(c=>state.saved.includes(c.id)).forEach(c=>$('prize-vault-cards').append(card(c,true)));$('prize-vault-dialog').showModal();}
$('vault-link').onclick=$('dialog-vault').onclick=openVault;
$('done').onclick=openWheel;
$('close-wheel').onclick=()=>{closeWheel();document.querySelector('#doors button:nth-child(5)')?.focus();};
$('wheel-dialog').addEventListener('cancel',e=>{e.preventDefault();$('close-wheel').click();});
$('wheel-dialog').addEventListener('close',()=>resetRound());
$('close-prize-vault').onclick=openWheel;
$('prize-vault-dialog').addEventListener('cancel',e=>{e.preventDefault();openWheel();});
$('back-day5').onclick=()=>{$('prize-vault-dialog').close();window.openDoor(5);};
$('spin').onclick=()=>{if(busy||state.decision)return;busy=true;const token=runToken,choice=document.querySelector('input[name=colour]:checked').value;
 const random=()=>crypto.getRandomValues(new Uint32Array(1))[0];
 const result=random()%2?'red':'black';
 let r;do{r=random();}while(r>=4294967292);
 const finish=landing(result,r%18,rotation);rotation=finish.rotation;
 $('disc').style.transform=`rotate(${rotation}deg)`;$('disc').dataset.slice=finish.index;$('disc').dataset.result=result;
 $('status').textContent='Spinning your wheel…';document.querySelector('.wheel-wrap').classList.add('spinning-stage');render();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 spinTimer=setTimeout(()=>{if(token!==runToken)return;document.querySelector('.wheel-wrap').classList.remove('spinning-stage');state=spin(state,choice,result);busy=false;$('status').textContent=`${result.toUpperCase()} · slice ${finish.index+1}. `+(state.decision?'You guessed correctly!':'This run resets. Your kept badges are safe. Try again!');render();if(state.decision){displayPrize();celebrate();}},reduced?0:1450);
};
$('bet').onclick=()=>{if(!state.decision||state.level>=4)return;state=again(state);clearPrize();$('status').textContent='Choose red or black. Your previously kept badges stay safe.';render();document.querySelector('input[name=colour]:checked').focus();};
$('keep').onclick=()=>{if(!state.decision)return;const rewards=offered(),jackpot=state.level===4;state=keep(state);render();persist();$('offer-rule').hidden=true;$('prize-title').textContent='KEPT!';$('prize-subtitle').textContent=jackpot?'Your jackpot is in the badge collection.':'Your badge is saved.';$('code-slots').replaceChildren(...rewards.map(c=>{const p=document.createElement('p');p.className='blank-slot';p.textContent=`${c.name} ${c.value} · Collected`;return p;}));$('keep').hidden=true;$('bet').hidden=true;$('done').hidden=false;$('dialog-vault').hidden=!jackpot;$('prize-help').textContent='Your kept badges stay saved and cannot be collected twice.';$('done').focus();};
$('resume-offer').onclick=displayPrize;
function closePrize(){state=resetRun(state);clearPrize();render();$('status').textContent='Ready for a fresh run. Kept cards are safe.';$('spin').focus();}
$('close-prize').onclick=closePrize;
$('prize-dialog').addEventListener('cancel',e=>{e.preventDefault();closePrize();});
$('prize-dialog').addEventListener('click',e=>{if(e.target!==$('prize-dialog'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePrize();});
render();

function celebrate(){
 document.querySelectorAll('.win-confetti').forEach(e=>e.remove());
 const dialog=$('prize-dialog');dialog.classList.toggle('jackpot-win',state.level===4);
 $('win-announcement').textContent=state.level===4?'Jackpot! You guessed correctly!':'You guessed correctly!';
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const layer=document.createElement('div');layer.className='win-confetti';layer.setAttribute('aria-hidden','true');
 for(let i=0;i<(state.level===4?48:24);i++){const piece=document.createElement('i');piece.style.cssText=`--x:${(i*37)%100}%;--y:${8+(i*13)%32}vh;--delay:0ms;--turn:${i%2?360:-300}deg;--tint:${['#e4bfff','#f7d58a','#b3cce9'][i%3]}`;layer.append(piece);}
 dialog.append(layer);setTimeout(()=>layer.remove(),4200);
}
