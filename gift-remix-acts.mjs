const act=(id,mode,labels,help,pitch)=>({id,mode,labels,help,pitch});
const stamp=act('stamp','tap',['Stamp'],'Tap when the ribbon mark lights.',760);
const catchDisc=act('catch','tap',['Catch'],'Tap when the flying gift reaches Chornobyl Dog.',680);
const crowd=act('crowd','tap',['Clap'],'Tap to make the whole crowd clap together.',400);
const food=act('cookie','choose',['Cookie','Candy'],'Feed the monster whichever treat it asks for.',530);
const steer=act('sleigh','choose',['Steer left','Steer right'],'Follow the lit track and steer on the beat.',330);
const rocket=act('rocket','tap',['Launch'],'Tap on the beat to launch the rocket.',490);
const crabs=act('crab','choose',['Left claw','Right claw'],'Snap the highlighted claw.',810);
const lantern=act('lantern','tap',['Light'],'Tap as the firefly touches a lantern.',940);
const marsh=act('marsh','tap',['Catch'],'Tap when the marshmallow reaches the mittens.',630);
const hurdles=act('hurdle','choose',['Jump','Duck'],'Jump the low barrier; duck the high ribbon.',540);
const thunder=act('thunder','tap',['Flash'],'Call the lightning when the cloud glows.',250);
const sorting=act('sort','choose',['Paper','Ribbon'],'Send the wrapping to the correct bin.',390);
const moon=act('moon','tap',['Achoo!'],'Tap with the moon when its nose twitches.',515);
const tea=act('tea','tap',['Pour'],'Tap to tip the teapot and pour a cup.',670);
const popping=act('pop','tap',['Pop'],'Pop the swollen bubble as it flashes.',1130);
const wiper=act('wipe','choose',['Wipe left','Wipe right'],'Clear the highlighted side of the glass.',520);
const targets=act('target','choose',['Snow shot left','Snow shot right'],'Fire a toy snow shot at the glowing bullseye.',300);
const alien=act('alien','choose',['Beep','Boop'],'Echo the alien’s two different signals.',785);
const chop=act('chop','tap',['Cut'],'Press the cookie cutter down on the beat.',710);
const canopy=act('parasol','tap',['Open'],'Tap to snap the parasol open.',590);
const dance=act('dance','choose',['Step left','Step right'],'Match the dancer’s highlighted footstep.',570);
export const ACTS=[stamp,catchDisc,crowd,food,steer,rocket,crabs,lantern,marsh,hurdles,thunder,sorting,moon,tea,popping,wiper,targets,hurdles,alien,chop,canopy,dance,chop,wiper,stamp];
export function actionFor(stage,pad){
 const a=ACTS[stage];return a.mode==='choose'?([1,3].includes(pad)?'right':'left'):'tap';
}
export const actionLabel=(a,input)=>a.labels[input==='right'?1:0];
export const readyLabel=(a,input)=>actionLabel(a,input).toUpperCase()+'!';
export const actionCue=(a,input)=>a.pitch*(input==='right'?1.25:1);

