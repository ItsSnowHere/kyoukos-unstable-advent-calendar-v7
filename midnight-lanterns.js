(() => {
  'use strict';
  const levels = [
    { name: 'First Glow', size: 3, seed: [4, 0] },
    { name: 'Twilight', size: 4, seed: [1, 6, 8, 15] },
    { name: 'Midnight', size: 5, seed: [0, 3, 7, 11, 14, 18, 24] }
  ];
  function flip(board, size, i) {
    const row = Math.floor(i / size), col = i % size;
    for (const [dy, dx] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const y = row + dy, x = col + dx;
      if (y >= 0 && y < size && x >= 0 && x < size) {
        const j = y * size + x;
        board[j] = !board[j];
      }
    }
  }
  window.renderMisoLanterns = function (host) {
    const root = document.createElement('section');
    root.className = 'miso-lanterns';
    root.innerHTML = `
      <div class="ml-eyebrow">DAY 8 · A WINTER LIGHT PUZZLE</div>
      <h3 class="ml-heading">Light the way home</h3>
      <p class="ml-guide">Light every star to show Miso the way home. Tapping a star flips it and the stars directly above, below, left, and right.</p>
      <p class="ml-stage"></p>
      <div class="ml-board" role="group" aria-label="Star lanterns"></div>
      <p class="ml-status" role="status" aria-atomic="true"></p>
      <div class="ml-actions">
        <button type="button" class="ml-undo">Undo</button>
        <button type="button" class="ml-reset">Reset stage</button>
        <button type="button" class="ml-next" hidden></button>
      </div>`;
    host.replaceChildren(root);
    const get = name => root.querySelector('.ml-' + name);
    const boardEl = get('board'), status = get('status'), undo = get('undo');
    const reset = get('reset'), next = get('next'), stage = get('stage');
    let level = 0, board, moves, cells;
    function refresh() {
      const lit = board.filter(Boolean).length;
      const won = lit === board.length;
      const last = level === levels.length - 1;
      const {size} = levels[level];
      cells.forEach((cell, i) => {
        cell.setAttribute('aria-pressed', String(board[i]));
        cell.setAttribute('aria-disabled', String(won));
        cell.setAttribute('aria-label', 'Star, row ' + (Math.floor(i / size) + 1) + ', column ' + (i % size + 1));
      });
      undo.disabled = !moves.length || won;
      reset.hidden = won;
      next.hidden = !won;
      next.textContent = last ? 'Play again' : 'Next stage';
      status.textContent = won
        ? (last ? 'All three skies are lit. Miso made it home! ♡' : 'Every star is lit! Miso’s a little closer to home.')
        : lit + ' of ' + board.length + ' lit · ' + moves.length + (moves.length === 1 ? ' move' : ' moves');
    }
    function start(focus) {
      const {name, size, seed} = levels[level];
      board = Array(size * size).fill(true);
      moves = [];
      seed.forEach(i => flip(board, size, i));
      stage.textContent = 'Stage ' + (level + 1) + ' / ' + levels.length + ' · ' + name;
      boardEl.style.setProperty('--ml-size', size);
      cells = board.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.innerHTML = '<span aria-hidden="true">✦</span>';
        b.addEventListener('click', () => {
          if (board.every(Boolean)) return;
          flip(board, size, i);
          moves.push(i);
          refresh();
          if (!next.hidden && document.activeElement === b) next.focus();
        });
        return b;
      });
      boardEl.replaceChildren(...cells);
      refresh();
      if (focus) cells[0].focus();
    }
    undo.addEventListener('click', () => {
      if (!moves.length || board.every(Boolean)) return;
      const i = moves.pop();
      flip(board, levels[level].size, i);
      refresh();
      if (undo.disabled) cells[i].focus();
    });
    reset.addEventListener('click', () => start(true));
    next.addEventListener('click', () => {
      if (next.hidden) return;
      level = (level + 1) % levels.length;
      start(true);
    });
    start(false);
  };
})();

