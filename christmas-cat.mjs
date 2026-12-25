export const CHRISTMAS_MESSAGE='Merry Christmas honey! Text me nya~~ ilysm!';
export function mountChristmasCat(host){
 const section=document.createElement('section');
 section.className='christmas-cat';
 section.innerHTML=`
 <div class="christmas-cat-scene">
  <svg class="christmas-cat-face" viewBox="0 0 360 310" role="img" aria-label="A big golden cat face with rosy blushing cheeks and a little Christmas hat">
   <defs>
    <linearGradient id="cat-fur" x1="0" y1="0" x2="0.9" y2="1"><stop stop-color="#fff5ce"/><stop offset="1" stop-color="#ffc589"/></linearGradient>
    <linearGradient id="cat-inner-ear" x2="0" y2="1"><stop stop-color="#f8a5ba"/><stop offset="1" stop-color="#f286a5"/></linearGradient>
    <radialGradient id="cat-cheek"><stop stop-color="#ee668c" stop-opacity=".85"/><stop offset="1" stop-color="#f38da3" stop-opacity="0"/></radialGradient>
    <filter id="cat-shadow" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#39223e" flood-opacity=".28"/></filter>
   </defs>
   <g fill="#ffe5ae" opacity=".8"><path d="M37 68q3 10 12 13q-9 2-12 12q-2-10-12-12q10-2 12-13Z"/><path d="M321 123q2 8 9 10q-8 2-9 10q-2-8-10-10q8-2 10-10Z"/><circle cx="23" cy="145" r="3"/><circle cx="328" cy="76" r="3"/><circle cx="56" cy="22" r="2"/><circle cx="303" cy="235" r="3"/></g>
   <g filter="url(#cat-shadow)" stroke="#754c52" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M81 139Q42 95 59 42Q64 25 78 34Q111 46 132 81Q181 64 229 81Q250 46 282 34Q296 25 301 42Q318 95 279 139" fill="url(#cat-fur)"/>
    <path d="M78 52Q64 87 85 115L117 83Q103 61 78 52Z" fill="url(#cat-inner-ear)" stroke-width="2.4"/>
    <path d="M282 52Q296 87 275 115L243 83Q257 61 282 52Z" fill="url(#cat-inner-ear)" stroke-width="2.4"/>
    <path d="M52 167Q52 94 118 81Q180 65 242 81Q308 94 308 167Q313 250 227 276Q180 290 133 276Q47 250 52 167Z" fill="url(#cat-fur)"/>
    <path d="M150 80L157 103M181 76L181 104M212 80L205 103" stroke="#d7896c" stroke-width="5"/>
    <ellipse cx="104" cy="205" rx="40" ry="25" fill="url(#cat-cheek)" stroke="none"/>
    <ellipse cx="256" cy="205" rx="40" ry="25" fill="url(#cat-cheek)" stroke="none"/>
    <g stroke="#d96d83" stroke-width="2.8" opacity=".95"><path d="M85 199l-7 12m17-12l-7 12m17-12l-7 12M255 199l-7 12m17-12l-7 12m17-12l-7 12"/></g>
    <g fill="#463342" stroke="none"><ellipse cx="128" cy="163" rx="17" ry="25"/><ellipse cx="232" cy="163" rx="17" ry="25"/></g>
    <g fill="#fffdf5" stroke="none"><circle cx="122" cy="153" r="6"/><circle cx="226" cy="153" r="6"/><circle cx="133" cy="173" r="2.5"/><circle cx="237" cy="173" r="2.5"/></g>
    <path d="M170 193Q180 188 190 193Q187 200 180 201Q173 200 170 193Z" fill="#dd7c93" stroke-width="2.4"/>
    <path d="M180 201v7q-13 12-22 0m22 0q13 12 22 0" fill="none" stroke-width="3"/>
    <path d="M82 220l-29-4m28 12l-29 5m226-13l29-4m-28 12l29 5" fill="none" stroke="#956b6b" stroke-width="2.5"/>
    <path d="M130 88q3-45 47-66q35-16 67 22q-41 0-51 26l-6 19Z" fill="#d9536e"/>
    <path d="M124 92q33-11 71-9l4 14q-35 7-70 11q-7-5-5-16Z" fill="#fff9ee"/>
    <circle cx="246" cy="45" r="12" fill="#fff9ee"/>
   </g>
   <g class="cat-floating-hearts" fill="#ffb5ce" stroke="#fddae8" stroke-width="1.5"><path d="M40 232C24 216 5 234 40 256C75 234 56 216 40 232Z"/><path d="M320 173C309 162 297 175 320 190C343 175 331 162 320 173Z"/><path d="M322 269C314 261 305 270 322 282C339 270 330 261 322 269Z"/></g>
  </svg>
 </div>
 <p class="christmas-cat-speech">${CHRISTMAS_MESSAGE}</p>`;
 host.replaceChildren(section);
}

