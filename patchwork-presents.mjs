const PALETTE = {
  A: ['Rose','♥'], B: ['Mint','✿'], C: ['Gold','◆'], D: ['Blue','●'], E: ['Lilac','✦']
};
export const BOXES = [
  ['The little stocking', ['ACC','BBC'], 'CBA'],
  ['The ribbon box', ['CCD.','CBDD','.BAD'], 'DBAC'],
  ['The midnight parcel', ['.BBB.','CCEEE','CDDDE','.DAA.'], 'EACBD']
].map(([name, board, order]) => {
  const slots = board.flatMap((row, y) => [...row].flatMap((key,x) => key === '.' ? [] : [{key,x,y,id:y*5+x}]));
  const pieces = [...order].map(key => {
    const cells = slots.filter(cell=>cell.key===key);
    const anchor = cells[0];
    return {key, anchor: anchor.id, offsets: cells.map(({x,y})=>[x-anchor.x,y-anchor.y])};
  });
  return {name,board,slots,pieces};
});

export function footprint(box, key, id) {
  const piece = box.pieces.find(p=>p.key===key);
  if (!piece || !box.slots.some(s=>s.id===id)) return null;
  const x = id%5, y = Math.floor(id/5);
  const hits = piece.offsets.map(([dx,dy])=>box.slots.find(s=>s.x===x+dx && s.y===y+dy)?.id);
  return hits.includes(undefined) ? null : hits;
}

export function completion(box, placements={}) {
  const occupied = new Set();
  for (const [key,id] of Object.entries(placements)) {
    const cells = footprint(box,key,id);
    if (!cells || cells.some(c=>occupied.has(c))) return null;
    cells.forEach(c=>occupied.add(c));
  }
  const remaining = box.pieces.filter(p=>!(p.key in placements));
  const result = {...placements};
  function solve(i) {
    if (i === remaining.length) return occupied.size === box.slots.length;
    const {key} = remaining[i];
    for (const {id} of box.slots) {
      const cells = footprint(box,key,id);
      if (!cells || cells.some(c=>occupied.has(c))) continue;
      cells.forEach(c=>occupied.add(c));
      result[key] = id;
      if (solve(i+1)) return true;
      cells.forEach(c=>occupied.delete(c));
      delete result[key];
    }
    return false;
  }
  return solve(0) ? result : null;
}

function shape(piece) {
  const min = Math.min(...piece.offsets.map(([x])=>x));
  const max = Math.max(...piece.offsets.map(([x])=>x));
  const cells = piece.offsets.map(([x,y],i)=>'<i class="'+(i===0?'patch-knot':'')+'" style="grid-area:'+(y+1)+'/'+(x-min+1)+'">'+(i===0?PALETTE[piece.key][1]:'')+'</i>').join('');
  return '<span class="patch-piece-shape" style="--piece-cols:'+(max-min+1)+'" aria-hidden="true">'+cells+'</span>';
}

