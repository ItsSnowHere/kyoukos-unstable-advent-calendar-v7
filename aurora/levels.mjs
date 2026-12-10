import {puzzlesFor} from './puzzles.mjs';
export const GROUND=370, TILE=32, SEG=24;
export const worlds=[
 {name:'Sugarpine Hollow',short:'Sugarpine',tag:'01 / THE SNOWLINE',story:'A winter gale scattered the aurora. Follow its first sparks through the pines.',icon:'✦',sky:['#243a6f','#816eab','#ffa799'],far:'#4d5790',near:'#323e70',land:'#36465f',rim:'#d8f6ff',accent:'#ffd38e',weather:'snow',guardian:'The Bramble Bell'},
 {name:'Glacierworks',short:'Glacier',tag:'02 / THE ICE LINE',story:'Across the frozen river, the old lifts still follow the rhythm of the lights.',icon:'◇',sky:['#072b55','#1a7695','#7fd9e2'],far:'#3b97b1',near:'#22637f',land:'#225475',rim:'#99f9ff',accent:'#baf6ff',weather:'ice',guardian:'The Frost Foundry'},
 {name:'Emberglass Caves',short:'Emberglass',tag:'03 / BELOW THE SNOW',story:'Deep underground, the last embers keep the sleeping stone warm.',icon:'△',sky:['#21152d','#692945','#df7051'],far:'#784056',near:'#482238',land:'#533140',rim:'#f9a27e',accent:'#ffd09a',weather:'embers',guardian:'The Cinder Idol'},
 {name:'The Aurora Reach',short:'Aurora',tag:'04 / ABOVE THE CLOUDS',story:'Above the last mountain, the sky is waiting to be stitched back together.',icon:'✧',sky:['#0d153c','#332d73','#5d449b'],far:'#50458d',near:'#282956',land:'#333964',rim:'#b4c3ff',accent:'#adffe5',weather:'stars',guardian:'The Night Kite'}
];
// Each room is an authored terrain pattern. Rows: gaps [start,width], shelves
// [x,height,width,(x amplitude),(y amplitude)], enemies [x,type,patrol,height].
const C={
 porch:{s:[[6,2,4],[12,3,4],[18,2,3]],a:[[4,0,9],[7,2,3],[13,3,3]],e:[[19,'bud',2]],b:[15,3]},
 brook:{g:[[9,3],[17,3]],s:[[7,2,3],[14,2,3]],a:[[6,0,3],[9,2,5],[16,2,5]],e:[[14,'bud',1]],b:[15,2]},
 stairs:{s:[[4,2,4],[9,4,4],[14,6,4],[19,4,3]],a:[[5,2,3],[10,4,3],[15,6,3]],e:[[16,'bud',2]],b:[16,6]},
 bend:{s:[[7,3,4],[17,3,4]],h:[[12,2]],a:[[6,3,4],[11,2,5],[18,3,3]],e:[[4,'bud',2],[20,'mite',2]],b:[19,3]},
 double:{g:[[7,4],[15,4]],s:[[6,3,4],[13,2,3],[18,3,4]],a:[[6,3,5],[14,2,7]],e:[[12,'bud',1]],b:[20,3]},
 grove:{s:[[3,3,4],[9,5,4],[16,3,5]],a:[[4,3,3],[10,5,3],[17,3,4]],e:[[9,'mite',3],[19,'wing',3,4]],b:[11,5]},
 lift:{g:[[8,5],[17,4]],s:[[5,3,3],[9,2,3,50,24],[14,3,3],[18,2,3,38,20]],a:[[6,3,2],[9,3,5],[17,3,5]],b:[15,3]},
 ledge:{g:[[11,3]],s:[[4,2,4],[8,4,4],[13,4,4],[18,2,4]],a:[[5,2,3],[9,4,3],[14,4,3]],e:[[19,'mite',2],[15,'wing',3,4]],b:[15,4]},
 bank:{h:[[8,2],[17,2]],s:[[5,3,4],[12,3,4],[18,2,3]],a:[[5,3,5],[13,3,5],[19,2,2]],e:[[11,'bud',1],[20,'bud',2]],b:[14,3]},
 spring:{g:[[13,5]],j:[8],s:[[11,4,4],[16,3,4]],a:[[9,4,7],[18,3,3]],e:[[5,'bud',2],[21,'mite',1]],b:[12,4]},
 chimney:{j:[6,19],h:[[11,4]],s:[[8,4,4],[13,6,4],[17,4,3]],a:[[7,3,3],[9,4,3],[14,6,3]],e:[[15,'wing',3,4]],b:[15,6]},
 grate:{h:[[6,3],[14,3]],s:[[5,2,4],[10,3,3],[14,2,4],[19,4,4]],a:[[5,2,4],[11,3,3],[17,2,5]],e:[[12,'mite',2],[20,'wing',2,3]],b:[21,4]},
 kiln:{g:[[6,5],[15,5]],s:[[7,2,3,42,18],[12,2,3],[17,2,3,40,40]],a:[[6,2,5],[14,2,7]],e:[[13,'mite',1]],b:[13,2]},
 heartwood:{s:[[4,3,4],[10,3,5],[18,5,4]],a:[[5,3,3],[11,3,4],[19,5,3]],e:[[7,'bud',2],[13,'mite',2],[20,'wing',3,4]],q:[16],b:[20,5]},
 draft:{g:[[10,6]],j:[6],s:[[8,3,3],[11,3,3,52,35],[16,4,4]],a:[[8,3,8],[17,4,3]],e:[[18,'wing',3,3]],b:[18,4]},
 cloud:{g:[[7,4],[14,5]],s:[[6,2,3],[11,3,4],[16,3,3,36,32],[20,3,3]],a:[[6,2,5],[13,3,7]],e:[[12,'wing',2,3]],b:[21,3]},
 peril:{g:[[10,5]],h:[[5,2],[18,2]],j:[8],s:[[11,3,4],[12,1,4],[16,3,4],[21,4,3]],a:[[8,3,7],[17,3,5]],e:[[17,'wing',3,4]],b:[22,4]},
 spire:{s:[[3,2,3],[7,4,3],[11,6,3],[15,7,3],[20,4,3]],h:[[8,3],[15,3]],j:[5],a:[[8,4,2],[12,6,2],[16,7,2],[21,4,2]],e:[[12,'wing',3,4]],b:[16,7]},
 aurorabridge:{g:[[10,5]],s:[[4,2,4],[8,2,3],[11,1,6],[17,3,4]],h:[[18,2]],j:[20],a:[[6,2,3],[10,1,6],[18,3,5]],e:[[16,'wing',1,5]],b:[18,3]},
 cometbridge:{g:[[11,5]],s:[[7,2,4],[12,1,5],[16,3,3],[20,5,3]],h:[[5,1],[19,1]],a:[[7,2,4],[12,1,5],[19,3,5]],e:[[21,'wing',1,5]],b:[21,5]},
 hush:{s:[[6,2,4],[13,2,4]],a:[[5,0,7],[14,0,5]],q:[13],e:[],b:[14,2]}
};
export const campaign=[
 ['First Light',['porch','brook','stairs','bend','grove']],
 ['The Wind in the Pines',['grove','double','bend','brook','stairs','spring']],
 ['Bramblebell Gate',['bend','double','grove','stairs','heartwood'],true],
 ['Skating by Starlight',['porch','bank','ledge','lift','double','heartwood']],
 ['The Blue Lifts',['lift','ledge','spring','lift','cloud','bank']],
 ['The Frost Foundry',['bank','double','lift','draft','ledge','hush'],true],
 ['Under the Mountain',['grate','chimney','spring','kiln','bend','heartwood']],
 ['A Furnace Full of Stars',['kiln','grate','peril','chimney','bank','spire']],
 ['The Emberglass Crown',['chimney','kiln','grate','spring','peril','hush'],true],
 ['Above the Fir Tops',['cloud','draft','spire','lift','aurorabridge','heartwood']],
 ['The Long Way to the Moon',['spire','cometbridge','cloud','draft','kiln','spire','lift']],
 ['Where the Aurora Sleeps',['draft','spire','peril','cloud','chimney','lift','hush'],true]
];
// Only this specific guardian closes the campaign; a world boss alone never does.
const finaleStage=11;
export function isCampaignFinale(game){
 const {map,won}=game;
 return won===true && map.index===finaleStage && map.zone===worlds.length-1 &&
  map.guardian?.name===worlds.at(-1).guardian && map.guardian.hp===0;
}
export function buildLevel(index){
 const [name,rooms,boss]=campaign[index], zone=Math.floor(index/3), world=worlds[zone];
 const floor=[], shelf=[], enemies=[], items=[], spikes=[], springs=[], checks=[], labels=[];
 const add=(arr,x,y,w,h,extra={})=>{const o={x,y,w,h,...extra};arr.push(o);return o;};
 const land=(x,w)=>add(floor,x,GROUND,w,114,{kind:zone===1?'ice':'floor'});
 const coin=(x,y)=>add(items,x-7,y-7,14,14,{type:'spark',used:false});
 add(checks,70,GROUND-55,32,55,{start:true});
 land(0,320);
 labels.push({x:135,text:index===0?'RUN, JUMP, FOLLOW THE LIGHTS':world.short.toUpperCase()+' TRAIL'});
 let at=320;
 for(const [i,key] of rooms.entries()){
  const m=C[key], cursor=()=>at; let left=0;
  for(const [x,w] of m.g||[]){land(cursor()+left*TILE,(x-left)*TILE);left=x+w;}
  land(cursor()+left*TILE,(SEG-left)*TILE);
  for(const [s,[x,h,w,ax=0,ay=0]] of (m.s||[]).entries()) {
   const fragile=(zone>=2&&s===0&&['grate','spire','chimney','peril'].includes(key))||(zone===1&&s===2&&key==='ledge');
   const px=at+x*TILE, py=GROUND-h*27;
   add(shelf,px,py,w*TILE,14,{ox:px,oy:py,ax,ay,shift:i*29+x*5,dx:0,dy:0,kind:ax||ay?'lift':fragile?'fragile':'shelf',breakAt:0,restoreAt:0});
  }
  for(const [x,h,n] of m.a||[])for(let k=0;k<n;k++) coin(at+(x+k*.86)*TILE,GROUND-h*27-24-(h===0?0:Math.sin(k/Math.max(1,n-1)*Math.PI)*16));
  for(const [x,w] of m.h||[])add(spikes,at+x*TILE+3,GROUND-15,w*TILE-6,15);
  for(const x of m.j||[])add(springs,at+x*TILE,GROUND-9,43,9);
  if(i===0||i===Math.floor(rooms.length*.65))add(items,at+(i===0?2:23)*TILE,GROUND-34,24,28,{type:'shield',used:false});
  for(const [x,kind,patrol,h=0] of m.e||[]){
   const px=at+x*TILE, py=GROUND-h*27-27;
   add(enemies,px,py,kind==='wing'?31:27,27,{kind,ox:px,oy:py,range:patrol*TILE,phase:i*49+x,alive:true});
  }
  const slots=[0,Math.floor(rooms.length/2),rooms.length-1];
  if(slots.includes(i)){const [x,h]=m.b;add(items,at+x*TILE,GROUND-h*27-47,25,30,{type:'bell',used:false,bit:slots.indexOf(i)});}
  at+=SEG*TILE;
  if(i===1||i===3)add(checks,at-28,GROUND-55,28,55);
 }
 const arena=at+36;
 const width=at+(boss?710:350);
 land(at,width-at);
 let guardian=null;
 if(boss){
  add(checks,arena,GROUND-56,32,56);
  add(shelf,arena+65,GROUND-67,83,14,{ox:arena+65,oy:GROUND-67,ax:0,ay:0,kind:'shelf'});
  add(shelf,arena+423,GROUND-67,83,14,{ox:arena+423,oy:GROUND-67,ax:0,ay:0,kind:'shelf'});
  guardian={x:arena+270,y:GROUND-51,w:55,h:51,ox:arena+270,base:GROUND-51,left:arena+115,right:arena+482,entry:arena+66,hp:3+(zone===3),max:3+(zone===3),hit:0,active:false,face:-1,t:0,name:world.guardian};
  labels.push({x:arena+16,text:'JUMP ON ITS HEAD TO RING IT'});
 }
 const gates=puzzlesFor(index).map((spec,i)=>({spec,number:i+1,x:i===0?282:checks[2].x+80,y:GROUND-112,w:48,h:112,solved:false}));
 return {index,name,zone,world,width,floor,shelf,enemies,items,spikes,springs,checks,labels,guardian,gates,goal:{x:width-105,y:GROUND-69,w:56,h:69}};
}
