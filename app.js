const $=id=>document.getElementById(id);
const apiPath=path=>'https://kyoukos-unstable-christmas.devotednorth16.chatgpt.site'+path;
let currentSong=null;
function stopCurrentSong(){if(currentSong){currentSong.src='about:blank';currentSong=null;}}
let state,anchor,serverAt,refreshing=false;
let visited=[];
try {const saved=JSON.parse(localStorage.getItem('kyouko-visits-v1')||'[]');if(Array.isArray(saved))visited=[...new Set(saved.filter(d=>Number.isInteger(d)&&d>=1&&d<=25))];}catch{}
const pad=n=>String(n).padStart(2,'0');
const dateLabel=ms=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',day:'numeric',month:'long'}).format(ms);
function save(){try{localStorage.setItem('kyouko-visits-v1',JSON.stringify(visited));}catch{}}
function progress(){const valid=visited.filter(d=>state?.days[d-1].open);$('progress').value=valid.length;$('progress-label').textContent=`${valid.length} / 25`;$('vault-count').textContent=valid.length;updateCompanion();}
function render(){const fragment=document.createDocumentFragment();for(const {day,open} of state.days){const button=document.createElement('button');const seen=visited.includes(day)&&open;button.className=`door ${open?'open':''} ${seen?'visited':''} ${day===25?'finale':''}`;button.setAttribute('aria-label',`December ${day}: ${open?(seen?'visited':'available'):'locked'}`);button.innerHTML=`<span class="door-month">DECEMBER</span><span class="${open?'corner-star':'lock'}" aria-hidden="true">${open?'✦':''}</span><span class="door-decoration" aria-hidden="true">${["❄","♡","✧","❅","🎄"][ (day-1)%5 ]}</span><span class="day-number">${pad(day)}</span><span class="door-status">${seen?'VISITED':open?'OPEN DOOR':day===25?'THE FINALE':'LOCKED'}</span>`;button.onclick=()=>openDoor(day);fragment.append(button);}$('doors').replaceChildren(fragment);progress();const unlocked=state.days.filter(d=>d.open).length;const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',day:'2-digit'}).format(state.now);$('today-number').textContent=date;$('availability').textContent=unlocked?`${unlocked} ${unlocked===1?'door is':'doors are'} open.`:'The adventure begins soon.';$('calendar-status').textContent=unlocked?`${unlocked} of 25 doors available`:'Your first door opens December 1';}
async function load(){refreshing=true;try{const response=await fetch(apiPath('/api/calendar'),{cache:'no-store'});if(!response.ok)throw Error();state=await response.json();anchor=performance.now();serverAt=state.now;$('error').hidden=true;render();tick();}catch{$('error').hidden=false;$('calendar-status').textContent='The winter clock is offline.';$('availability').textContent='Reconnect to explore.';}finally{refreshing=false;}}
function tick(){if(!state)return;const now=serverAt+performance.now()-anchor;const remaining=state.next?Math.max(0,state.next-now):0;const seconds=Math.floor(remaining/1000);$('hours').textContent=pad(Math.floor(seconds/3600));$('minutes').textContent=pad(Math.floor(seconds/60)%60);$('seconds').textContent=pad(seconds%60);$('countdown-label').textContent=state.next?'NEXT DOOR OPENS IN':'ALL DOORS ARE OPEN';if(state.next&&remaining===0&&!refreshing)load();}
function showDialog(id){const dialog=$(id);if(!dialog.open)dialog.showModal();}
async function openDoor(day){stopCurrentSong();window.closePracticeWheel?.();$('day-dialog').classList.remove('letter-dialog');$('vault-dialog').close();$('dialog-kicker').textContent=`THE KYOUKO ARC · DECEMBER ${pad(day)}`;$('dialog-title').textContent='Opening your door…';$('dialog-body').replaceChildren();showDialog('day-dialog');try{const response=await fetch(apiPath(`/api/day/${day}`),{cache:'no-store'});const content=await response.json();if(!response.ok){$('dialog-title').textContent=response.status===403?'A little patience, honey.':'A small detour.';$('dialog-body').textContent=response.status===403?`This door opens at midnight on ${dateLabel(content.unlockAt)}, Amsterdam time. Past doors will always stay accessible.`:content.error;return;}$('dialog-title').textContent=day===7?'Miso’s Snow Match ♡':day===8?'Miso’s Midnight Lanterns ♡':day===9?'Miso’s Present Delivery ♡':day===10?'Miso’s Aurora Run ♡':day===11?'Miso’s Snowball Toss ♡':day===12?'Miso’s Missing Cookie ♡':day===13?'Miso’s Midnight Express ♡':day===14?'Miso’s Ice Post ♡':day===15?'Miso’s Christmas Remix ♡':day===16?'Miso’s Ribbon Rescue ♡':day===17?'Miso’s Snow Trails ♡':day===18?'Miso’s Cocoa Counter ♡':day===19?'Miso’s Patchwork Presents ♡':content.title;if(day===7){window.renderSnowMatch($('dialog-body'));}else if(day===8){window.renderMisoLanterns($('dialog-body'));}else if(day===9){window.renderPresentDelivery($('dialog-body'));}else if(day===10){const {renderAuroraRun}=await import('./aurora/game.mjs?v=sideways1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 10')return;renderAuroraRun($('dialog-body'));}else if(day===11){const {renderSnowballToss}=await import('./snowball-toss.mjs?v=day11-1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 11')return;renderSnowballToss($('dialog-body'));}else if(day===12){const {renderMissingCookie}=await import('./missing-cookie.mjs?v=day12-3');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 12')return;renderMissingCookie($('dialog-body'));}else if(day===13){const {renderMidnightExpress}=await import('./midnight-express.mjs?v=day13-2');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 13')return;renderMidnightExpress($('dialog-body'));}else if(day===14){const {renderIcePost}=await import('./ice-post.mjs?v=icepost-2');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 14')return;renderIcePost($('dialog-body'));}else if(day===15){const {renderGiftRemix}=await import('./gift-remix.mjs?v=day15-1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 15')return;renderGiftRemix($('dialog-body'));}else if(day===16){const {renderRibbonRescue}=await import('./ribbon-rescue.mjs?v=ribbons-1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 16')return;renderRibbonRescue($('dialog-body'));}else if(day===17){const {renderSnowTrails}=await import('./snow-trails.mjs?v=snowtrails-1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 17')return;renderSnowTrails($('dialog-body'));}else if(day===18){const {renderCocoaCounter}=await import('./cocoa-counter.mjs?v=cocoa-1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 18')return;renderCocoaCounter($('dialog-body'));}else if(day===19){const {mountPatchworkPresents}=await import('./patchwork-presents.mjs?v=patchwork-1');if(!$('day-dialog').open||$('dialog-kicker').textContent!=='THE KYOUKO ARC · DECEMBER 19')return;mountPatchworkPresents($('dialog-body'));}else if(day===5){window.openPracticeWheel();}else if(content.kind==='letter'){renderLoveLetter(content.body);}else if(content.kind==='claw'){renderClaw();}else if(content.kind==='song'){renderSong(content);}else{const body=document.createElement('p');body.textContent=content.body;$('dialog-body').append(body);}if(content.pending&&day!==7&&day!==8&&day!==9&&day!==10&&day!==11&&day!==12&&day!==13&&day!==14&&day!==15&&day!==16&&day!==17&&day!==18&&day!==19){const tag=document.createElement('span');tag.className='pending-label';tag.textContent='SURPRISE NOT ADDED YET';$('dialog-body').append(tag);}if(content.code){const code=document.createElement('code');code.className='gift-code';code.textContent=content.code;$('dialog-body').append(code);}if(content.url){try{const url=new URL(content.url);if(url.protocol==='https:'){const link=document.createElement('a');link.className='primary';link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open your gift';$('dialog-body').append(link);}}catch{}}if(day===4)renderHuntEntry(content);if(!visited.includes(day)){visited.push(day);save();}if(state)render();}catch{$('dialog-title').textContent='Connection interrupted';$('dialog-body').textContent='Close this window and try the door again. Your calendar isn’t going anywhere.';}}
$('vault-button').onclick=()=>{const list=$('vault-list');list.replaceChildren();const days=visited.filter(d=>state?.days[d-1].open).sort((a,b)=>a-b);if(!days.length){const p=document.createElement('p');p.textContent='Your vault is quiet for now. Visit an available door to start your collection.';list.append(p);}for(const day of days){const b=document.createElement('button');b.className='vault-row';b.textContent=`December ${pad(day)} · Revisit door`;b.onclick=()=>openDoor(day);list.append(b);}showDialog('vault-dialog');};
for(const dialog of document.querySelectorAll('dialog')){for(const button of dialog.querySelectorAll('.close,.close-bottom'))button.onclick=()=>dialog.close();dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});}
$('retry').onclick=load;document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});setInterval(tick,1000);setInterval(()=>{if(!refreshing)load();},60000);load();