export function mountPatchworkPresents(host) {
  let index = 0, selected = null, placements = {}, history = [], hinted = null;
  let note = 'Pick a piece below to start.';
  const root = document.createElement('section');
  root.className = 'patch-presents';
  root.setAttribute('aria-label','Miso’s Patchwork Presents');
  host.replaceChildren(root);

  function render(focus) {
    const box = BOXES[index];
    const count = Object.keys(placements).length;
    const done = count === box.pieces.length;
    const final = done && index === BOXES.length-1;
    const filled = new Map();
    for (const [key,id] of Object.entries(placements)) footprint(box,key,id).forEach(cell=>filled.set(cell,{key,knot:cell===id}));
    const cells = box.board.map((row,y)=>[...row].map((cell,x)=>{
      if (cell === '.') return '<span aria-hidden="true"></span>';
      const id = y*5+x, placed = filled.get(id), color = placed?.key ?? (hinted===id?selected:'');
      return '<button type="button" class="patch-slot '+(color?'patch-'+color:'')+(placed?' patch-filled':'')+(hinted===id?' patch-hinted':'')+'" data-slot="'+id+'" aria-label="Row '+(y+1)+', column '+(x+1)+(placed?', '+PALETTE[placed.key][0]+' piece':hinted===id?', hint location':', empty')+'">'+(placed?.knot?PALETTE[placed.key][1]:hinted===id?'◎':'')+'</button>';
    }).join('')).join('');
    const tray = box.pieces.map(p=>'<button type="button" class="patch-piece patch-'+p.key+'" aria-pressed="'+(selected===p.key)+'" data-piece="'+p.key+'" '+(p.key in placements?'disabled':'')+'>'+shape(p)+'<span>'+PALETTE[p.key][0]+'</span></button>').join('');
    const lead = final ? 'All three gifts are packed. Merry Christmas, sweetheart! ♡' : done ? 'Box packed! Miso’s ready for the next one.' : note;
    root.innerHTML = '<header class="patch-header"><div><p>BOX '+(index+1)+' OF '+BOXES.length+'</p><h3>'+box.name+(done?' ✓':'')+'</h3></div><span class="patch-stamp" aria-hidden="true">🎁</span></header>'
      +'<p class="patch-guide">Pick a piece, then tap where its marked square should go. Fill the box with no gaps.</p>'
      +'<div class="patch-board" style="--box-cols:'+box.board[0].length+'" role="group" aria-label="'+box.name+'">'+cells+'</div>'
      +'<div class="patch-tray" role="group" aria-label="Gift pieces">'+tray+'</div>'
      +'<p class="patch-note" role="status">'+lead+'</p>'
      +'<div class="patch-actions">'+(done?'<button class="patch-primary" type="button" data-action="'+(final?'replay':'next')+'">'+(final?'Play again':'Next box')+'</button>':'<button type="button" data-action="undo" '+(!history.length?'disabled':'')+'>Undo</button><button type="button" data-action="hint">Hint</button><button type="button" data-action="reset" '+(!history.length&&!selected?'disabled':'')+'>Reset</button>')+'</div>';
    if (focus) root.querySelector(focus)?.focus({preventScroll:true});
  }
  function reset(next) {
    index=next; selected=null; placements={}; history=[]; hinted=null; note='Pick a piece below to start.';
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || !root.contains(button) || button.disabled) return;
    const box = BOXES[index], {piece,slot,action} = button.dataset;
    if (piece) {
      selected=piece; hinted=null; note='Tap a square for the '+PALETTE[piece][0].toLowerCase()+' piece’s mark.';
      render('[data-piece="'+piece+'"]');
    } else if (slot !== undefined) {
      if (Object.keys(placements).length === box.pieces.length) return;
      if (!selected) {
        note='Pick a piece below first.'; render('[data-slot="'+slot+'"]'); return;
      }
      const occupied = new Set(Object.entries(placements).flatMap(([key,id])=>footprint(box,key,id)));
      const cells = footprint(box,selected,Number(slot));
      if (!cells || cells.some(c=>occupied.has(c))) {
        note='That piece won’t fit there. Try another square.'; render('[data-slot="'+slot+'"]'); return;
      }
      history.push(selected); placements[selected]=Number(slot); selected=null; hinted=null;
      note='Nice fit! Pick another piece.';
      render(history.length===box.pieces.length?'[data-action]':'[data-piece]:not(:disabled)');
    } else if (action === 'hint') {
      const solution = completion(box,placements);
      if (solution) {
        selected = selected ?? box.pieces.find(p=>!(p.key in placements))?.key;
        hinted = solution[selected]; note='Put the '+PALETTE[selected][0].toLowerCase()+' piece’s mark on the glowing square.';
        render('[data-slot="'+hinted+'"]');
      } else {
        hinted=null; note='One of those pieces is blocking the rest. Try Undo and move it.';
        render('[data-action="undo"]');
      }
    } else if (action === 'undo' && history.length) {
      selected=history.pop(); delete placements[selected]; hinted=null; note='Piece back in the tray.';
      render('[data-piece="'+selected+'"]');
    } else if (action === 'reset' || action === 'next' || action === 'replay') {
      reset(action==='reset'?index:action==='next'?index+1:0);
      render('[data-piece]');
    }
  });
  render();
}
