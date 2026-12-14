const themes={
 workshop:['#291a53','#813963','#6dd4d1','#f5c990'], kitchen:['#331a38','#a75058','#edb675','#ffc878'],
 theatre:['#1b1841','#5d347a','#da79a7','#ffd993'], street:['#162447','#376b88','#78caca','#ffda94'],
 sky:['#101a42','#3e547e','#73ffd7','#bcabd9'], lab:['#162241','#304879','#69e0df','#b9acff'],
 carnival:['#32163d','#9c436c','#ffd28b','#79f8de']
};
// Individual palettes and set dressing for all 25 cuts.
export const LOOKS=[
 ['workshop','copper ribbon','warm'],['street','snowfield','ice'],['theatre','footlights','rose'],
 ['kitchen','candy counter','rose'],['street','sled course','dawn'],['lab','launch hangar','ice'],
 ['kitchen','cocoa bar','warm'],['sky','firefly garden','ice'],['kitchen','marshmallow stand','ice'],
 ['carnival','wreath arch','dawn'],['sky','storm ridge','rose'],['workshop','wrapping bench','ice'],
 ['sky','moon observatory','warm'],['kitchen','tea nook','dawn'],['lab','bubble factory','rose'],
 ['street','frosted glass','ice'],['carnival','target booth','warm'],['street','stocking course','rose'],
 ['lab','alien radio','dawn'],['kitchen','bakehouse','warm'],['carnival','parasol pavilion','rose'],
 ['theatre','aurora stage','ice'],['carnival','candy cane lane','ice'],['street','snowy doorstep','warm'],
 ['workshop','finale ribbons','dawn']
];
const tints={warm:'#ffe2a8',dawn:'#f7b19c',ice:'#a6e9f4',rose:'#eca4d4'};
const fract=n=>n-Math.floor(n);
const rnd=(i,s=0)=>fract(Math.sin(i*15.719+s*3.743)*15475.7);
export function createWinterSets(canvas){
 const plate=canvas.ownerDocument.createElement('canvas'),p=plate.getContext('2d');let key='';
 const w=1200,h=800;
 const rect=(x,y,w,h,r,col)=>{p.fillStyle=col;p.beginPath();p.roundRect(x,y,w,h,r);p.fill();};
 const oval=(x,y,rx,ry,col)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,rx,ry,0,0,Math.PI*2);p.fill();};
 const poly=(ps,col)=>{p.fillStyle=col;p.beginPath();ps.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill();};
 const line=(ps,col,weight=2)=>{p.strokeStyle=col;p.lineWidth=weight;p.lineCap='round';p.beginPath();ps.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.stroke();};
 function star(x,y,r,col){poly([[x,y-r],[x+r*.22,y-r*.2],[x+r,y],[x+r*.22,y+r*.2],[x,y+r],[x-r*.22,y+r*.2],[x-r,y],[x-r*.22,y-r*.2]],col);}
 function arch(x,y,width,height,edge,inside,grid=true){
   p.beginPath();p.roundRect(x,y,width,height,[width*.5,width*.5,12,12]);p.fillStyle=edge;p.fill();
   p.beginPath();p.roundRect(x+8,y+8,width-16,height-16,[(width-16)*.5,(width-16)*.5,9,9]);p.fillStyle=inside;p.fill();
   if(grid){line([[x+width/2,y+9],[x+width/2,y+height-10]],edge,5);line([[x+8,y+height*.56],[x+width-8,y+height*.56]],edge,5);}
 }
 function pine(x,y,s,col,snow){
   rect(x-5*s,y-30*s,10*s,33*s,2,col);
   for(let j=0;j<3;j++){
    const t=y-(72-j*18)*s, b=y-(48-j*19)*s, d=(19+j*8)*s;
    poly([[x,t],[x-d,b],[x+d,b]],col);
    if(snow)line([[x-d*.75,b-1],[x-d*.23,b-6*s],[x+d*.4,b-4*s]],snow,3*s);
   }
 }
 function garland(y,col,seed){
   p.strokeStyle='#132436c0';p.lineWidth=4;p.beginPath();p.moveTo(-20,y);p.bezierCurveTo(300,y+100,930,y+100,1220,y);p.stroke();
   for(let i=0;i<18;i++){const x=i*74-28,u=x/w,a=y+223*u*(1-u),t=i%3===0?col:'#fff0b2';oval(x,a+5,9,11,t+'37');oval(x,a+5,4,6,t);}
   for(let i=0;i<5;i++){const x=112+i*240,u=x/w,y2=y+223*u*(1-u);line([[x,y2],[x,y2+28]],col+'65');star(x,y2+34,8+rnd(i,seed)*6,col);}
 }
 function house(x,y,s,col,light,trim){
   rect(x-47*s,y-67*s,94*s,69*s,3,col);
   poly([[x-56*s,y-62*s],[x,y-117*s],[x+55*s,y-62*s]],col);
   line([[x-54*s,y-62*s],[x,y-114*s],[x+53*s,y-62*s]],trim,6*s);
   for(const a of [-1,1]){rect(x+a*22*s-9*s,y-52*s,18*s,23*s,3,light);line([[x+a*22*s,y-52*s],[x+a*22*s,y-29*s]],col,1.5*s);}
   rect(x-8*s,y-27*s,16*s,28*s,2,col+'a9');
 }
 function bakeBackground(stage){
   if(!p)return;
   const [kind,,tone]=LOOKS[stage], [top,shade,cool,light]=themes[kind], tint=tints[tone];
   plate.width=w;plate.height=h;
   const wash=p.createLinearGradient(0,0,0,h);wash.addColorStop(0,top);wash.addColorStop(.63,shade);wash.addColorStop(1,top);p.fillStyle=wash;p.fillRect(0,0,w,h);
   const spot=p.createRadialGradient(w*.50,h*.42,0,w*.5,h*.42,w*.58);spot.addColorStop(0,tint+'48');spot.addColorStop(.62,tint+'20');spot.addColorStop(1,top+'00');p.fillStyle=spot;p.fillRect(0,0,w,h);
   switch(kind){
    case 'workshop': case 'kitchen': {
      for(let x=14;x<w;x+=62)line([[x,0],[x,655]],top+'72',2);
      for(const x of [68,934]){
       arch(x,108,193,278,kind==='kitchen'?'#57313f':'#39264d',cool+'4d');
       for(let j=0;j<5;j++)pine(x+20+j*41,371,.6+rnd(j,stage)*.7,top+'a6',tint+'4d');
       rect(x-10,383,213,11,4,light+'95');
       if(kind==='kitchen'){for(let i=0;i<3;i++){rect(x+15+i*62,426-i%2*10,37,48,8,top+'99');rect(x+15+i*62,426-i%2*10,37,9,3,tint+'ad');rect(x+22+i*62,448-i%2*10,22,10,3,tint+'73');}}
       else {for(let j=0;j<3;j++){const v=x+35+j*51;rect(v,418-j%2*17,29,39,5,cool+'70');rect(v+11,418-j%2*17,6,39,2,light+'bc');}}
      }
      if(kind==='workshop')garland(85,tint,stage);
      else{
       for(let i=0;i<5;i++){
        const x=325+i*136;line([[x,0],[x,89]],top+'ba',4);
        poly([[x-9,88],[x-39,115],[x+39,115],[x+9,88]],light+'d0');
        poly([[x-36,115],[x+36,115],[x+76,251],[x-76,251]],light+'10');
       }
      }
      break;
    }
    case 'theatre':{
      for(const sign of [-1,1]){
       const bx=sign<0?0:w;p.save();p.translate(bx,0);p.scale(sign<0?1:-1,1);
       poly([[0,0],[237,0],[191,148],[98,270],[77,426],[0,575]],top+'ef');
       for(let i=0;i<6;i++)line([[24+i*29,10],[28+i*26,134],[22+i*13,246],[22+i*7,466]],tint+'54',3);
       line([[0,265],[84,249],[111,231]],light,7);p.restore();
      }
      for(let j=0;j<3;j++)poly([[265+j*315,10],[307+j*315,10],[514+j*220,572],[300+j*230,572]],tint+'15');
      for(let i=0;i<13;i++)oval(216+i*66,568,5,4,i%2===0?light:tint+'95');
      garland(48,cool,stage);break;
    }
    case 'street':case 'sky':{
      const lx=kind==='sky'?995:175;
      oval(lx,161,78,78,light+'45');oval(lx,161,64,64,light+'d5');
      for(let j=0;j<24;j++)star(51+rnd(j,stage)*1098,38+rnd(j+18,stage)*342,2+rnd(j+52,stage)*5,tint+'b0');
      if(kind==='sky'){
       for(let i=0;i<3;i++){const y=126+i*29;p.fillStyle=[cool+'32',tint+'45',light+'29'][i];p.beginPath();p.moveTo(-15,y+58);p.bezierCurveTo(360,y-110,620,y+182,1215,y-10);p.bezierCurveTo(587,y+230,380,y-70,-15,y+95);p.closePath();p.fill();}
      }
      for(let i=0;i<2;i++){
       const y=441+i*69;const a=Array.from({length:11},(_,j)=>[j*126-20,y-rnd(j+i*20,stage)*104]);poly([...a,[1220,728],[-20,728]],i?'#293954c9':'#63799b75');
      }
      for(let i=0;i<10;i++){
       const x=15+i*130,y=527+rnd(i,stage)*25;
       if(kind==='street'&&(i<3||i>6)&&i%2===stage%2)house(x,y,.8+rnd(i+5,stage)*.5,top,light,tint);
       else pine(x,y,1+rnd(i,stage)*.9,top+'e8',tint+'a0');
      }
      if(kind==='street')garland(69,tint,stage);
      break;
    }
    case 'lab':{
      for(let x=28;x<w;x+=103){rect(x,72,93,364,11,top+'7c');line([[x+5,82],[x+5,422]],cool+'65',2);line([[x+10,394],[x+83,394]],cool+'68',2);}
      for(const x of [138,1062]){
       p.strokeStyle=cool+'99';p.lineWidth=8;p.beginPath();p.arc(x,266,96,0,Math.PI*2);p.stroke();
       p.strokeStyle=tint+'58';p.lineWidth=3;p.beginPath();p.arc(x,266,79,0,Math.PI*2);p.stroke();
       for(let i=0;i<14;i++){const a=i*Math.PI/7;line([[x+Math.cos(a)*84,266+Math.sin(a)*84],[x+Math.cos(a)*92,266+Math.sin(a)*92]],light+'a8',2);}
       line([[x-54,267],[x-29,267],[x-20,244],[x+1,289],[x+19,250],[x+29,266],[x+52,266]],cool,3);
      }
      break;
    }
    case 'carnival':{
      for(const x of [90,1110]){
       rect(x-35,123,70,402,9,top+'e8');const s=x<600?1:-1;
       for(let i=0;i<7;i++)poly([[x-34,147+i*52],[x+33,127+i*52],[x+33,145+i*52],[x-34,165+i*52]],tint+'a3');
       oval(x,117,43,30,light+'df');star(x,113,22,top);
       pine(x+s*109,538,1.68,top+'cc',light+'97');
      }
      garland(90,cool,stage);garland(141,tint,stage+1);break;
    }
   }
   const floor=p.createLinearGradient(0,565,0,h);floor.addColorStop(0,top+'dd');floor.addColorStop(1,'#111a35');p.fillStyle=floor;p.fillRect(0,575,w,h-575);
   line([[0,575],[1200,575]],tint+'55',3);
   for(let i=0;i<=12;i++)line([[400+i*38,575],[-683+i*210,800]],tint+'16',1.6);
   for(let i=0;i<4;i++){const y=598+i*i*13;line([[0,y],[1200,y]],tint+'22',1.3);}
   for(let i=0;i<1450;i++){
    const x=rnd(i,stage)*w,y=rnd(i+314,stage+3)*h;
    p.fillStyle=i%3===0?'#110d2721':'#ffe9e117';p.fillRect(x,y,i%4===0?2:1,1);
   }
 }
 return (c,width,height,stage,t,{watch=false,soft=false,beat=0}={})=>{
   if(key!==stage){bakeBackground(stage);key=stage;}
   if(!p)return;
   c.drawImage(plate,0,0,width,height);
   const [kind,,tone]=LOOKS[stage], [,shade,cool,light]=themes[kind], tint=tints[tone];
   const floor=height*.704;
   c.save();
   const rad=c.createRadialGradient(width*.5,floor,0,width*.5,floor,width*.43);
   rad.addColorStop(0,tint+(watch?'33':'63'));rad.addColorStop(.50,shade+'51');rad.addColorStop(1,shade+'00');
   c.fillStyle=rad;c.fillRect(0,height*.46,width,height*.47);
   const pitch=.80+(soft?0:beat*.035);
   c.beginPath();c.ellipse(width*.5,floor,width*.38*pitch,height*.036,0,0,Math.PI*2);
   c.lineWidth=1.4;c.strokeStyle=light+'50';c.stroke();
   if(!soft)for(let i=0;i<20;i++){
     const x=width*rnd(i+32,stage),y=(height*rnd(i,stage)+t*(10+i%6*5))%height;
     const r=1+rnd(i+75,stage)*2.1;
     c.fillStyle=(i%2===0?cool:tint)+(i%3===0?'9c':'57');c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
   }
   if(watch){
     const vignette=c.createRadialGradient(width*.5,height*.48,Math.min(width,height)*.15,width*.5,height*.48,Math.max(width,height)*.65);
     vignette.addColorStop(0,'#1b0e2800');vignette.addColorStop(.6,'#190d2c20');vignette.addColorStop(1,'#150c2cba');
     c.fillStyle=vignette;c.fillRect(0,0,width,height);
   }
   c.restore();
 };
}