// Each act owns a different on-beat change. The surrounding stage and HUD
// carry the same song clock from one cut to the next.
export function drawAct(c,a,{x,y,u,touch,action,next,approach=0,impact=0,effect=0,demo=false,beat=0,layout,colors}){
 const [,accent,shine]=colors, side=(action??next)==='right'?1:-1;
 c.save();c.translate(x,y);c.scale(u,u);
 const ink='#291a3c', milk='#ffeed6', neon='#b6ffe0', pink='#ff8da9', gold='#ffcf73';
 const box=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
 const dot=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
 const line=(coords,col,w=.055)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();coords.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
 const star=(x,y,k,col)=>{line([[x-k,y],[x+k,y]],col,.025);line([[x,y-k],[x,y+k]],col,.025);};
 const biscuit=(x,y,k,wrapped=false)=>{
   c.save();c.translate(x,y);c.scale(k,k);
   if(wrapped){
     c.beginPath();c.moveTo(-.45,0);c.lineTo(-.64,-.25);c.lineTo(-.65,.23);c.closePath();c.moveTo(.45,0);c.lineTo(.64,-.25);c.lineTo(.65,.23);c.closePath();c.fillStyle=pink;c.fill();
     box(-.45,-.29,.9,.58,.21,'#dfa0ee');box(-.32,-.24,.63,.11,.053,'#f9d1ff');
     line([[-.17,-.27],[.05,.27]],'#faf1ee',.11);line([[.09,-.26],[.31,.24]],'#faf1ee',.06);
   }else{
     dot(0,.039,.47,'#713c48');dot(0,0,.45,'#e1a35f');dot(-.04,-.055,.39,'#ffca85');
     for(let i=0;i<7;i++){const a=i*2.39,r=.31*Math.sqrt(i/7);dot(Math.cos(a)*r,Math.sin(a)*r,.062,i%2?'#663c40':'#9c5a49');}
     dot(-.21,-.19,.049,milk);
   }
   c.restore();
 };
 const sled=(x,y)=>{
   c.save();c.translate(x,y);
   line([[-.36,.18],[.25,.18],[.38,.13],[.44,.02]],milk,.042);
   line([[-.21,.06],[-.21,.17]],gold,.055);line([[.22,.06],[.22,.17]],gold,.055);
   box(-.34,-.16,.65,.25,.075,'#b95177');box(-.37,-.20,.67,.092,.04,pink);box(-.29,-.16,.12,.19,.04,'#ffd57d');
   box(.18,-.34,.10,.27,.04,neon);dot(.23,-.33,.061,gold);c.restore();
 };
 const footprint=(x,y,flip)=>{
   c.save();c.translate(x,y);c.rotate(flip*.29);
   c.beginPath();c.ellipse(0,-.076,.12,.183,0,0,Math.PI*2);c.fillStyle=neon;c.fill();
   c.beginPath();c.ellipse(.012,.139,.085,.098,0,0,Math.PI*2);c.fillStyle='#73cec8';c.fill();
   line([[-.080,-.105],[.077,-.105]],ink,.029);line([[-.078,-.01],[.074,-.01]],ink,.027);
   c.restore();
 };
 const land=touch?Math.max(.15,impact):0, reach=touch?1:approach;
 const move=touch?Math.min(1,effect*5)*Math.min(1,(1-effect)*2.5):0;
 const badge=(s,x,y,on)=>{box(x-.5,y-.23,1,.46,.12,on?gold:ink);c.save();c.translate(x,y);c.scale(.0025,.0025);c.fillStyle=on?ink:milk;c.font='800 76px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,0);c.restore();};
 function bull(x,y,active){
  for(const [r,col] of [[.44,active?gold:ink],[.35,pink],[.25,milk],[.15,'#c64979'],[.065,active?neon:milk]])dot(x,y,r,col);
 }
 switch(a.id){
 case 'stamp':
  box(-.75,.28,1.5,.20,.09,ink);
  box(-.54,-.22,1.08,.64,.06,'#cf5279');box(-.60,-.28,1.20,.15,.06,pink);box(-.075,-.29,.15,.70,.025,gold);
  line([[-.10,-.31],[-.32,-.57],[0,-.34],[.32,-.58],[.09,-.31]],gold,.055);
  const stampY=-.91+.56*reach;
  box(-.11,stampY-.11,.22,.34,.09,'#96577b');box(-.064,stampY-.14,.13,.21,.062,pink);
  box(-.23,stampY+.14,.46,.12,.07,neon);
  if(touch){dot(0,-.24,.085,'#fff4c0');star(0,-.24,.071,'#8f5268');}
  if(touch)star(.75,-.24,.17,gold);
  break;
 case 'crowd': {
  // A pair of hands in the foreground makes the action readable even on a phone.
  // The same closure reaches every member of the audience at once.
  const skin=demo?'#311c44':'#f6ad85', edge=demo?'#ffcd84':'#482745', cuff=demo?'#79506b':'#9a58bf';
  const closure=touch?Math.max(.10,1-effect*effect):.13*approach;
  const hand=(x,y,m,k)=>{
   c.save();c.translate(x,y);c.scale(m*k,k);c.rotate(-.43*(1-closure));
   box(-.13,.14,.26,.23,.055,cuff);
   c.beginPath();c.moveTo(-.12,.16);c.quadraticCurveTo(-.21,.06,-.22,-.03);
   c.lineTo(-.31,-.17);c.quadraticCurveTo(-.34,-.24,-.26,-.27);c.quadraticCurveTo(-.22,-.29,-.16,-.19);
   c.lineTo(-.15,-.43);c.quadraticCurveTo(-.15,-.52,-.08,-.51);c.quadraticCurveTo(-.035,-.51,-.034,-.43);
   c.lineTo(-.02,-.58);c.quadraticCurveTo(-.01,-.65,.055,-.63);c.quadraticCurveTo(.091,-.62,.091,-.55);
   c.lineTo(.11,-.52);c.quadraticCurveTo(.13,-.59,.18,-.56);c.quadraticCurveTo(.22,-.54,.21,-.47);
   c.lineTo(.23,-.42);c.quadraticCurveTo(.26,-.47,.31,-.43);c.quadraticCurveTo(.34,-.40,.33,-.33);
   c.quadraticCurveTo(.32,.08,.14,.16);c.closePath();
   c.fillStyle=skin;c.fill();c.strokeStyle=edge;c.lineWidth=.024;c.stroke();
   line([[-.10,-.11],[-.016,-.17],[.13,-.16]],edge,.019);
   c.restore();
  };
  box(-1.32,-.23,2.64,.76,.14,demo?'#231b38':'#754167');
  for(let i=0;i<7;i++){
   const k=(i-3)*.35,yy=(i%2?.02:-.11);
   dot(k,yy,.13,i%2?pink:gold);
   box(k-.13,yy+.10,.26,.24,.08,i%2?'#9e619a':'#5c578d');
   hand(k-.115+.073*closure,yy+.14,1,.28);
   hand(k+.115-.073*closure,yy+.14,-1,.28);
  }
  const span=.62-.34*closure;
  hand(-span,.51,1,1.02);hand(span,.51,-1,1.02);
  if(touch){
    for(let i=0;i<7;i++){const angle=i*Math.PI/6, r=.14+.25*effect;
      const dx=Math.cos(angle),dy=-Math.sin(angle);line([[dx*r,-.06+dy*r],[dx*(r+.16),-.06+dy*(r+.16)]],gold,.034);}
    badge('CLAP!',0,-.63,true);
  }
  break;
 }
 case 'target':
  bull(-.66,-.20,side<0);bull(.66,-.20,side>0);
  box(-.29,.53,.58,.21,.08,'#87d2e8');box(-.10,.42,.20,.27,.055,neon);
  if(touch){line([[0,.53],[side*.40,.12],[side*.66,-.20]],milk,.065);dot(side*.66,-.20,.12,neon);star(side*1.13,-.14,.11,gold);}
  else dot(0,.35,.08,milk);
  break;
 case 'catch':case 'marsh': {
  const xx=a.id==='catch'?-1.14+reach*1.55:.18, yy=a.id==='catch'?-.49+reach*.46:-.91+reach*.9;
  box(-.80,.36,1.60,.14,.07,ink);
  for(const i of [-1,1]){box(.38+i*(touch?.08:.18)-.15,-.03,.30,.30,.13,pink);dot(.38+i*.12,.02,.08,gold);}
  if(a.id==='catch'){box(xx-.16,yy-.12,.32,.24,.055,neon);line([[xx,yy-.15],[xx,yy+.14]],ink,.05);}
  else {box(xx-.18,yy-.13,.36,touch?.17:.26,.085,milk);}
  if(touch)star(.67,-.27,.13,shine);
  break;
 }
 case 'rocket':
  box(-.68,.37,1.36,.17,.06,ink);
  c.save();c.translate(0,touch?-.94*land:0);dot(0,-.46,.21,neon);box(-.21,-.47,.42,.69,.15,neon);dot(0,-.34,.10,ink);
  line([[-.18,.03],[-.33,.24],[-.15,.22]],gold,.083);line([[.18,.03],[.33,.24],[.15,.22]],gold,.083);
  if(touch)line([[0,.29],[.08,.46+land*.23],[-.08,.61+land*.16]],gold,.08);
  c.restore();break;
 case 'cookie':
  dot(0,-.33,.38,pink);box(-.38,-.16,.76,.35,.14,ink);
  for(const j of [-.19,.19])dot(j,-.40,.07,ink);
  biscuit(-.83,.34,.47);biscuit(.83,.34,.44,true);
  if(touch)biscuit(0,-.04,.36*(1-land*.35),side>0);
  if(!touch)star(side*.83,.05,.11,gold);
  break;
 case 'sleigh':case 'hurdle':case 'dance':{
  for(const i of [-1,1]){const k=i*.53;box(k-.29,-.57,.58,1.12,.10,ink);line([[k-.24,.51],[k-.20,-.56]],shine,.02);}
  if(a.id==='sleigh'){
   for(const i of [-1,1])box(i*.53-.23,-.27,.46,.10,.05,i===side?gold:pink);
   sled(touch?side*.53:0,.31-land*.08);
  }else if(a.id==='hurdle'){
   box(-.91,.13,.62,.18,.04,gold);box(.29,-.36,.62,.13,.04,pink);
   dot(touch?side*.52:0,.35+(side<0?-.41:.10)*land,.21,neon);
  }else{
   footprint(side*.58-.10,.28,-1);footprint(side*.58+.12,.08,1);dot(touch?side*.53:0,-.18-land*.13,.24,pink);star(side*.55,-.49,.13,gold);
  }
  break;}
 case 'crab':
  box(-.39,-.07,.78,.53,.21,pink);dot(-.13,-.15,.07,ink);dot(.13,-.15,.07,ink);
  for(const i of [-1,1]){const k=i*(.69+(touch&&side===i?.14:0)),g=touch&&side===i?.10:.20;
    dot(k,-.04,.21,gold);line([[k,-.11],[k-i*.20,-.11+g]],ink,.057);}
  break;
 case 'lantern':
  for(let j=0;j<3;j++){const k=(j-1)*.58;line([[k,-.88],[k,-.49]],milk,.026);box(k-.20,-.46,.40,.74,.15,ink);dot(k,-.10,.15,touch?gold:'#69406f');}
  dot(-.91+reach*.91,-.52+reach*.37,.065,gold);if(touch)star(0,-.10,.16,milk);
  break;
 case 'thunder':
  for(let j=0;j<4;j++)dot(-.55+j*.33,-.46+(j%2)*.10,.29,touch?'#faf0ff':'#675e9b');
  if(touch)line([[.20,-.30],[-.22,.07],[.13,.08],[-.17,.60]],gold,.095);
  else star(.06,-.07,.09,shine);break;
 case 'sort':
  for(const i of [-1,1]){box(i*.62-.30,-.02,.60,.49,.09,i<0?neon:pink);badge(i<0?'PAPER':'RIBBON',i*.62,.58,i===side);}
  box((touch?side*.62:0)-.12,-.60+reach*.57,.24,.28,.04,milk);
  break;
 case 'moon':
  dot(0,-.12,.53,gold);dot(-.19,-.25,.04,ink);dot(.21,-.25,.04,ink);dot(.08,-.06,.08+reach*.06,pink);
  if(touch)for(let j=0;j<5;j++)star(.62+j*.14,Math.sin(j)*.25,.045+land*.09,milk);
  break;
 case 'tea':{
  const outline=demo?'#eec987':'#4a2946', porcelain=demo?'#342447':'#fff0d9', enamel=demo?'#482340':'#9ccfd5';
  // A saucer, a painted cup with an open rim, and a teapot on a visible pivot.
  box(-1.05,.53,2.10,.14,.065,demo?'#28203d':'#a66b77');
  box(.03,.44,.99,.14,.07,porcelain);
  c.beginPath();c.ellipse(.88,.16,.22,.21,0,0,Math.PI*2);c.strokeStyle=outline;c.lineWidth=.105;c.stroke();c.strokeStyle=porcelain;c.lineWidth=.063;c.stroke();
  c.beginPath();c.moveTo(.13,.01);c.lineTo(.77,.01);c.quadraticCurveTo(.74,.49,.59,.49);c.lineTo(.32,.49);c.quadraticCurveTo(.16,.47,.13,.01);c.closePath();
  c.fillStyle=porcelain;c.fill();c.strokeStyle=outline;c.lineWidth=.033;c.stroke();
  c.beginPath();c.ellipse(.45,.017,.32,.073,0,0,Math.PI*2);c.fillStyle=outline;c.fill();
  c.beginPath();c.ellipse(.45,.026,.29,.052,0,0,Math.PI*2);c.fillStyle=touch?'#f8b25d':'#8c554a';c.fill();
  line([[.24,.32],[.36,.35],[.58,.35],[.69,.32]],demo?'#af7e85':'#e68596',.035);
  c.save();c.translate(-.39,-.44-.10*move);const angle=.62*move;c.rotate(angle);
  c.beginPath();c.ellipse(-.40,-.03,.22,.24,0,0,Math.PI*2);c.strokeStyle=outline;c.lineWidth=.095;c.stroke();c.strokeStyle=enamel;c.lineWidth=.059;c.stroke();
  c.beginPath();c.ellipse(0,0,.39,.30,0,0,Math.PI*2);c.fillStyle=enamel;c.fill();c.strokeStyle=outline;c.lineWidth=.036;c.stroke();
  box(-.30,-.31,.60,.09,.04,porcelain);dot(0,-.34,.057,gold);
  c.beginPath();c.moveTo(.27,.12);c.bezierCurveTo(.51,.19,.53,-.01,.71,-.06);c.lineTo(.72,-.16);c.bezierCurveTo(.56,-.18,.54,-.055,.33,-.047);c.closePath();c.fillStyle=enamel;c.fill();c.strokeStyle=outline;c.stroke();
  c.restore();
  if(touch&&effect<.88){
   const spoutX=-.39+.72*Math.cos(angle)+.11*Math.sin(angle);
   const spoutY=-.44-.10*move+.72*Math.sin(angle)-.11*Math.cos(angle);
   c.beginPath();c.moveTo(spoutX,spoutY);c.quadraticCurveTo(spoutX+.10,spoutY+.10,.46,.025);
   c.lineWidth=.07;c.strokeStyle='#b46132';c.stroke();c.lineWidth=.037;c.strokeStyle='#ffcb73';c.stroke();
   for(let i=0;i<3;i++){const x=.37+i*.085;dot(x,.035-.13*Math.sin(effect*Math.PI)*(1-i*.17),.025,gold);}
  }
  break;
 }
 case 'pop':
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){const xx=(i-2.5)*.31,yy=(j-1)*.31,r=(i===2&&j===1?.13+reach*.07:.12);
    if(i===2&&j===1&&touch)star(xx,yy,.17,gold);else{dot(xx,yy,r,i===2&&j===1?neon:'#c7afe4');dot(xx-.03,yy-.03,.025,milk);}}
  break;
 case 'wipe':
  for(const i of [-1,1]){box(i*.49-.44,-.48,.88,.84,.12,touch&&i===side?'#78cfe6':'#c3d6e5');
    for(let j=0;j<5;j++)if(!touch||i!==side)star(i*.49-.30+j*.145,-.31+(j%2)*.39,.07,milk);}
  line([[side*.50,.42],[side*(.35+.40*land),-.36]],ink,.06);break;
 case 'alien':
  dot(0,-.31,.31,neon);dot(-.11,-.31,.075,ink);dot(.11,-.31,.075,ink);
  box(-.46,.02,.92,.19,.09,pink);dot(0,.02,.075,gold);
  badge('BEEP',-.65,.48,side<0);badge('BOOP',.65,.48,side>0);
  if(touch)star(side*.65,-.07,.20,gold);break;
 case 'chop':
  box(-.73,.27,1.46,.20,.06,'#864e52');dot(0,.09,.43,gold);
  if(!touch){box(-.45,-.66+reach*.52,.90,.16,.07,neon);star(0,.075,.19,milk);}
  else{dot(0,.09,.22,pink);star(0,.09,.15,milk);}
  break;
 case 'parasol':
  line([[0,-.55],[0,.44],[.17,.48]],milk,.065);
  c.save();c.scale(touch?1:.47,1);c.beginPath();c.arc(0,-.26,.62,Math.PI,0);c.fillStyle=pink;c.fill();for(const i of [-1,0,1])line([[0,-.81],[i*.60,-.25]],gold,.027);c.restore();
  break;
 }
 c.restore();
}
