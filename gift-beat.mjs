export const PRACTICE = { bpm: 96, offset: 0, url: "./gift-beat-practice.mp3?v=day14-2", credit: "Practice music · not the Day 2 song", bakedCues: true };
// Ado's track runs at 135 BPM. Chart every other beat to keep taps relaxed.
export const SONG = { bpm: 67.5, offset: .06, url: "./gift-beat-love-me-forever.mp3?v=day14-3",
  credit: "Love me forever! · Ado", bakedCues: false, guidedWindow: .30 };
export const SETS = [
  { title:"Ribbon warm-up", intro:"Listen to Miso, then tap it back.", phrases:[[0,2],[0,2]] },
  { title:"Wrap and repeat", intro:"Two quick stamps, then a breath.", phrases:[[0,1,3],[0,2,3]] },
  { title:"Midnight remix", intro:"Keep the beat through the last two gifts.", phrases:[[0,1,2],[0,1,2,3]] }
];
export const END_BEAT = 53;
export function makeChart(track=PRACTICE) {
  const pulse=60/track.bpm, cues=[], targets=[];
  SETS.forEach((set,stage)=>set.phrases.forEach((phrase,p)=>{
    const callBeat=4+stage*16+p*8;
    phrase.forEach(b=>{
      cues.push({time:track.offset+(callBeat+b)*pulse,stage});
      targets.push({time:track.offset+(callBeat+4+b)*pulse,stage});
    });
  }));
  return {pulse,cues,targets,end:track.offset+END_BEAT*pulse,guidedWindow:track.guidedWindow??.25};
}
export function freshScore(chart,assist=false){
  const windowSize=Math.min(chart.pulse * (assist ? .45 : .23), assist ? chart.guidedWindow : .112);
  return {chart,windowSize,perfectSize:windowSize*.51,next:0,perfect:0,good:0,missed:0,streak:0,bestStreak:0};
}
export function expire(score,time){
  let expired=0;
  while(score.next<score.chart.targets.length&&time-score.chart.targets[score.next].time>score.windowSize){
    score.next++;score.missed++;score.streak=0;expired++;
  }
  return expired;
}
export function tapAt(score,time){
  expire(score,time);
  const target=score.chart.targets[score.next];
  if(!target||Math.abs(time-target.time)>score.windowSize)return "off";
  score.next++;score.streak++;
  score.bestStreak=Math.max(score.bestStreak,score.streak);
  if(Math.abs(time-target.time)<=score.perfectSize){score.perfect++;return "perfect";}
  score.good++;return "good";
}
export function getPhrase(beat){
  if(beat<4)return {stage:0,mode:"ready",remaining:Math.max(1,Math.ceil(4-beat))};
  const n=beat-4,stage=Math.min(SETS.length-1,Math.floor(n/16));
  return {stage,mode:n>=48?"outro":n%8<4?"listen":"tap"};
}
export function renderGiftBeat(host, track=SONG) {
  const doc=host.ownerDocument, modal=host.closest("dialog");
  const section=doc.createElement("section");
  section.className="giftbeat";section.setAttribute("aria-label","Miso’s Gift Beat");
  section.innerHTML=`
  <header class="gb-head"><p class="gb-kicker">MISO’S WRAPPING STATION</p><p class="gb-track"></p></header>
  <div class="gb-stage" data-character="idle">
    <svg class="gb-miso" viewBox="0 0 220 122" aria-hidden="true">
     <ellipse cx="113" cy="111" rx="66" ry="7" fill="#7c437048"/>
     <path d="M75 91Q45 84 54 62" fill="none" stroke="#dc9859" stroke-width="10" stroke-linecap="round"/>
     <path d="M73 105Q63 70 99 68h26q30 5 31 37z" fill="#eca35e"/>
     <circle cx="87" cy="34" r="15" fill="#eaa45f"/><circle cx="133" cy="34" r="15" fill="#eaa45f"/>
     <circle cx="87" cy="34" r="8" fill="#db788e"/><circle cx="133" cy="34" r="8" fill="#db788e"/>
     <ellipse cx="110" cy="60" rx="42" ry="34" fill="#ffcc84"/>
     <g fill="#85495d"><circle cx="84" cy="51" r="3"/><circle cx="94" cy="40" r="3"/><circle cx="125" cy="41" r="3"/><circle cx="137" cy="50" r="3"/><circle cx="83" cy="67" r="3"/><circle cx="136" cy="66" r="3"/></g>
     <ellipse cx="110" cy="73" rx="16" ry="13" fill="#ffebba"/>
     <g fill="#442339"><circle cx="96" cy="60" r="4"/><circle cx="124" cy="60" r="4"/><path d="M105 69h10l-5 5z"/></g>
     <path d="M79 84q31 14 63 0v10q-32 12-63 0z" fill="#a64270"/>
     <path d="M94 94v18l13-8v-9z" fill="#c85a8e"/>
     <rect x="149" y="88" width="32" height="22" rx="5" fill="#508079"/>
     <path d="M165 87v23m-17-12h34" stroke="#ffe2a0" stroke-width="4"/>
     <ellipse class="gb-paw" cx="150" cy="79" rx="13" ry="8" fill="#ffce88"/>
     <path class="gb-spark" d="M179 69l3 7 8 2-8 3-3 7-3-7-8-3 8-2z" fill="#fff5aa"/>
    </svg>
    <p class="gb-mode">Ready to wrap?</p>
    <p class="gb-instruction">Listen to Miso’s stamps, then tap back in the same rhythm.</p>
    <div class="gb-beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  </div>
  <div class="gb-score"><span>Perfect <b data-score="perfect">0</b></span><span>Good <b data-score="good">0</b></span><span>Missed <b data-score="missed">0</b></span></div>
  <p class="gb-feedback" role="status">Three rounds, one button.</p>
  <div class="gb-actions"><button type="button" class="gb-main">Start</button><button type="button" class="gb-stop" hidden>Stop</button></div>
  <label class="gb-assist"><input type="checkbox" checked> Beat guide and easier timing</label>
  <p class="gb-tip">When TAP NOW lights up, tap the picture or the Stamp button. Space works too.</p>`;
  host.append(section);
  const $=(s)=>section.querySelector(s), chart=makeChart(track);
  const fields={stage:$('.gb-stage'), mode:$('.gb-mode'), intro:$('.gb-instruction'), note:$('.gb-feedback'), start:$('.gb-main'),stop:$('.gb-stop'),assist:$('.gb-assist input')};
  $('.gb-track').textContent=track.credit;
  const beats=[...section.querySelectorAll('.gb-beats i')];
  let ctx, audio, score, anchor=0, frame=0, session=0, nextTone=0,nextAudioCue=0,cueIndex=0,hitUntil=0,feedbackUntil=0,running=false,done=false;
  const tones=new Set();
  const live=()=>section.isConnected&&(!modal||modal.open);
  const clock=()=>audio?audio.currentTime:Math.max(0,ctx.currentTime-anchor);
  const setText=(el,string)=>{if(el.textContent!==string)el.textContent=string;};
  function tone(at,freq,vol,shape="sine"){
    if(!ctx||ctx.state!=="running")return;
    const oscillator=ctx.createOscillator(), gain=ctx.createGain();
    oscillator.type=shape;oscillator.frequency.value=freq;oscillator.connect(gain);gain.connect(ctx.destination);
    const start=Math.max(ctx.currentTime,at);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(vol,start+.007);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.125);
    tones.add(oscillator);oscillator.onended=()=>{tones.delete(oscillator);oscillator.disconnect();gain.disconnect();};
    oscillator.start(start);oscillator.stop(start+.13);
  }
  function stopAudio(){audio?.pause();for(const osc of tones)try{osc.stop();}catch{}tones.clear();}
  function reset(message="Three rounds, one button."){
    session++;running=false;done=false;cancelAnimationFrame(frame);stopAudio();
    fields.assist.disabled=false;fields.stop.hidden=true;fields.start.disabled=false;
    setText(fields.start,"Start");setText(fields.mode,"Ready to wrap?");
    setText(fields.intro,"Listen to Miso’s stamps, then tap back in the same rhythm.");
    setText(fields.note,message);fields.stage.dataset.character="idle";fields.stage.dataset.phase="ready";
    beats.forEach(b=>b.removeAttribute("data-lit"));
  }
  function updateScore(){
    for(const k of ["perfect","good","missed"])setText($('[data-score="'+k+'"]'),String(score[k]));
  }
  function feedback(label,time){
    setText(fields.note,label);feedbackUntil=time+.47;
  }
  function finish(){
    stopAudio();running=false;done=true;
    fields.assist.disabled=false;fields.stop.hidden=true;
    const total=chart.targets.length, hits=score.good+score.perfect;
    setText(fields.mode,hits>=Math.ceil(total*.8)?"Superb!":hits>=Math.ceil(total*.5)?"Nice groove!":"First rehearsal done!");
    setText(fields.intro,hits+" / "+total+" stamps landed · Best streak "+score.bestStreak);
    setText(fields.note,"All wrapped up. Merry Christmas, sweetheart. ♡");
    setText(fields.start,"Play again");fields.stage.dataset.character="party";
  }
  function paint(time){
    const beat=(time-track.offset)/chart.pulse, {stage,mode,remaining}=getPhrase(beat);
    const set=SETS[stage], guide=fields.assist.checked, last=chart.cues[cueIndex-1];
    let portrait=time<hitUntil?"hit":last&&time-last.time<.18?"call":"idle";
    const next=chart.targets[score.next];
    const readyToTap=Boolean(guide&&next&&Math.abs(next.time-time)<=score.windowSize);
    if(readyToTap&&portrait==="idle")portrait="guide";
    fields.stage.dataset.character=portrait;
    fields.stage.dataset.phase=mode;
    setText(fields.mode,readyToTap?"TAP NOW!":mode==="ready"?"Ready… "+remaining:mode==="listen"?"Listen":mode==="tap"?"Your turn!":"Last gift wrapped!");
    setText(fields.intro,"Round "+(stage+1)+" of 3 · "+set.title);
    const light=((Math.floor(beat)%4)+4)%4;
    beats.forEach((b,i)=>b.toggleAttribute("data-lit",guide&&i===light));
    if(time>=feedbackUntil)setText(fields.note,mode==="ready"?"Count in with Miso.":mode==="listen"?set.intro:mode==="tap"?"Echo the rhythm.":"Nicely wrapped.");
  }
  function animate(){
    if(!running)return;
    if(!live()){reset();ctx?.close().catch(()=>{});return;}
    if(doc.hidden){reset("Paused when you left the page. Tap Start for a fresh round.");return;}
    const time=clock();
    if(time>=chart.end){
      expire(score,time);updateScore();finish();return;
    }
    if(!audio||(!audio.paused&&!audio.seeking&&audio.readyState>=2)){
      if(!audio){
        while(nextTone*chart.pulse<=time+.095){
          const t=nextTone*chart.pulse, beat=nextTone++;
          tone(anchor+t,beat%4===0?247:beat%2===0?185:330,beat%2===0?.08:.032,beat%2===0?"triangle":"sine");
          if(beat%2===0)tone(anchor+t,beat%4===0?494:370,.03);
        }
      }
      while(chart.cues[nextAudioCue]?.time<=time+.07){
        const cue=chart.cues[nextAudioCue++];
        if(!track.bakedCues&&ctx&&cue.time>=time-.10)tone(ctx.currentTime+(cue.time-time),784,.105,"triangle");
      }
    }
    while(chart.cues[cueIndex]?.time<=time)cueIndex++;
    if(expire(score,time)){updateScore();feedback("Miss",time);}
    paint(time);frame=requestAnimationFrame(animate);
  }
  async function begin(){
    if(running)return;
    const attempt=++session;fields.start.disabled=true;fields.stop.hidden=false;
    setText(fields.note,"Starting the music…");
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      try {ctx=ctx||(Context?new Context():null);} catch {}
      const resumed=ctx?.resume().catch(()=>{});
      if(track.url){
        audio=audio||new Audio(track.url);audio.preload="auto";audio.currentTime=0;
        await audio.play();
      }else {
        if(!ctx)throw Error("Audio is not supported");
        await resumed;
      }
      if(attempt!==session||!live()){stopAudio();return;}
      score=freshScore(chart,fields.assist.checked);updateScore();
      fields.assist.disabled=true;fields.start.disabled=false;
      nextTone=0;nextAudioCue=0;cueIndex=0;hitUntil=0;feedbackUntil=0;
      anchor=(ctx?.currentTime||0)+.12;done=false;running=true;setText(fields.start,"STAMP");
      fields.start.focus({preventScroll:true});frame=requestAnimationFrame(animate);
    }catch{if(attempt===session)reset("Couldn’t start audio. Tap Start to try again.");}
  }
  fields.start.addEventListener("pointerdown",e=>{
    if(running&&e.isPrimary&&e.button===0){e.preventDefault();strike();}
  });
  fields.start.addEventListener("click",e=>{if(!running)begin();else if(e.detail===0)strike();});
  fields.start.addEventListener("keydown",e=>{
    if(running&&e.code==="Space"){e.preventDefault();if(!e.repeat)strike();}
  });
  fields.stage.addEventListener("pointerdown",e=>{
    if(running&&e.isPrimary&&e.button===0)strike();
  });
  function strike(){
    if(!running)return;
    const time=clock(), next=chart.targets[score.next];
    const closeToTarget=next&&Math.abs(next.time-time)<=score.windowSize;
    if(!closeToTarget&&getPhrase((time-track.offset)/chart.pulse).mode!=="tap")return;
    const result=tapAt(score,time);
    updateScore();
    if(result==="perfect"||result==="good"){
      hitUntil=time+.21;tone(ctx?.currentTime||0,result==="perfect"?1120:942,.065,"triangle");
      feedback(result==="perfect"?"Perfect!":"Good!",time);
    }else feedback("Off beat",time);
  }
  fields.stop.onclick=()=>reset();
  modal?.addEventListener("close",()=>{reset();if(ctx&&ctx.state!=="closed")ctx.close().catch(()=>{});},{once:true});
}

