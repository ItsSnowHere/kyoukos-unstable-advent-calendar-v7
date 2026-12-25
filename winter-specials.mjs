export const SCENES = [
  { title:'Porch portrait', sky:'porch', centers:[2,3,4], zooms:[1],
    people:[[1,'⛄','Snowman',false],[2,'🐆','Miso',true],[4,'🐕','Chornobyl Dog',true],[5,'🐧','Penguin',false]] },
  { title:'Tree-lot photo', sky:'trees', centers:[2,3,4,5], zooms:[1,2],
    people:[[0,'🦌','Reindeer',false],[1,'🐆','Miso',true],[5,'🧸','Teddy',true],[6,'⛄','Snowman',false]] },
  { title:'Midnight group photo', sky:'midnight', centers:[3,4,5,6], zooms:[1,2,3],
    people:[[0,'🐧','Penguin',false],[2,'🐆','Miso',true],[4,'🐕','Chornobyl Dog',true],[7,'🧸','Teddy',true],[8,'🦌','Reindeer',false]] },
  { title:'Lantern lane', sky:'lantern', centers:[2,3,4,5,6], zooms:[1,2],
    people:[[1,'🐧','Penguin',false],[3,'🐕','Chornobyl Dog',true],[6,'🧸','Teddy',true],[7,'🦌','Reindeer',false]] },
  { title:'Christmas Eve postcard', sky:'eve', centers:[2,3,4,5], zooms:[1,2,3],
    people:[[0,'🐆','Miso',true],[2,'🧸','Teddy',true],[5,'🐕','Chornobyl Dog',true],[6,'⛄','Snowman',false],[8,'🐧','Penguin',false]] }
];
export const inFrame = (position, center, radius) => Math.abs(position-center) <= radius;
export function checkShot(scene, center, radius) {
  return scene.people.filter(([position,,,wanted])=>inFrame(position,center,radius)!==wanted);
}

const D = '<span class="winter-garnish" aria-hidden="true">';
function setup(host,name,cls) {
  const panel=document.createElement('section');
  panel.className='winter-special '+cls;
  panel.setAttribute('aria-label',name);
  host.replaceChildren(panel);
  return panel;
}
const call = (action,text,attr='') => '<button type="button" data-do="'+action+'" '+attr+'>'+text+'</button>';
const announcement = text => '<p class="winter-status" role="status">'+text+'</p>';
function row(name,items) { return '<div class="winter-choices" role="group" aria-label="'+name+'">'+items.join('')+'</div>'; }
function focus(panel,selector) { panel.querySelector(selector)?.focus({preventScroll:true}); }
function heading(kicker,title,icon) {
  return '<header class="winter-head"><div><p>'+kicker+'</p><h3>'+title+'</h3></div>'+D+icon+'</span></header>';
}

export function mountSnapshots(host) {
  let index=0, center, zoom, captured=false, album=false, status='', photos=[];
  const panel=setup(host,'Miso’s Snow Day Snapshots','snapshots');
  function resetFrame() {
    center=SCENES[index].centers[0]; zoom=SCENES[index].zooms[0]; captured=false;
    status='Ready when you are, photographer.';
  }
  function stage(scene,center,zoom,photo=false) {
    const start=Math.max(0,center-zoom), end=Math.min(8,center+zoom);
    const people=photo?scene.people.filter(([x])=>inFrame(x,center,zoom)):scene.people;
    return '<div class="winter-stage '+scene.sky+(photo?' winter-print':'')+'" style="--columns:'+(photo?end-start+1:9)+'" role="group" aria-label="'+(photo?'Developed photo':'Viewfinder')+'">'
      +people.map(([x,icon,name])=>'<span class="winter-person" style="--column:'+(x+1-(photo?start:0))+'" role="img" aria-label="'+name+'" title="'+name+'">'+icon+'</span>').join('')
      +(photo?'':'<span class="winter-frame" aria-hidden="true" style="grid-column:'+(start+1)+' / '+(end+2)+'"></span>')+'</div>';
  }
  function render(selector) {
    if(album) {
      panel.innerHTML=heading('ALBUM COMPLETE','A snow day to keep ♡','📸')
        +'<p>Miso and friends made you a little Christmas photo strip.</p><div class="winter-album">'
        +photos.map(({scene,center,zoom})=>'<figure>'+stage(scene,center,zoom,true)+'<figcaption>'+scene.title+'</figcaption></figure>').join('')
        +'</div>'+row('Album actions',[call('replay','Play again','class="winter-primary"')]);
      if(selector)focus(panel,selector); return;
    }
    const scene=SCENES[index];
    panel.innerHTML=heading('PHOTO '+(index+1)+' OF '+SCENES.length,scene.title,'📸')
      +'<p>Move the frame and take a photo. Get your friends in and keep the photobombers out.</p>'
      +'<div class="winter-checks">'+[true,false].map(w=>'<div><strong>'+(w?'In the photo':'Keep out')+'</strong><span>'+scene.people.filter(p=>p[3]===w).map(p=>p[1]+' '+p[2]).join(' · ')+'</span></div>').join('')+'</div>'
      +stage(scene,center,zoom)+announcement(status)
      +(captured?row('Photo actions',[call('next',index===SCENES.length-1?'See photo strip':'Next scene','class="winter-primary"')])
        :'<p class="winter-label">Camera spot <small>(left to right)</small></p>'+row('Camera spot',scene.centers.map((v,i)=>call('spot',String(i+1),'data-value="'+v+'" aria-pressed="'+(center===v)+'"')))
         +(scene.zooms.length>1?'<p class="winter-label">Frame width</p>'+row('Frame width',scene.zooms.map(v=>call('zoom',['Tight','Wide','Widest'][v-1],'data-value="'+v+'" aria-pressed="'+(zoom===v)+'"'))):'')
         +row('Photo actions',[call('shoot','Take photo','class="winter-primary"')]));
    if(selector)focus(panel,selector);
  }
  panel.addEventListener('click',event=>{
    const button=event.target.closest('button[data-do]'); if(!button)return;
    const {do:action,value}=button.dataset, selected=Number(value);
    if(action==='spot'||action==='zoom') {
      if(action==='spot')center=selected; else zoom=selected;
      status='Ready when you are, photographer.';render('[data-do="'+action+'"][data-value="'+value+'"]');
    } else if(action==='shoot') {
      const scene=SCENES[index], mistakes=checkShot(scene,center,zoom);
      if(mistakes.length) {
        const [,,name,wanted]=mistakes[0]; status=wanted?name+' is out of frame.':name+' snuck into the shot!';
        render('[data-do="shoot"]');
      } else {
        captured=true;photos.push({scene,center,zoom});status='Picture perfect! Saved to your photo strip.';render('[data-do="next"]');
      }
    } else if(action==='next') {
      if(index===SCENES.length-1){album=true;render('[data-do="replay"]');}
      else{index++;resetFrame();render('[data-do="spot"]');}
    } else if(action==='replay') {
      index=0;album=false;photos=[];resetFrame();render('[data-do="spot"]');
    }
  });
  resetFrame();render();
}
