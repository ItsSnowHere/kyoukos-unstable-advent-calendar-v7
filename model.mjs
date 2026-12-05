export const cards = [
 {id:'roblox5',name:'Moonlight',value:'badge',icon:'◇'},
 {id:'amazon10',name:'Starlight',value:'badge',icon:'✦'},
 {id:'amazon15',name:'Aurora',value:'badge',icon:'✧'}
];
export const fresh = () => ({level:0,decision:false,saved:[],jackpot:false});
export function restore(value) {
 const s=fresh(); if(!value || typeof value!=='object')return s;
 s.saved=cards.map(c=>c.id).filter(id=>Array.isArray(value.saved)&&value.saved.includes(id));
 s.jackpot=value.jackpot===true&&s.saved.length===3; return s;
}
export function spin(state,choice,result) {
 if(state.decision)throw Error('Keep or continue first');
 if(!['red','black'].includes(choice)||!['red','black'].includes(result))throw Error('Invalid colour');
 return {...state,level:choice===result?state.level+1:0,decision:choice===result};
}
export function again(state) {
 if(!state.decision||state.level===4)throw Error('No further level');
 return {...state,decision:false};
}
export function offeredCards(state) {
 if(!state.decision||!Number.isInteger(state.level)||state.level<1||state.level>4)return [];
 return state.level===4?cards:[cards[state.level-1]];
}
export function keep(state) {
 const ids=offeredCards(state).map(c=>c.id);
 if(!ids.length)throw Error('No offer');
 return {...state,level:0,decision:false,saved:[...new Set([...state.saved,...ids])],jackpot:state.jackpot||state.level===4};
}

export const resetRun = state => ({...state,level:0,decision:false});
export const sliceColour = index => index%2===0?'red':'black';
export function landing(result,randomIndex,currentRotation) {
 if(!['red','black'].includes(result)||!Number.isInteger(randomIndex)||randomIndex<0||randomIndex>=18)throw Error('Invalid landing');
 const index=randomIndex*2+(result==='black'?1:0);
 const target=(360-(index*10+5))%360;
 const rotation=currentRotation+1440+((target-currentRotation%360+360)%360);
 return {index,rotation};
}
