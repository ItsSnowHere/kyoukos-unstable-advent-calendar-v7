export const STAGES=[{name:'The little workshop',weights:[1,2,3,4],arms:[1,1]},{name:'Snowy market',weights:[2,3,4,5,6,10],arms:[2,1]},{name:'Santa’s departure',weights:[1,2,3,4,6,7,9,13],arms:[3,2]}];
export function totals(s,p){return p.reduce((a,v,i)=>{if(v===1)a.left+=s.weights[i]*s.arms[0];else if(v===2)a.right+=s.weights[i]*s.arms[1];else a.basket++;return a;},{left:0,right:0,basket:0});}
export function solution(s){const target=s.weights.reduce((a,b)=>a+b,0)*s.arms[1]/(s.arms[0]+s.arms[1]);for(let m=1;m<(1<<s.weights.length)-1;m++){if(s.weights.reduce((a,w,i)=>a+(m>>i&1?w:0),0)===target)return s.weights.map((_,i)=>m>>i&1?1:2);}return null;}
export function balanced(s,p){const t=totals(s,p);return t.basket===0&&t.left===t.right;}
export function mountDay23(host){
 const root=document.createElement('section');root.className='d23-scales';root.setAttribute('aria-label','Miso’s Christmas Scales');host.replaceChildren(root);
 let stage=0,p=[],selected=null,finished=false,history=[],hint='';
 const labels=['Basket','Miso’s pan','Dog’s pan'],icons=['🎁','🧸','🔔','🍬','🎄','🧦','🌟','⛄'];
 function reset(){p=STAGES[stage].weights.map(()=>0);selected=null;finished=false;history=[];hint='';}
 function render(focus){
  const s=STAGES[stage],t=totals(s,p),angle=Math.max(-17,Math.min(17,(t.right-t.left)*1.8)),pivot=100*s.arms[0]/(s.arms[0]+s.arms[1]);
  const list=k=>p.map((v,i)=>v===k?'<button type="button" class="d23-gift" data-piece="'+i+'" aria-pressed="'+(selected===i)+'" aria-label="Gift '+(i+1)+', weight '+s.weights[i]+', in '+labels[v]+'"><span>'+icons[i]+'</span><b>'+s.weights[i]+'</b></button>':'').join('')||'<span class="d23-empty">Empty</span>';
  root.innerHTML='<header class="d23-head"><div><p>STAGE '+(stage+1)+' OF 3</p><h3>'+s.name+'</h3></div><span>⚖️</span></header><p>Balance every present. A longer arm multiplies its weight; both sides need the same pulling power!</p><div class="d23-visual" aria-label="Scale: Miso '+t.left+', Dog '+t.right+'"><div class="d23-beam" style="transform-origin:'+pivot+'% center;transform:rotate('+angle+'deg)"><span>🐆</span><span>🐕</span></div><div class="d23-stand" style="left:calc('+(15+pivot*.7)+'% - 17px)"></div></div><div class="d23-pans"><section><button class="d23-destination" data-pan="1">🐆 Miso ×'+s.arms[0]+' <b>'+t.left+'</b></button><div class="d23-gifts">'+list(1)+'</div></section><section><button class="d23-destination" data-pan="2">🐕 Dog ×'+s.arms[1]+' <b>'+t.right+'</b></button><div class="d23-gifts">'+list(2)+'</div></section></div><div class="d23-basket"><button class="d23-destination" data-pan="0">🧺 Basket <b>'+t.basket+' left</b></button><div class="d23-gifts">'+list(0)+'</div></div><p class="d23-feedback" role="status">'+(finished?(stage===2?'Santa’s sleigh is ready. Merry Christmas, sweetheart! ♡':'Perfect balance! Every gift is ready.'):hint||(selected!==null?'Gift '+s.weights[selected]+' selected. Choose where to put it.':t.left===t.right?'The beam is level.':'The '+(t.left>t.right?'Miso':'Dog')+' pan pulls harder.'))+'</p><div class="d23-actions">'+(finished?(stage===2?'<button data-action="replay">Play again</button>':'<button data-action="next">Next stage</button>'):'<button data-action="undo" '+(!history.length?'disabled':'')+'>Undo</button><button data-action="hint">Hint</button><button data-action="reset">Reset stage</button>')+'</div>';
  if(focus)root.querySelector(focus)?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.piece!==undefined&&!finished){selected=selected===+d.piece?null:+d.piece;hint='';render('[data-piece="'+d.piece+'"]');}
  else if(d.pan!==undefined&&!finished){if(selected===null){hint='Select a gift first.';render();return;}const i=selected;if(p[i]!==+d.pan){history.push([...p]);p[i]=+d.pan;}selected=null;hint='';finished=balanced(STAGES[stage],p);render(finished?'[data-action]':'[data-piece="'+i+'"]');}
  else if(d.action==='next'||d.action==='replay'||d.action==='reset'){if(d.action==='next')stage++;if(d.action==='replay')stage=0;reset();render();}
  else if(d.action==='undo'&&history.length){p=history.pop();selected=null;hint='';render();}
  else if(d.action==='hint'){const sol=solution(STAGES[stage]);selected=sol.findIndex((v,i)=>v!==p[i]);if(selected>=0){hint='Try putting weight '+STAGES[stage].weights[selected]+' on '+labels[sol[selected]]+'.';render('[data-piece="'+selected+'"]');}}
 });reset();render();
}