// Decorative snowfall: no external images, and optional for motion sensitivity.
const snowLayer = $('snowfall');
for(let i=0;i<42;i++){
 const flake=document.createElement('span');
 flake.textContent=i%3===0?'❄':i%3===1?'❅':'•';
 flake.style.cssText=`--x:${(i*37.7)%100}%;--size:${10+(i*7)%17}px;--duration:${14+(i*3)%19}s;--delay:-${(i*11)%33}s;--drift:${(i%2?1:-1)*(20+i%60)}px;--opacity:${.2+(i%5)*.11}`;
 snowLayer.append(flake);
}
let snowOn=!matchMedia('(prefers-reduced-motion: reduce)').matches;
try{if(localStorage.getItem('kyouko-snow')==='off')snowOn=false;}catch{}
function updateSnow(){snowLayer.hidden=!snowOn;$('snow-toggle').textContent=`Snow: ${snowOn?'on':'off'}`;$('snow-toggle').setAttribute('aria-pressed',String(snowOn));}
$('snow-toggle').onclick=()=>{snowOn=!snowOn;try{localStorage.setItem('kyouko-snow',snowOn?'on':'off');}catch{}updateSnow();};updateSnow();

// A fresh peek on each activation, including keyboard Enter/Space.
let dogTimer, dogReplayTimer;
$('doghouse-button').onclick=()=>{
 const button=$('doghouse-button');
 clearTimeout(dogTimer);clearTimeout(dogReplayTimer);
 const peek=()=>{button.classList.add('peeking');button.setAttribute('aria-expanded','true');$('dog-announcement').textContent='Woof!';dogTimer=setTimeout(()=>{button.classList.remove('peeking');button.setAttribute('aria-expanded','false');$('dog-announcement').textContent='';},4200);};
 if(button.classList.contains('peeking')){button.classList.remove('peeking');button.setAttribute('aria-expanded','false');$('dog-announcement').textContent='';dogReplayTimer=setTimeout(peek,450);}else peek();
};

