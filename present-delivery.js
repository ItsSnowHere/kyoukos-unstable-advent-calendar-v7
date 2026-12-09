(() => {
  'use strict';
  const levels = [
    { name: 'Snowy Porch', map: ['#####','#   #','# @$#','#  .#','#####'] },
    { name: 'Tree Lane', map: ['#######','#     #','# .$  #','#  #$ #','# @ . #','#######'] },
    { name: 'Midnight Square', map: ['########','#      #','# . $  #','#  ##  #','# $  . #','# @ $. #','########'] }
  ];
  const directions = {up:[0,-1], left:[-1,0], down:[0,1], right:[1,0]};
  const keys = {ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'};
  const tiles = {
    wall:['🌲','Pine'], floor:['','Snow'], goal:['✦','Delivery star'],
    gift:['🎁','Present'], delivered:['🎁','Delivered present'], miso:['🐆','Miso']
  };
  window.renderPresentDelivery = function (host) {
    const root = document.createElement('section');
    root.className = 'present-delivery';
    root.tabIndex = -1;
    root.innerHTML = `
      <div class="pd-eyebrow">DAY 9 · THE NORTH POLE EXPRESS</div>
      <h3>Special delivery!</h3>
      <p class="pd-guide">Help Miso push each present onto a glowing star. She can push one present at a time, but she can’t pull it. Use the buttons or arrow keys.</p>
      <p class="pd-stage"></p>
      <div class="pd-board" role="group" aria-label="Delivery board"></div>
      <p class="pd-status" role="status" aria-atomic="true"></p>
      <div class="pd-pad" role="group" aria-label="Move Miso">
        <button type="button" class="pd-up" aria-label="Move up">Up</button>
        <button type="button" class="pd-left" aria-label="Move left">Left</button>
        <button type="button" class="pd-down" aria-label="Move down">Down</button>
        <button type="button" class="pd-right" aria-label="Move right">Right</button>
      </div>
      <div class="pd-actions">
        <button type="button" class="pd-undo">Undo</button>
        <button type="button" class="pd-reset">Reset stage</button>
        <button type="button" class="pd-next" hidden></button>
      </div>`;
    host.replaceChildren(root);
    const get = part => root.querySelector('.pd-' + part);
    const board = get('board'), pad = get('pad'), status = get('status');
    const undo = get('undo'), reset = get('reset'), next = get('next');
    let level = 0, map, width, pos, gifts, goals, history, cells;
    function won() { return gifts.every(i => goals.has(i)); }
    function refresh(message = '') {
      const completed = won();
      cells.forEach((cell, i) => {
        const mode = pos === i ? 'miso' : gifts.includes(i) ? (goals.has(i) ? 'delivered' : 'gift') : map[i] === '#' ? 'wall' : goals.has(i) ? 'goal' : 'floor';
        cell.dataset.tile = mode;
        cell.textContent = tiles[mode][0];
        cell.setAttribute('aria-label', tiles[mode][1] + ', row ' + (Math.floor(i / width) + 1) + ', column ' + (i % width + 1));
      });
      undo.disabled = !history.length || completed;
      undo.hidden = reset.hidden = pad.hidden = completed;
      next.hidden = !completed;
      next.textContent = level === levels.length - 1 ? 'Play again' : 'Next stage';
      const count = gifts.filter(i => goals.has(i)).length;
      status.textContent = completed
        ? (level === levels.length - 1 ? 'All deliveries complete. Merry Christmas, sweetheart! ♡' : 'Special delivery complete! Ready for the next stop?')
        : (message ? message + ' ' : '') + count + ' of ' + gifts.length + ' delivered · ' + history.length + (history.length === 1 ? ' move' : ' moves');
    }
    function start(focus) {
      const { name, map: rows } = levels[level];
      width = rows[0].length;
      map = rows.join('');
      pos = map.indexOf('@');
      gifts = [...map].flatMap((t, i) => t === '$' ? [i] : []);
      goals = new Set([...map].flatMap((t, i) => t === '.' ? [i] : []));
      history = [];
      get('stage').textContent = 'Stage ' + (level + 1) + ' of ' + levels.length + ' · ' + name;
      board.style.setProperty('--pd-cols', width);
      cells = [...map].map(() => {
        const cell = document.createElement('span');
        cell.setAttribute('role','img');
        return cell;
      });
      board.replaceChildren(...cells);
      refresh();
      if (focus) get('up').focus();
    }
    function step(from, dx, dy) {
      const x = from % width + dx, y = Math.floor(from / width) + dy;
      if (x < 0 || x >= width || y < 0 || y >= map.length / width) return -1;
      const i = y * width + x;
      return map[i] === '#' ? -1 : i;
    }
    function move(dir) {
      if (won()) return;
      const [dx,dy] = directions[dir];
      const dest = step(pos,dx,dy);
      if (dest < 0) return refresh('Pines block the way.');
      const gift = gifts.indexOf(dest);
      let pushTo;
      if (gift >= 0) {
        pushTo = step(dest,dx,dy);
        if (pushTo < 0 || gifts.includes(pushTo)) return refresh('No room to push that present.');
      }
      history.push({pos,gifts:[...gifts]});
      if (gift >= 0) gifts[gift] = pushTo;
      pos = dest;
      refresh();
      if (!next.hidden) next.focus();
    }
    for (const dir of Object.keys(directions)) get(dir).onclick = () => move(dir);
    root.addEventListener('keydown', ev => {
      if (!Object.hasOwn(keys,ev.key) || won() || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      ev.preventDefault();
      move(keys[ev.key]);
    });
    undo.onclick = () => {
      if (!history.length || won()) return;
      ({pos,gifts} = history.pop());
      refresh();
      if (undo.disabled) get('up').focus();
    };
    reset.onclick = () => start(true);
    next.onclick = () => {
      if (next.hidden) return;
      level = (level + 1) % levels.length;
      start(true);
    };
    start(false);
    root.focus({preventScroll:true});
  };
})();
