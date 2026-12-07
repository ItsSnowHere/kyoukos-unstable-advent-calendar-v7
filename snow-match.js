(() => {
  const motifs = [['🐆','Miso'],['🐶','Chornobyl Dog'],['💌','Love letter'],['🧸','Plushie'],['🎄','Christmas tree'],['🎁','Present'],['🛷','Sled'],['⛄','Snowman']];
  const stages = [4,6,8];
  const scoreKey = 'kyouko-snow-match-best-v2';
  const make = (tag, cls, copy) => Object.assign(document.createElement(tag), {className: cls, textContent: copy});
  window.renderSnowMatch = function (mount) {
    const game = make('section','snow-match','');
    game.setAttribute('aria-label','Miso’s Snow Match');
    const intro = make('p','snow-match-intro','Miso buried matching pairs in the snow. Clear all three boards, one pair at a time. No timer, just paws. ♡');
    const stageLabel = make('h3','snow-match-stage','');
    const score = make('p','snow-match-score','');
    const board = make('div','snow-match-board','');
    board.setAttribute('role','group');
    board.setAttribute('aria-label','Snow tiles');
    const status = make('p','snow-match-status','');
    status.setAttribute('role','status');
    status.setAttribute('aria-atomic','true');
    const replay = make('button','companion-secondary snow-match-replay','New game');
    replay.type = 'button';
    const next = make('button','primary snow-match-next','Next stage');
    next.type = 'button';
    game.append(intro, stageLabel, score, board, status, next, replay);
    mount.append(game);
    let stage = 0, moves = 0, first, second, pairs, tiles, best = 0;
    try {
      const n = Number(localStorage.getItem(scoreKey));
      if (Number.isSafeInteger(n) && n >= 18) best = n;
    } catch {}
    function scoreRound() {
      score.textContent = pairs + '/' + stages[stage] + ' pairs · ' + moves + (moves===1?' move total':' moves total') + (best?' · Best: '+best:'');
    }
    function paint(tile, state) {
      const [art, name] = tile.motif;
      tile.state = state;
      tile.button.dataset.state = state;
      tile.button.setAttribute('aria-label', 'Tile '+tile.number+': '+ (state==='hidden'?'covered':name+(state==='matched'?', matched':' revealed')));
      tile.button.setAttribute('aria-disabled',String(state==='matched'));
      tile.icon.textContent = state==='hidden'?'❄':art;
    }
    function pick(tile) {
      if (tile.state !== 'hidden') return;
      if (second) {paint(first,'hidden');paint(second,'hidden');first = second = null;}
      paint(tile,'shown');
      if (!first) {first = tile;status.textContent = tile.motif[1]+'! Find its twin.';return;}
      moves++;
      if (first.motif === tile.motif) {
        paint(first,'matched');paint(tile,'matched');first = null;pairs++;
        if (pairs===stages[stage] && stage<stages.length-1) {
          status.textContent = 'Stage '+(stage+1)+' cleared! Ready for '+stages[stage+1]+' pairs?';
          next.hidden = false;
          next.focus();
        } else if (pairs===stages[stage]) {
          const record = !best || moves < best;
          if (record) {best=moves;try {localStorage.setItem(scoreKey,String(best));} catch {}}
          game.classList.add('snow-match-won');
          status.textContent = 'You cleared all three stages! Miso sends a pile of kisses. ♡'+(record?' New best!':'');
          replay.textContent = 'Play again';
        } else status.textContent = 'A match! '+tile.motif[1]+' found its twin.';
      } else {
        second = tile;
        status.textContent = 'Not a pair. Flip a covered tile to try again.';
      }
      scoreRound();
    }
    function start() {
      pairs = 0; first = second = null;
      next.hidden = true;
      stageLabel.textContent = 'Stage '+(stage+1)+' of '+stages.length;
      const symbols = motifs.slice(0,stages[stage]);
      const deck = [...symbols,...symbols];
      for (let i=deck.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
      }
      tiles = deck.map((motif,i) => {
        const button = make('button','snow-match-tile','');
        const icon = make('span','snow-match-icon','');
        icon.setAttribute('aria-hidden','true');
        button.type = 'button';
        button.append(icon);
        const tile = {motif, number:i+1, button, icon};
        paint(tile,'hidden');
        button.onclick = () => pick(tile);
        return tile;
      });
      board.replaceChildren(...tiles.map(tile=>tile.button));
      replay.textContent = 'Restart from Stage 1';
      game.classList.remove('snow-match-won');
      status.textContent = 'Pick any snow tile to start.';
      scoreRound();
    }
    next.onclick = () => {if (pairs!==stages[stage] || stage>=stages.length-1) return;stage++;start();tiles[0].button.focus();};
    replay.onclick = () => {stage=0;moves=0;start();tiles[0].button.focus();};
    start();
  };
})();