// Browser-local companion state never grants access to a locked gift.
let cheetah = {name:'Miso',cuddles:0};
try{const saved=JSON.parse(localStorage.getItem('kyouko-cheetah-v1')||'null');if(saved&&typeof saved.name==='string'&&saved.name.trim())cheetah.name=saved.name.trim().slice(0,24);if(Number.isSafeInteger(saved?.cuddles)&&saved.cuddles>=0)cheetah.cuddles=saved.cuddles;}catch{}
function saveCheetah(){try{localStorage.setItem('kyouko-cheetah-v1',JSON.stringify(cheetah));}catch{}}
function renderCheetah(){$('companion-name').textContent=cheetah.name;$('cheetah-affection').textContent=cheetah.cuddles?`${cheetah.cuddles} ${cheetah.cuddles===1?'cuddle':'cuddles'} collected ♡`:'Ready for cuddles ♡';$('rename-cheetah').textContent=cheetah.name==='Miso'?'Give me a name':'Change my name';}
function companionDoor(){if(!state)return null;return state.days.find(d=>d.open&&!visited.includes(d.day))||[...state.days].reverse().find(d=>d.open)||null;}
function updateCompanion(){const door=companionDoor();const unread=state?.days.filter(d=>d.open&&!visited.includes(d.day)).length||0;const guide=$('cheetah-guide');guide.disabled=!door;if(!state){$('cheetah-task').textContent='I’ll find your doors when we reconnect.';guide.textContent='Waiting for the calendar';return;}if(!door){$('cheetah-task').textContent='Our first door opens December 1. I’ll guard it until then, babe.';guide.textContent='Our adventure starts soon';return;}$('cheetah-task').textContent=unread?`${unread===1?'There’s 1 door':`There are ${unread} doors`} you haven’t visited yet. Let’s peek, honey!`:'All caught up, sweetheart. We can revisit your latest door anytime.';guide.textContent=unread?`Take me to door ${door.day}`:`Revisit door ${door.day}`;}
$('cheetah-guide').onclick=()=>{const door=companionDoor();if(door)openDoor(door.day);};
$('cheetah-vault').onclick=()=>$('vault-button').click();
let cuddleTimer;
$('pet-cheetah').onclick=()=>{cheetah.cuddles=Math.min(999999,cheetah.cuddles+1);saveCheetah();renderCheetah();const messages=['Prrrr… you’re my favourite, honey. ♡','Fast paws. Maximum cuddles. Zero bus accidents.','Masa sent me to look after you, babe. ♡','Chornobyl Dog and I are guarding the Christmas loot.','Snow on my paws, love in my little heart. ♡'];$('cheetah-speech').textContent=messages[(cheetah.cuddles-1)%messages.length];const portrait=$('pet-cheetah');portrait.classList.remove('cuddled');requestAnimationFrame(()=>requestAnimationFrame(()=>portrait.classList.add('cuddled')));clearTimeout(cuddleTimer);cuddleTimer=setTimeout(()=>portrait.classList.remove('cuddled'),1200);};
$('rename-cheetah').onclick=()=>{$('cheetah-name-form').hidden=false;$('cheetah-name-input').value=cheetah.name;$('cheetah-name-input').focus();};
$('cancel-cheetah-name').onclick=()=>{$('cheetah-name-form').hidden=true;$('rename-cheetah').focus();};
$('cheetah-name-form').onsubmit=event=>{event.preventDefault();const name=$('cheetah-name-input').value.trim();if(!name){$('cheetah-name-input').setCustomValidity('Give me a little name first.');$('cheetah-name-input').reportValidity();return;}cheetah.name=name.slice(0,24);saveCheetah();renderCheetah();$('cheetah-name-form').hidden=true;$('cheetah-speech').textContent=`${cheetah.name}! I love it, honey. ♡`;$('rename-cheetah').focus();};
$('cheetah-name-input').oninput=()=>$('cheetah-name-input').setCustomValidity('');
renderCheetah();updateCompanion();


