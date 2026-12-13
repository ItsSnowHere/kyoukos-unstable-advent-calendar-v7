export const cases=[
  {
    title:"The star tin",
    clues:["The tin has a star stamp.","The tin has no dots."],
    places:[["Porch","bell","stripes"],["Kitchen","star","dots"],["Tree","star","stripes"]],
    matches:([,badge,pattern])=>badge==="star"&&pattern!=="dots"
  },
  {
    title:"The last gingerbread",
    clues:["The tin is green.","The tin has dots.","The stamp is not a star."],
    places:[["Attic","heart","dots","green"],["Porch","star","dots","green"],["Kitchen","heart","stripes","green"],["Tree","heart","dots","purple"]],
    matches:([,badge,pattern,color])=>badge!=="star"&&pattern==="dots"&&color==="green"
  },
  {
    title:"The peppermint tin",
    clues:["Look for a snowflake stamp.","The pattern is stripes.","The tin is not purple."],
    places:[["Workshop","snowflake","stripes","red"],["Window","snowflake","dots","green"],["Library","star","stripes","red"],["Sled","snowflake","stripes","purple"]],
    matches:([,badge,pattern,color])=>badge==="snowflake"&&pattern==="stripes"&&color!=="purple"
  },
  {
    title:"The midnight cookie",
    clues:["The tin is purple or green.","The pattern is stripes.","The stamp is not a bell."],
    places:[["Cabin","star","dots","purple"],["Bridge","bell","stripes","green"],["Pantry","heart","stripes","red"],["Balcony","heart","dots","green"],["Market","heart","stripes","purple"]],
    matches:([,badge,pattern,color])=>["purple","green"].includes(color)&&pattern==="stripes"&&badge!=="bell"
  }
];
export function renderMissingCookie(host){
  const doc=host.ownerDocument;
  function el(tag,css,text){const n=doc.createElement(tag);if(css)n.className=css;if(text)n.textContent=text;return n;}
  function button(label,fn,css){const b=el("button",css,label);b.type="button";b.onclick=fn;return b;}
  const panel=el("section","cookie");
  panel.setAttribute("aria-label","Miso’s Missing Cookie");
  const header=el("div","cookie-header");
  const mascot=el("span","cookie-mascot","🍪");mascot.setAttribute("aria-hidden","true");
  header.append(mascot,el("p","cookie-intro","Miso hid four cookies. Read the clues and tap the tin they describe."));
  const title=el("h3",""), clues=el("ul","cookie-clues"), cards=el("div","cookie-grid");
  const status=el("p","cookie-status"),actions=el("div","cookie-actions");
  status.setAttribute("role","status");
  panel.append(header,title,clues,cards,status,actions);host.append(panel);
  const badges={bell:"♢",star:"★",heart:"♥",snowflake:"❄"};
  let locks,choices,complete;
  function start(index,focus=false){
    const game=cases[index];
    locks=new Set();choices=[];complete=false;
    title.textContent=`Case ${index+1} of ${cases.length} · ${game.title}`;
    clues.replaceChildren(...game.clues.map(clue=>el("li","",clue)));
    status.textContent="";
    cards.replaceChildren();
    function ruleOut(i){
      locks.add(i);choices[i].setAttribute("aria-disabled","true");choices[i].classList.add("cookie-ruled");
      if(locks.size===game.places.length-1)hint.disabled=true;
    }
    game.places.forEach((place,i)=>{
      const [name,badge,pattern,color]=place;
      const b=button("",()=>{
        if(complete||locks.has(i))return;
        if(!game.matches(place)){
          ruleOut(i);status.textContent=name+" doesn’t match all the clues. Try another tin.";return;
        }
        complete=true;
        choices.forEach(c=>c.setAttribute("aria-disabled","true"));b.classList.add("cookie-correct");
        const done=index===cases.length-1;
        status.textContent=done?"Case closed! Two cookies for you and two for Miso. Merry Christmas, sweetheart. ♡":"Found it! Miso has another tin for you.";
        const next=button(done?"Play again":"Next case",()=>start(done?0:index+1,true),"cookie-primary");
        actions.replaceChildren(next);next.focus();
      },"cookie-card");
      const tin=el("span","cookie-tin "+pattern+" "+(color||"rose"),badges[badge]);
      tin.setAttribute("aria-hidden","true");
      b.append(tin,el("strong","",name),el("span","cookie-detail",[color,badge,pattern].filter(Boolean).join(" · ")));
      choices[i]=b;cards.append(b);
    });
    const hint=button("Cross out a tin",()=>{
      const wrong=game.places.findIndex((place,i)=>!locks.has(i)&&!game.matches(place));
      if(wrong<0||complete)return;
      ruleOut(wrong);status.textContent="Hint: it isn’t the tin by "+game.places[wrong][0]+".";
      hint.disabled=true;
    });
    actions.replaceChildren(hint);
    if(focus)choices[0].focus();
  }
  start(0);
}