function renderLoveLetter(message){
 $('day-dialog').classList.add('letter-dialog');
 const scene=document.createElement('div');scene.className='love-letter-scene';
 const envelope=document.createElement('button');envelope.type='button';envelope.className='love-envelope';envelope.setAttribute('aria-label','Open your letter from Masa');envelope.setAttribute('aria-expanded','false');
 envelope.innerHTML='<span class="envelope-back" aria-hidden="true"></span><span class="envelope-note" aria-hidden="true">for my baby girl ♡</span><span class="envelope-front" aria-hidden="true"></span><span class="envelope-flap" aria-hidden="true"></span><span class="envelope-seal" aria-hidden="true">♡</span><span class="envelope-caption">a little love, sealed just for you</span>';
 const paper=document.createElement('div');paper.className='love-paper';paper.hidden=true;paper.tabIndex=-1;paper.setAttribute('role','region');paper.setAttribute('aria-label','Letter from Masa');
 const ornament=document.createElement('span');ornament.className='paper-ornament';ornament.textContent='♡';ornament.setAttribute('aria-hidden','true');
 const text=document.createElement('p');text.textContent=message;
 paper.append(ornament,text);
 const hint=document.createElement('p');hint.className='letter-open-hint';hint.textContent='tap the heart to open ♡';
 const replay=document.createElement('button');replay.className='companion-secondary letter-replay';replay.textContent='Seal it with a kiss again';replay.hidden=true;
 envelope.onclick=()=>{scene.classList.add('unsealed');envelope.setAttribute('aria-expanded','true');paper.hidden=false;hint.hidden=true;replay.hidden=false;paper.focus({preventScroll:true});};
 replay.onclick=()=>{scene.classList.remove('unsealed');envelope.setAttribute('aria-expanded','false');paper.hidden=true;hint.hidden=false;replay.hidden=true;envelope.focus();};
 scene.append(envelope,hint,paper,replay);$('dialog-body').append(scene);
}


$('day-dialog').addEventListener('close',stopCurrentSong);
function renderSong(content){
 const player=document.createElement('section');player.className='song-player';player.setAttribute('aria-label','Song player');
 const title=document.createElement('h3');title.textContent=content.body;
 const subtitle=document.createElement('p');subtitle.textContent='a little song, just for you ♡';subtitle.className='song-subtitle';
 const frame=document.createElement('iframe');frame.title=content.body+' — music player';frame.style.cssText='width:100%;height:180px;border:0;border-radius:12px;background:#17171b';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.src=content.embedUrl||'https://suno.com/embed/b7a37584-4a81-475d-adad-12e43b8d49db';currentSong=frame;
 const status=document.createElement('p');status.className='song-status';status.setAttribute('role','status');status.textContent='Tap play in the player above, babe. ♡';
 const stop=document.createElement('button');stop.className='song-stop';stop.textContent='Stop';
 const source=frame.src;
 stop.onclick=()=>{frame.src='about:blank';stop.hidden=true;resume.hidden=false;status.textContent='Stopped. Ready from the beginning whenever you are. ♡';};
 const resume=document.createElement('button');resume.className='primary';resume.textContent='Load song again ♡';resume.hidden=true;resume.onclick=()=>{frame.src=source;resume.hidden=true;stop.hidden=false;status.textContent='Tap play in the player above, babe. ♡';};
 player.append(title,subtitle,frame,stop,resume,status);$('dialog-body').append(player);
}
